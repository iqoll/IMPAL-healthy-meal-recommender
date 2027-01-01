// server/routes/chat.ts
// POST /api/chat — meneruskan pesan pengguna ke Sistem_AI (OpenRouter)
// Body: { message: string, history?: { role: 'user' | 'assistant', text: string }[], mode?: 'recipe', date?: 'YYYY-MM-DD' }
//   date = hari ini menurut HP pengguna, untuk membaca makanan yang dicatat hari ini
// Header opsional: Authorization: Bearer <token dari /api/auth/login>
//   -> data preferensi, profil, kebutuhan nutrisi, makanan hari ini, dan bahan makanan dipakai untuk rekomendasi
//      (Sequence Diagram #6 Pemberian Rekomendasi Makanan).
// Response sukses: { status: 'success', reply: { text, recipe | null } }

import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { Sistem_AI, PesanRiwayat } from '../models/Sistem_AI';
import { OpenRouterError } from '../services/openrouter';
import { jwtSecret } from '../middleware/auth';
import { tanggalValid } from '../utils/tanggal';

const router = Router();

const MAX_PANJANG_PESAN = 1000;
const MAX_RIWAYAT = 10;
const PESAN_ERROR = 'Terjadi kesalahan pada sistem, coba lagi nanti.'; // Sesuai skenario eksepsional SKPL

// Pembatas sederhana per IP, agar kuota OpenRouter tidak cepat habis
// (endpoint ini belum memerlukan login)
const BATAS_PER_MENIT = 10;
const catatanRequest = new Map<string, number[]>();

function melebihiBatas(ip: string): boolean {
  const sekarang = Date.now();
  const terbaru = (catatanRequest.get(ip) ?? []).filter((t) => sekarang - t < 60_000);
  terbaru.push(sekarang);
  catatanRequest.set(ip, terbaru);
  return terbaru.length > BATAS_PER_MENIT;
}

function bacaRiwayat(history: unknown): PesanRiwayat[] {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (p): p is PesanRiwayat =>
        (p?.role === 'user' || p?.role === 'assistant') && typeof p?.text === 'string' && p.text.trim() !== '',
    )
    .slice(-MAX_RIWAYAT)
    .map((p) => ({ role: p.role, text: p.text.slice(0, 2000) }));
}

class TokenTidakValidError extends Error {}

// Tentukan pengguna yang sedang chat:
// 1. Dari token JWT (setelah login)
// 2. Jika tidak ada token dan CHAT_DEMO_USER_EMAIL diisi di .env (khusus development), pakai akun itu
// 3. Selain itu null -> AI menjawab tanpa data pengguna
async function tentukanUserId(req: Request): Promise<number | null> {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(header.slice(7).trim(), jwtSecret()) as { id?: unknown };
      const id = Number(payload?.id);
      if (Number.isInteger(id) && id > 0) return id;
    } catch {
      // jatuh ke error di bawah
    }
    throw new TokenTidakValidError('Token tidak valid atau kedaluwarsa');
  }

  const emailDemo = process.env.CHAT_DEMO_USER_EMAIL?.trim();
  if (emailDemo) {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT id_pengguna FROM pengguna WHERE email = ? LIMIT 1', [
      emailDemo,
    ]);
    if (rows.length > 0) return Number(rows[0].id_pengguna);
    console.warn(`[chat] CHAT_DEMO_USER_EMAIL=${emailDemo} tidak ditemukan di tabel pengguna`);
  }
  return null;
}

router.post('/', async (req: Request, res: Response) => {
  // mode 'recipe' = dikirim dari tombol "Recipe" di kartu menu (jawaban berupa resep, tanpa kartu baru)
  const { message, history, mode, date } = (req.body ?? {}) as {
    message?: unknown;
    history?: unknown;
    mode?: unknown;
    date?: unknown;
  };

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ status: 'error', message: 'Pesan tidak boleh kosong.' });
  }
  if (message.length > MAX_PANJANG_PESAN) {
    return res.status(400).json({
      status: 'error',
      message: `Pesan terlalu panjang (maksimal ${MAX_PANJANG_PESAN} karakter).`,
    });
  }
  if (melebihiBatas(req.ip ?? 'unknown')) {
    return res.status(429).json({
      status: 'error',
      message: 'Terlalu banyak pesan dalam waktu singkat. Tunggu sebentar lalu coba lagi.',
    });
  }

  try {
    const sistemAI = new Sistem_AI();

    // Sequence Diagram #6: loadKonteksData(userId) dulu, baru processQuery()
    const userId = await tentukanUserId(req);
    if (userId !== null) {
      await sistemAI.loadKonteksData(userId, tanggalValid(date) ? date : undefined);
    }

    const reply = await sistemAI.processQuery(message.trim(), bacaRiwayat(history), { resep: mode === 'recipe' });
    return res.status(200).json({ status: 'success', reply });
  } catch (error: any) {
    if (error instanceof TokenTidakValidError) {
      return res.status(401).json({ status: 'error', message: 'Sesi login berakhir, silakan login ulang.' });
    }
    console.error('[chat]', error?.message ?? error);

    if (error instanceof OpenRouterError) {
      if (error.jenis === 'belum_dikonfigurasi') {
        return res.status(503).json({ status: 'error', message: 'Layanan AI belum dikonfigurasi di server.' });
      }
      if (error.jenis === 'kuota') {
        return res.status(429).json({
          status: 'error',
          message: 'Batas penggunaan AI sedang tercapai. Coba lagi beberapa saat lagi.',
        });
      }
      return res.status(error.jenis === 'timeout' ? 504 : 502).json({ status: 'error', message: PESAN_ERROR });
    }
    return res.status(500).json({ status: 'error', message: PESAN_ERROR });
  }
});

export default router;

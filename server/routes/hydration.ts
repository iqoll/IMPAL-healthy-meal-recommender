// routes/hydration.ts
// Catatan minum air (halaman Health).
//   GET  /api/hydration?date=YYYY-MM-DD -> { status, hydration: { date, consumedMl, targetMl } }
//   POST /api/hydration                 -> body { date, amountMl }, balasan sama dengan GET
//
// Tabel log_asupan_air: satu baris = satu kali minum, jumlah sehari = SUM(jumlah_ml).

import { Router, Request, Response } from 'express';
import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { tanggalValid } from '../utils/tanggal';

const router = Router();
router.use(wajibLogin);

const TARGET_BAWAAN_ML = 2000;
const MAKS_SEKALI_CATAT_ML = 2000; // sama dengan LogHydrationInput di client

// Target minum: 35 ml per kg berat badan (sama dengan Profil.hitungAsupanAir()),
// dibulatkan ke 50 ml. Jika berat badan belum diisi di Personal Details: 2000 ml.
async function targetMl(userId: number): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT berat_kg FROM profil WHERE id_pengguna = ?', [userId]);
  const berat = Number(rows[0]?.berat_kg);
  return berat > 0 ? Math.round((berat * 35) / 50) * 50 : TARGET_BAWAAN_ML;
}

async function ringkasan(userId: number, tanggal: string) {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT COALESCE(SUM(jumlah_ml), 0) AS total FROM log_asupan_air WHERE id_pengguna = ? AND tanggal = ?',
    [userId, tanggal],
  );
  return { date: tanggal, consumedMl: Number(rows[0].total) || 0, targetMl: await targetMl(userId) };
}

router.get('/', async (req: Request, res: Response) => {
  const tanggal = req.query.date;
  if (!tanggalValid(tanggal)) return res.status(400).json({ status: 'error', message: 'Tanggal tidak valid.' });
  return res.json({ status: 'success', hydration: await ringkasan(ambilUserId(res), tanggal) });
});

router.post('/', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const tanggal = req.body?.date;
  const jumlah = Number(req.body?.amountMl);
  if (!tanggalValid(tanggal)) return res.status(400).json({ status: 'error', message: 'Tanggal tidak valid.' });
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > MAKS_SEKALI_CATAT_ML) {
    return res.status(400).json({ status: 'error', message: `Jumlah minum harus 1–${MAKS_SEKALI_CATAT_ML} ml.` });
  }

  // target_ml disimpan juga, sebagai catatan target saat itu
  await pool.query(
    'INSERT INTO log_asupan_air (id_pengguna, tanggal, target_ml, jumlah_ml) VALUES (?, ?, ?, ?)',
    [userId, tanggal, await targetMl(userId), jumlah],
  );
  return res.status(201).json({ status: 'success', hydration: await ringkasan(userId, tanggal) });
});

export default router;

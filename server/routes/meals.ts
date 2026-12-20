// server/routes/meals.ts
// Catatan makanan harian (tabel log_kalender + menu_makanan), untuk halaman Meals, Calendar, dan Chat.
//   GET    /api/meals?from=YYYY-MM-DD&to=YYYY-MM-DD  -> { status, meals: [...] }
//   POST   /api/meals      Body: { date, type, name, calories, protein, carbs, fats, source: 'ai' | 'manual' }
//   PUT    /api/meals/:id  Body: { type, name, calories, protein, carbs, fats }
//   DELETE /api/meals/:id
// Pengguna ditentukan dari token JWT (lihat middleware/pengguna.ts).

import { Router, Request, Response } from 'express';
import { DataMakanan, Log_Kalender, WAKTU_MAKAN } from '../models/Log_Kalender';
import { tentukanUserId, TokenTidakValidError } from '../middleware/pengguna';

const router = Router();

const MAX_NAMA = 150;       // menu_makanan.nama_menu varchar(150)
const MAX_KALORI = 20000;
const MAX_MAKRO = 5000;     // gram
const MAX_RENTANG_HARI = 366;

class InputTidakValidError extends Error {}

function bacaTanggal(nilai: unknown, field: string): string {
  if (typeof nilai === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
    const tanggal = new Date(`${nilai}T00:00:00Z`);
    // Tolak tanggal yang tidak ada, mis. 2026-02-31
    if (!Number.isNaN(tanggal.getTime()) && tanggal.toISOString().startsWith(nilai)) return nilai;
  }
  throw new InputTidakValidError(`${field} harus berupa tanggal YYYY-MM-DD yang valid.`);
}

function bacaAngka(nilai: unknown, field: string, maks: number): number {
  if (typeof nilai !== 'number' || !Number.isFinite(nilai) || nilai < 0 || nilai > maks) {
    throw new InputTidakValidError(`${field} harus berupa angka 0 sampai ${maks}.`);
  }
  return nilai;
}

const satuDesimal = (nilai: number) => Math.round(nilai * 10) / 10;

function bacaMakanan(body: any): DataMakanan {
  const nama = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!nama || nama.length > MAX_NAMA) {
    throw new InputTidakValidError(`Nama makanan wajib diisi, maksimal ${MAX_NAMA} karakter.`);
  }
  if (!WAKTU_MAKAN.includes(body.type)) {
    throw new InputTidakValidError(`type harus salah satu dari: ${WAKTU_MAKAN.join(', ')}.`);
  }
  return {
    name: nama,
    calories: Math.round(bacaAngka(body.calories, 'calories', MAX_KALORI)),
    protein: satuDesimal(bacaAngka(body.protein, 'protein', MAX_MAKRO)),
    carbs: satuDesimal(bacaAngka(body.carbs, 'carbs', MAX_MAKRO)),
    fats: satuDesimal(bacaAngka(body.fats, 'fats', MAX_MAKRO)),
    type: body.type,
  };
}

function bacaId(nilai: unknown): number {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id <= 0) throw new InputTidakValidError('id tidak valid.');
  return id;
}

// Kenali pengguna dan ubah error menjadi response yang sesuai
const denganPengguna =
  (kerja: (userId: number, req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response) => {
    try {
      const userId = await tentukanUserId(req);
      if (userId === null) {
        return res.status(401).json({ status: 'error', message: 'Silakan login terlebih dahulu.' });
      }
      return await kerja(userId, req, res);
    } catch (error: any) {
      if (error instanceof TokenTidakValidError) {
        return res.status(401).json({ status: 'error', message: 'Sesi login berakhir, silakan login ulang.' });
      }
      if (error instanceof InputTidakValidError) {
        return res.status(400).json({ status: 'error', message: error.message });
      }
      console.error('[meals]', error?.message ?? error);
      return res.status(500).json({ status: 'error', message: 'Terjadi kesalahan pada sistem, coba lagi nanti.' });
    }
  };

const tidakDitemukan = (res: Response) =>
  res.status(404).json({ status: 'error', message: 'Catatan makanan tidak ditemukan.' });

router.get('/', denganPengguna(async (userId, req, res) => {
  const dari = bacaTanggal(req.query.from, 'from');
  const sampai = bacaTanggal(req.query.to, 'to');
  const jumlahHari = (Date.parse(sampai) - Date.parse(dari)) / 86_400_000;
  if (jumlahHari < 0 || jumlahHari > MAX_RENTANG_HARI) {
    throw new InputTidakValidError(`Rentang tanggal harus 0 sampai ${MAX_RENTANG_HARI} hari.`);
  }
  return res.json({ status: 'success', meals: await Log_Kalender.bacaRentang(userId, dari, sampai) });
}));

router.post('/', denganPengguna(async (userId, req, res) => {
  const tanggal = bacaTanggal(req.body?.date, 'date');
  const sumber = req.body?.source === 'ai' ? 'ai' : 'manual';
  const meal = await Log_Kalender.tambah(userId, tanggal, bacaMakanan(req.body), sumber);
  return res.status(201).json({ status: 'success', meal });
}));

router.put('/:id', denganPengguna(async (userId, req, res) => {
  const meal = await Log_Kalender.ubah(userId, bacaId(req.params.id), bacaMakanan(req.body));
  return meal ? res.json({ status: 'success', meal }) : tidakDitemukan(res);
}));

router.delete('/:id', denganPengguna(async (userId, req, res) => {
  const terhapus = await Log_Kalender.hapus(userId, bacaId(req.params.id));
  return terhapus ? res.json({ status: 'success' }) : tidakDitemukan(res);
}));

export default router;

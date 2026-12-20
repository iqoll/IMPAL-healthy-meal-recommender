// routes/hydration.ts
// Catatan minum air (halaman Health).
//   GET  /api/hydration?date=YYYY-MM-DD -> { status, hydration: { date, consumedMl, targetMl } }
//   POST /api/hydration                 -> body { date, amountMl }, balasan sama dengan GET
//   PUT  /api/hydration/target          -> body { date, targetMl }, balasan sama dengan GET
//
// Tabel log_asupan_air:
//   jumlah_ml > 0 : satu kali minum, jumlah sehari = SUM(jumlah_ml)
//   jumlah_ml = 0 : target minum diatur sendiri (target_ml), berlaku sejak tanggal baris itu

import { Router, Request, Response } from 'express';
import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { tanggalValid } from '../utils/tanggal';

const router = Router();
router.use(wajibLogin);

const TARGET_BAWAAN_ML = 2000;
const MAKS_SEKALI_CATAT_ML = 2000; // sama dengan LogHydrationInput di client

const BATAS_TARGET_ML = { min: 500, max: 10000 }; // sama dengan EditTargetSheet di client

// Target minum pada suatu tanggal:
// 1. Target yang terakhir diatur sendiri sampai tanggal itu (pop up "Edit Hydration Target").
// 2. Jika belum pernah diatur: 35 ml per kg berat badan (sama dengan Profil.hitungAsupanAir()),
//    dibulatkan ke 50 ml. Jika berat badan belum diisi di Personal Details: 2000 ml.
async function targetMl(userId: number, tanggal: string): Promise<number> {
  const [diatur] = await pool.query<RowDataPacket[]>(
    `SELECT target_ml FROM log_asupan_air
      WHERE id_pengguna = ? AND jumlah_ml = 0 AND tanggal <= ?
      ORDER BY tanggal DESC, id_air DESC LIMIT 1`,
    [userId, tanggal],
  );
  if (diatur.length > 0) return Number(diatur[0].target_ml);

  const [rows] = await pool.query<RowDataPacket[]>('SELECT berat_kg FROM profil WHERE id_pengguna = ?', [userId]);
  const berat = Number(rows[0]?.berat_kg);
  return berat > 0 ? Math.round((berat * 35) / 50) * 50 : TARGET_BAWAAN_ML;
}

async function ringkasan(userId: number, tanggal: string) {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT COALESCE(SUM(jumlah_ml), 0) AS total FROM log_asupan_air WHERE id_pengguna = ? AND tanggal = ?',
    [userId, tanggal],
  );
  return { date: tanggal, consumedMl: Number(rows[0].total) || 0, targetMl: await targetMl(userId, tanggal) };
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
    [userId, tanggal, await targetMl(userId, tanggal), jumlah],
  );
  return res.status(201).json({ status: 'success', hydration: await ringkasan(userId, tanggal) });
});

router.put('/target', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const tanggal = req.body?.date;
  const target = Number(req.body?.targetMl);
  if (!tanggalValid(tanggal)) return res.status(400).json({ status: 'error', message: 'Tanggal tidak valid.' });
  if (!Number.isInteger(target) || target < BATAS_TARGET_ML.min || target > BATAS_TARGET_ML.max) {
    return res.status(400).json({
      status: 'error',
      message: `Target minum harus ${BATAS_TARGET_ML.min}–${BATAS_TARGET_ML.max} ml.`,
    });
  }

  await pool.query(
    'INSERT INTO log_asupan_air (id_pengguna, tanggal, target_ml, jumlah_ml) VALUES (?, ?, ?, 0)',
    [userId, tanggal, target],
  );
  return res.json({ status: 'success', hydration: await ringkasan(userId, tanggal) });
});

export default router;

// routes/weight.ts
// Riwayat berat badan (kartu & pop up Update Weight di Home).
//   GET /api/weight        -> { status, currentKg, entries: [{ date, weightKg }] }  (terbaru dulu, maks 120)
//   PUT /api/weight/:date  -> body { weightKg }, balasan { status, entry, currentKg }
//
// currentKg = berat di profil (sama dengan Personal Details). Ikut berubah jika
// tanggal yang diisi adalah catatan paling baru. Target kalori otomatis (Kebutuhan_Nutrisi.hitungOtomatis)
// dihitung dari berat profil setiap kali dibaca, jadi ikut berubah tanpa perlu disimpan ulang di sini.

import { Router, Request, Response } from 'express';
import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { diMasaDepan, tanggalValid } from '../utils/tanggal';

const router = Router();
router.use(wajibLogin);

const BATAS_KG = { min: 20, max: 300 }; // sama dengan Personal Details (routes/profile.ts)
const MAKS_RIWAYAT = 120;

async function beratProfil(userId: number): Promise<number | null> {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT berat_kg FROM profil WHERE id_pengguna = ?', [userId]);
  const berat = rows[0]?.berat_kg;
  return berat === null || berat === undefined ? null : Number(berat);
}

router.get('/', async (_req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal, berat_kg
       FROM log_berat_badan WHERE id_pengguna = ?
      ORDER BY tanggal DESC LIMIT ?`,
    [userId, MAKS_RIWAYAT],
  );
  return res.json({
    status: 'success',
    currentKg: await beratProfil(userId),
    entries: rows.map((r) => ({ date: r.tanggal as string, weightKg: Number(r.berat_kg) })),
  });
});

router.put('/:date', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const tanggal = req.params.date;
  const berat = Number(req.body?.weightKg);

  if (!tanggalValid(tanggal) || diMasaDepan(tanggal)) {
    return res.status(400).json({ status: 'error', message: 'Tanggal tidak valid.' });
  }
  if (!Number.isFinite(berat) || berat < BATAS_KG.min || berat > BATAS_KG.max) {
    return res.status(400).json({ status: 'error', message: `Berat badan harus ${BATAS_KG.min}–${BATAS_KG.max} kg.` });
  }
  const beratKg = Math.round(berat * 10) / 10;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1 tanggal = 1 berat (UNIQUE id_pengguna + tanggal): isi ulang menimpa yang lama
    await conn.query(
      `INSERT INTO log_berat_badan (id_pengguna, tanggal, berat_kg) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE berat_kg = VALUES(berat_kg)`,
      [userId, tanggal, beratKg],
    );

    // Berat di profil = catatan paling baru
    const [lebihBaru] = await conn.query<RowDataPacket[]>(
      'SELECT 1 FROM log_berat_badan WHERE id_pengguna = ? AND tanggal > ? LIMIT 1',
      [userId, tanggal],
    );
    if (lebihBaru.length === 0) {
      await conn.query(
        `INSERT INTO profil (id_pengguna, berat_kg) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE berat_kg = VALUES(berat_kg)`,
        [userId, beratKg],
      );
    }

    await conn.commit();
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error; // ditangkap global error handler di index.ts
  } finally {
    conn.release();
  }

  return res.json({
    status: 'success',
    entry: { date: tanggal, weightKg: beratKg },
    currentKg: await beratProfil(userId),
  });
});

export default router;

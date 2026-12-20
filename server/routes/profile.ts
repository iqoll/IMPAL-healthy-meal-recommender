// routes/profile.ts
// Personal Details pengguna yang sedang login.
//   GET /api/profile  -> { status, profile }
//   PUT /api/profile  -> body = profile, balasan { status, profile, user }
// Data diambil dari 3 tabel: pengguna (nama, email, no_hp), profil (tinggi, berat),
// dan kebutuhan_nutrisi (target kalori).

import { Router, Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { Kebutuhan_Nutrisi } from '../models/Kebutuhan_Nutrisi';

const router = Router();
router.use(wajibLogin);

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; // sama dengan routes/auth.ts
const PHONE_REGEX = /^\+?[0-9 ()-]{8,18}$/;                           // sama dengan models/PersonalDetails.ts di client

interface ProfileData {
  fullName: string;
  email: string;
  phoneNumber: string | null;
  caloriesGoal: number | null; // kcal
  weightKg: number | null;
  heightCm: number | null;
}

const angkaAtauNull = (v: unknown) => (v === null || v === undefined ? null : Number(v));

async function bacaProfil(userId: number): Promise<ProfileData | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT p.nama, p.email, p.no_hp, pr.tinggi_cm, pr.berat_kg, k.target_kalori
       FROM pengguna p
       LEFT JOIN profil pr ON pr.id_pengguna = p.id_pengguna
       LEFT JOIN kebutuhan_nutrisi k ON k.id_profil = pr.id_profil
      WHERE p.id_pengguna = ?`,
    [userId],
  );
  if (rows.length === 0) return null;

  const r = rows[0];
  return {
    fullName: r.nama,
    email: r.email,
    phoneNumber: r.no_hp ?? null,
    caloriesGoal: angkaAtauNull(r.target_kalori),
    weightKg: angkaAtauNull(r.berat_kg),
    heightCm: angkaAtauNull(r.tinggi_cm),
  };
}

// Angka opsional: kosong -> null, selain itu harus di dalam rentang
function angkaOpsional(v: unknown, min: number, max: number, desimal: number): number | null | undefined {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) return undefined; // undefined = tidak valid
  const kali = 10 ** desimal;
  return Math.round(n * kali) / kali;
}

function validasi(body: any): { data: ProfileData } | { pesan: string } {
  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phoneRaw = typeof body?.phoneNumber === 'string' ? body.phoneNumber.trim() : '';
  const caloriesGoal = angkaOpsional(body?.caloriesGoal, 500, 10000, 0);
  const weightKg = angkaOpsional(body?.weightKg, 20, 300, 1);
  const heightCm = angkaOpsional(body?.heightCm, 50, 250, 1);

  if (!fullName || fullName.length > 100) return { pesan: 'Nama wajib diisi (maksimal 100 karakter).' };
  if (!EMAIL_REGEX.test(email) || email.length > 150) return { pesan: 'Format email tidak valid.' };
  if (phoneRaw && !PHONE_REGEX.test(phoneRaw)) return { pesan: 'Format nomor HP tidak valid.' };
  if (caloriesGoal === undefined) return { pesan: 'Target kalori harus 500–10000 kcal.' };
  if (weightKg === undefined) return { pesan: 'Berat badan harus 20–300 kg.' };
  if (heightCm === undefined) return { pesan: 'Tinggi badan harus 50–250 cm.' };

  return { data: { fullName, email, phoneNumber: phoneRaw || null, caloriesGoal, weightKg, heightCm } };
}

router.get('/', async (_req: Request, res: Response) => {
  const profile = await bacaProfil(ambilUserId(res));
  if (!profile) return res.status(404).json({ status: 'error', message: 'Akun tidak ditemukan.' });
  return res.json({ status: 'success', profile });
});

router.put('/', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const hasil = validasi(req.body);
  if ('pesan' in hasil) return res.status(400).json({ status: 'error', message: hasil.pesan });
  const d = hasil.data;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [ubah] = await conn.query<ResultSetHeader>(
      'UPDATE pengguna SET nama = ?, email = ?, no_hp = ? WHERE id_pengguna = ?',
      [d.fullName, d.email, d.phoneNumber, userId],
    );
    if (ubah.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ status: 'error', message: 'Akun tidak ditemukan.' });
    }

    // profil: 1 baris per pengguna (UNIQUE id_pengguna)
    await conn.query(
      `INSERT INTO profil (id_pengguna, tinggi_cm, berat_kg) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE tinggi_cm = VALUES(tinggi_cm), berat_kg = VALUES(berat_kg)`,
      [userId, d.heightCm, d.weightKg],
    );
    const [profil] = await conn.query<RowDataPacket[]>('SELECT id_profil FROM profil WHERE id_pengguna = ?', [userId]);
    const idProfil = profil[0].id_profil;

    if (d.caloriesGoal === null) {
      await conn.query('DELETE FROM kebutuhan_nutrisi WHERE id_profil = ?', [idProfil]);
    } else {
      const target = Kebutuhan_Nutrisi.dariKalori(d.caloriesGoal);
      await conn.query(
        `INSERT INTO kebutuhan_nutrisi (id_profil, target_kalori, target_protein_g, target_karbo_g, target_lemak_g)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE target_kalori = VALUES(target_kalori), target_protein_g = VALUES(target_protein_g),
           target_karbo_g = VALUES(target_karbo_g), target_lemak_g = VALUES(target_lemak_g)`,
        [idProfil, target.targetKalori, target.targetProtein, target.targetKarbohidrat, target.targetLemak],
      );
    }

    await conn.commit();
  } catch (error: any) {
    await conn.rollback().catch(() => {});
    if (error?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ status: 'error', message: 'Email sudah dipakai akun lain.' });
    }
    throw error; // ditangkap global error handler di index.ts
  } finally {
    conn.release();
  }

  const profile = await bacaProfil(userId);
  return res.json({
    status: 'success',
    profile,
    user: { id: userId, nama: profile!.fullName, email: profile!.email },
  });
});

export default router;

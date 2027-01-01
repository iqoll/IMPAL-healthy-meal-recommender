// routes/profile.ts
// Personal Details pengguna yang sedang login.
//   GET /api/profile  -> { status, profile }
//   PUT /api/profile  -> body = profile, balasan { status, profile, user }
// Data diambil dari 3 tabel: pengguna (nama, email, no_hp), profil (tinggi, berat, usia,
// jenis_kelamin, tujuan, level_aktivitas), dan kebutuhan_nutrisi (target kalori).
//
// caloriesGoal = target kalori yang diisi pengguna sendiri (null = belum diisi). Selama kosong,
// aplikasi memakai target otomatis dari profil (caloriesGoalAuto, lihat Kebutuhan_Nutrisi.hitungOtomatis).
// Mengosongkan Calories Goal berarti kembali ke target otomatis.

import { Router, Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { Kebutuhan_Nutrisi } from '../models/Kebutuhan_Nutrisi';
import { LevelAktivitas as ActivityLevel, levelAktivitasDariDb as aktivitasDariDb } from '../models/Profil';

const router = Router();
router.use(wajibLogin);

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; // sama dengan routes/auth.ts
const PHONE_REGEX = /^\+?[0-9 ()-]{8,18}$/;                           // sama dengan models/PersonalDetails.ts di client

type Gender = 'male' | 'female';

interface ProfileData {
  fullName: string;
  email: string;
  phoneNumber: string | null;
  caloriesGoal: number | null; // kcal, diisi pengguna sendiri
  caloriesGoalAuto: number | null; // kcal, dihitung dari profil; null jika data profil belum lengkap
  weightKg: number | null;
  heightCm: number | null;
  age: number | null;                  // tahun
  gender: Gender | null;
  dietGoal: string | null;             // teks bebas, maks. 30 karakter (kolom profil.tujuan)
  activityLevel: ActivityLevel | null;
}

// Usia, jenis kelamin, tujuan diet, dan level aktivitas boleh tidak dikirim (undefined) oleh
// klien versi lama; nilainya di database kemudian tidak diubah.
type FieldBaru = 'age' | 'gender' | 'dietGoal' | 'activityLevel';
type ProfileInput = Omit<ProfileData, FieldBaru | 'caloriesGoalAuto'> & Partial<Pick<ProfileData, FieldBaru>>;

const DIET_GOAL_MAX = 30; // panjang kolom profil.tujuan

// Level aktivitas disimpan dalam bahasa Indonesia, sama dengan data demo (mis. 'Ringan')
const AKTIVITAS_KE_DB: Record<ActivityLevel, string> = { low: 'Ringan', medium: 'Sedang', high: 'Berat' };
const LEVEL_AKTIVITAS = Object.keys(AKTIVITAS_KE_DB) as ActivityLevel[];

// Jenis kelamin disimpan persis 'Pria' atau 'Wanita' (atau NULL), karena models/Profil.ts
// membandingkan gender === 'Pria' dan memakai rumus BMR wanita untuk nilai lain apa pun,
// termasuk kosong. Karena itu API hanya menerima 'male' / 'female' / null, dan nilai lain di
// database (mis. 'pria' atau 'L') tidak ditebak: ditampilkan sebagai belum diisi.
const GENDER_KE_DB: Record<Gender, 'Pria' | 'Wanita'> = { male: 'Pria', female: 'Wanita' };
const JENIS_KELAMIN = Object.keys(GENDER_KE_DB) as Gender[];

function genderDariDb(v: unknown): Gender | null {
  if (v === 'Pria') return 'male';
  if (v === 'Wanita') return 'female';
  return null;
}

const angkaAtauNull = (v: unknown) => (v === null || v === undefined ? null : Number(v));

async function bacaProfil(userId: number): Promise<ProfileData | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT p.nama, p.email, p.no_hp, pr.tinggi_cm, pr.berat_kg, pr.usia, pr.jenis_kelamin, pr.tujuan,
            pr.level_aktivitas,
            k.target_kalori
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
    caloriesGoalAuto: (await Kebutuhan_Nutrisi.hitungOtomatis(userId))?.targetKalori ?? null,
    weightKg: angkaAtauNull(r.berat_kg),
    heightCm: angkaAtauNull(r.tinggi_cm),
    age: angkaAtauNull(r.usia),
    gender: genderDariDb(r.jenis_kelamin),
    dietGoal: r.tujuan || null,
    activityLevel: aktivitasDariDb(r.level_aktivitas),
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

function validasi(body: any): { data: ProfileInput } | { pesan: string } {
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

  const data: ProfileInput = { fullName, email, phoneNumber: phoneRaw || null, caloriesGoal, weightKg, heightCm };

  if (body?.age !== undefined) {
    const age = angkaOpsional(body.age, 10, 120, 0);
    if (age === undefined || (age !== null && !Number.isInteger(Number(body.age)))) {
      return { pesan: 'Usia harus bilangan bulat 10–120 tahun.' };
    }
    data.age = age;
  }
  if (body?.gender !== undefined) {
    if (body.gender === null || body.gender === '') data.gender = null;
    else if (JENIS_KELAMIN.includes(body.gender)) data.gender = body.gender;
    else return { pesan: 'Jenis kelamin harus male atau female.' };
  }
  if (body?.dietGoal !== undefined) {
    if (body.dietGoal !== null && typeof body.dietGoal !== 'string') return { pesan: 'Tujuan diet tidak valid.' };
    const dietGoal = (body.dietGoal ?? '').trim();
    if (dietGoal.length > DIET_GOAL_MAX) return { pesan: `Tujuan diet maksimal ${DIET_GOAL_MAX} karakter.` };
    data.dietGoal = dietGoal || null;
  }
  if (body?.activityLevel !== undefined) {
    if (body.activityLevel === null || body.activityLevel === '') data.activityLevel = null;
    else if (LEVEL_AKTIVITAS.includes(body.activityLevel)) data.activityLevel = body.activityLevel;
    else return { pesan: 'Level aktivitas harus low, medium, atau high.' };
  }

  return { data };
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
    // Kolom yang tidak dikirim klien tidak diubah
    const tambahan: [string, unknown][] = [];
    if (d.age !== undefined) tambahan.push(['usia', d.age]);
    if (d.gender !== undefined) {
      tambahan.push(['jenis_kelamin', d.gender === null ? null : GENDER_KE_DB[d.gender]]);
    }
    if (d.dietGoal !== undefined) tambahan.push(['tujuan', d.dietGoal]);
    if (d.activityLevel !== undefined) {
      tambahan.push(['level_aktivitas', d.activityLevel === null ? null : AKTIVITAS_KE_DB[d.activityLevel]]);
    }
    if (tambahan.length > 0) {
      await conn.query(
        `UPDATE profil SET ${tambahan.map(([kolom]) => `${kolom} = ?`).join(', ')} WHERE id_pengguna = ?`,
        [...tambahan.map(([, nilai]) => nilai), userId],
      );
    }
    const [profil] = await conn.query<RowDataPacket[]>('SELECT id_profil FROM profil WHERE id_pengguna = ?', [userId]);
    const idProfil = profil[0].id_profil;

    if (d.caloriesGoal === null) {
      // Tanpa target tersimpan, aplikasi memakai target otomatis dari profil (atau bawaan 2000 kcal)
      await conn.query('DELETE FROM kebutuhan_nutrisi WHERE id_profil = ?', [idProfil]);
    } else {
      // Makro hanya dihitung ulang jika target kalorinya berubah, supaya makro yang diatur sendiri
      // di "Edit Calories & Nutrients" tidak hilang saat pengguna mengubah data profil yang lain
      const [lama] = await conn.query<RowDataPacket[]>(
        'SELECT target_kalori FROM kebutuhan_nutrisi WHERE id_profil = ?',
        [idProfil],
      );
      if (lama[0]?.target_kalori !== d.caloriesGoal) {
        await Kebutuhan_Nutrisi.dariKalori(d.caloriesGoal).simpan(userId, conn);
      }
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

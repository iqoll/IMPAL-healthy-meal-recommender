// Kebutuhan nutrisi harian pengguna (tabel kebutuhan_nutrisi, terhubung lewat profil)
// Dipakai Sistem_AI pada Sequence Diagram #6 Pemberian Rekomendasi Makanan.

import { RowDataPacket } from 'mysql2';
import { PoolConnection } from 'mysql2/promise';
import pool from '../database/connection';
import { FAKTOR_AKTIVITAS, FAKTOR_AKTIVITAS_BAWAAN, levelAktivitasDariDb, Profil } from './Profil';

export type WaktuMakan = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// Porsi kebutuhan harian per waktu makan (total 100%)
const PORSI_WAKTU_MAKAN: Record<WaktuMakan, number> = {
  breakfast: 0.25,
  lunch: 0.35,
  dinner: 0.3,
  snack: 0.1,
};

export const KALORI_BAWAAN = 2000; // kcal
const BATAS_KALORI = { min: 500, max: 10000 }; // sama dengan validasi Calories Goal (routes/profile.ts)

// Asal target harian:
//   manual  = disimpan pengguna (Edit Calories & Nutrients atau Calories Goal di Personal Details)
//   auto    = dihitung dari profil (berat, tinggi, usia, jenis kelamin, Activity Level)
//   default = profil belum lengkap, dipakai 2000 kcal
export type SumberTarget = 'manual' | 'auto' | 'default';

const angkaAtauNull = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export class Kebutuhan_Nutrisi {
  constructor(
    public targetKalori: number,
    public targetProtein: number,    // gram
    public targetKarbohidrat: number, // gram
    public targetLemak: number,      // gram
  ) {}

  // + getNutrisiData(): Kebutuhan_Nutrisi
  public getNutrisiData(): Kebutuhan_Nutrisi {
    return this;
  }

  // Ambil kebutuhan nutrisi pengguna dari database (null jika belum ada)
  public static async getNutrisiData(userId: number): Promise<Kebutuhan_Nutrisi | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT k.target_kalori, k.target_protein_g, k.target_karbo_g, k.target_lemak_g
         FROM kebutuhan_nutrisi k
         JOIN profil p ON p.id_profil = k.id_profil
        WHERE p.id_pengguna = ?
        LIMIT 1`,
      [userId],
    );
    if (rows.length === 0) return null;

    const r = rows[0];
    return new Kebutuhan_Nutrisi(
      Number(r.target_kalori) || 0,
      Number(r.target_protein_g) || 0,
      Number(r.target_karbo_g) || 0,
      Number(r.target_lemak_g) || 0,
    );
  }

  // Target harian dari target kalori. Pembagian makro sama dengan Profil.hitungKebutuhanNutrisi():
  // protein 15% (4 kcal/g), lemak 25% (9 kcal/g), karbohidrat 60% (4 kcal/g)
  public static dariKalori(kalori: number): Kebutuhan_Nutrisi {
    return new Kebutuhan_Nutrisi(
      kalori,
      Math.round((kalori * 0.15) / 4),
      Math.round((kalori * 0.6) / 4),
      Math.round((kalori * 0.25) / 9),
    );
  }

  // Simpan sebagai target harian pengguna (1 baris per profil). Profil dibuat dulu jika belum ada.
  // `db` diisi koneksi transaksi jika penyimpanan ini bagian dari transaksi lain.
  public async simpan(userId: number, db: Pick<PoolConnection, 'query'> = pool): Promise<void> {
    await db.query(
      'INSERT INTO profil (id_pengguna) VALUES (?) ON DUPLICATE KEY UPDATE id_pengguna = VALUES(id_pengguna)',
      [userId],
    );
    await db.query(
      `INSERT INTO kebutuhan_nutrisi (id_profil, target_kalori, target_protein_g, target_karbo_g, target_lemak_g)
       SELECT id_profil, ?, ?, ?, ? FROM profil WHERE id_pengguna = ?
       ON DUPLICATE KEY UPDATE target_kalori = VALUES(target_kalori), target_protein_g = VALUES(target_protein_g),
         target_karbo_g = VALUES(target_karbo_g), target_lemak_g = VALUES(target_lemak_g)`,
      [this.targetKalori, this.targetProtein, this.targetKarbohidrat, this.targetLemak, userId],
    );
  }

  // Target otomatis dari profil lewat Profil.hitungKebutuhanNutrisi() (Algoritma 3.4.1), dengan faktor
  // aktivitas dari Activity Level. Butuh berat, tinggi, usia, dan jenis kelamin; jika salah satunya belum
  // diisi, hasilnya null. Jenis kelamin harus persis 'Pria' atau 'Wanita', karena rumusnya memakai rumus
  // wanita untuk nilai lain apa pun. Tidak disimpan ke database: dihitung setiap kali dibaca, sehingga
  // langsung ikut berubah saat berat (Update Weight atau Personal Details) atau data profil lain berubah.
  public static async hitungOtomatis(userId: number): Promise<Kebutuhan_Nutrisi | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT usia, jenis_kelamin, tinggi_cm, berat_kg, level_aktivitas FROM profil WHERE id_pengguna = ?',
      [userId],
    );
    const r = rows[0];
    if (!r) return null;

    const berat = angkaAtauNull(r.berat_kg);
    const tinggi = angkaAtauNull(r.tinggi_cm);
    const usia = angkaAtauNull(r.usia);
    const gender = r.jenis_kelamin;
    if (berat === null || tinggi === null || usia === null) return null;
    if (gender !== 'Pria' && gender !== 'Wanita') return null;

    const level = levelAktivitasDariDb(r.level_aktivitas);
    const faktor = level ? FAKTOR_AKTIVITAS[level] : FAKTOR_AKTIVITAS_BAWAAN;
    // Nama & username tidak dipakai dalam perhitungan
    const hasil = new Profil('', '', gender, tinggi, berat).hitungKebutuhanNutrisi(usia, faktor);

    // Kombinasi profil yang ekstrem (mis. 20 kg) bisa menghasilkan < 500 kcal: dibatasi ke rentang
    // yang sama dengan Calories Goal, lalu makronya dibagi ulang dengan rasio yang sama
    const kalori = Math.min(BATAS_KALORI.max, Math.max(BATAS_KALORI.min, hasil.targetKaloriHarian));
    if (kalori !== hasil.targetKaloriHarian) return Kebutuhan_Nutrisi.dariKalori(kalori);
    return new Kebutuhan_Nutrisi(hasil.targetKaloriHarian, hasil.targetProtein, hasil.targetKarbohidrat, hasil.targetLemak);
  }

  // Target harian yang dipakai aplikasi: target yang disimpan pengguna, jika tidak ada dihitung otomatis
  // dari profil, jika profil belum lengkap dipakai bawaan 2000 kcal
  public static async targetHarianNutrisi(userId: number): Promise<{ nutrisi: Kebutuhan_Nutrisi; sumber: SumberTarget }> {
    const tersimpan = await Kebutuhan_Nutrisi.getNutrisiData(userId);
    if (tersimpan && tersimpan.targetKalori > 0) return { nutrisi: tersimpan, sumber: 'manual' };

    const otomatis = await Kebutuhan_Nutrisi.hitungOtomatis(userId);
    if (otomatis) return { nutrisi: otomatis, sumber: 'auto' };

    return { nutrisi: Kebutuhan_Nutrisi.dariKalori(KALORI_BAWAAN), sumber: 'default' };
  }

  // Untuk Meals, Calendar & Home (goal). isDefault = true jika memakai bawaan 2000 kcal.
  public static async targetHarian(userId: number) {
    const { nutrisi, sumber } = await Kebutuhan_Nutrisi.targetHarianNutrisi(userId);
    return {
      calories: nutrisi.targetKalori,
      protein: nutrisi.targetProtein,
      carbs: nutrisi.targetKarbohidrat,
      fats: nutrisi.targetLemak,
      isDefault: sumber === 'default',
      source: sumber,
    };
  }

  // Target untuk satu waktu makan, mis. makan siang = 35% kebutuhan harian
  public targetPerWaktuMakan(waktu: WaktuMakan) {
    const porsi = PORSI_WAKTU_MAKAN[waktu];
    return {
      kalori: Math.round(this.targetKalori * porsi),
      protein: Math.round(this.targetProtein * porsi),
      karbohidrat: Math.round(this.targetKarbohidrat * porsi),
      lemak: Math.round(this.targetLemak * porsi),
    };
  }
}

export default Kebutuhan_Nutrisi;

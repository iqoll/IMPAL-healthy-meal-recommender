// Kebutuhan nutrisi harian pengguna (tabel kebutuhan_nutrisi, terhubung lewat profil)
// Dipakai Sistem_AI pada Sequence Diagram #6 Pemberian Rekomendasi Makanan.

import { RowDataPacket } from 'mysql2';
import { PoolConnection } from 'mysql2/promise';
import pool from '../database/connection';

export type WaktuMakan = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// Porsi kebutuhan harian per waktu makan (total 100%)
const PORSI_WAKTU_MAKAN: Record<WaktuMakan, number> = {
  breakfast: 0.25,
  lunch: 0.35,
  dinner: 0.3,
  snack: 0.1,
};

export const KALORI_BAWAAN = 2000; // kcal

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

  // Untuk Meals, Calendar & Home: jika pengguna belum mengisi target kalori di Personal Details,
  // dipakai target bawaan 2000 kcal (isDefault = true)
  public static async targetHarian(userId: number) {
    const tersimpan = await Kebutuhan_Nutrisi.getNutrisiData(userId);
    const nutrisi = tersimpan && tersimpan.targetKalori > 0 ? tersimpan : Kebutuhan_Nutrisi.dariKalori(KALORI_BAWAAN);
    return {
      calories: nutrisi.targetKalori,
      protein: nutrisi.targetProtein,
      carbs: nutrisi.targetKarbohidrat,
      fats: nutrisi.targetLemak,
      isDefault: nutrisi !== tersimpan,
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

// Kebutuhan nutrisi harian pengguna (tabel kebutuhan_nutrisi, terhubung lewat profil)
// Dipakai Sistem_AI pada Sequence Diagram #6 Pemberian Rekomendasi Makanan.

import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';

export type WaktuMakan = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// Porsi kebutuhan harian per waktu makan (total 100%)
const PORSI_WAKTU_MAKAN: Record<WaktuMakan, number> = {
  breakfast: 0.25,
  lunch: 0.35,
  dinner: 0.3,
  snack: 0.1,
};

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

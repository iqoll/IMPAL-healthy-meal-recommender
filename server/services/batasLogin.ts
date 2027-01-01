// services/batasLogin.ts
// Membatasi login gagal berulang per email: 5 kali gagal dalam 15 menit -> login dikunci 15 menit.
// Email yang tidak terdaftar ikut dihitung, supaya jawabannya tidak membocorkan email mana yang ada.
// Hitungan dihapus saat login berhasil.

import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';

export const BATAS_LOGIN = {
  MAKS_GAGAL: 5,
  JENDELA_MENIT: 15,
  KUNCI_MENIT: 15,
} as const;

/** Sisa waktu kunci dalam detik; 0 = tidak terkunci */
export async function sisaKunci(email: string): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COALESCE(GREATEST(0, TIMESTAMPDIFF(SECOND, NOW(), terkunci_sampai)), 0) AS sisa
       FROM login_gagal WHERE email = ?`,
    [email]
  );
  return rows.length ? Number(rows[0].sisa) : 0;
}

/** Mencatat satu login gagal. tungguDetik > 0 berarti percobaan ini membuat login terkunci. */
export async function catatGagal(email: string): Promise<{ sisaPercobaan: number; tungguDetik: number }> {
  const { MAKS_GAGAL, JENDELA_MENIT, KUNCI_MENIT } = BATAS_LOGIN;
  // Urutan kolom penting: MariaDB/MySQL mengisi kolom dari kiri ke kanan, dan kolom yang sudah
  // diisi dipakai dengan nilai barunya. jumlah_gagal dihitung dari gagal_pertama_pada yang LAMA,
  // dan terkunci_sampai memakai jumlah_gagal yang BARU.
  await pool.query(
    `INSERT INTO login_gagal (email, jumlah_gagal, gagal_pertama_pada) VALUES (?, 1, NOW())
     ON DUPLICATE KEY UPDATE
       jumlah_gagal = IF(gagal_pertama_pada IS NULL OR gagal_pertama_pada <= NOW() - INTERVAL ? MINUTE,
                         1, jumlah_gagal + 1),
       gagal_pertama_pada = IF(gagal_pertama_pada IS NULL OR gagal_pertama_pada <= NOW() - INTERVAL ? MINUTE,
                               NOW(), gagal_pertama_pada),
       terkunci_sampai = IF(jumlah_gagal >= ?, NOW() + INTERVAL ? MINUTE, terkunci_sampai)`,
    [email, JENDELA_MENIT, JENDELA_MENIT, MAKS_GAGAL, KUNCI_MENIT]
  );
  const [[r]] = await pool.query<RowDataPacket[]>(
    `SELECT jumlah_gagal, COALESCE(GREATEST(0, TIMESTAMPDIFF(SECOND, NOW(), terkunci_sampai)), 0) AS sisa
       FROM login_gagal WHERE email = ?`,
    [email]
  );
  // Sesekali bersihkan catatan lama yang sudah tidak berpengaruh
  await pool.query(
    `DELETE FROM login_gagal
      WHERE gagal_pertama_pada < NOW() - INTERVAL 1 DAY AND (terkunci_sampai IS NULL OR terkunci_sampai < NOW())`
  );
  return { sisaPercobaan: Math.max(0, MAKS_GAGAL - Number(r.jumlah_gagal)), tungguDetik: Number(r.sisa) };
}

export async function hapusGagal(email: string): Promise<void> {
  await pool.query('DELETE FROM login_gagal WHERE email = ?', [email]);
}

export const pesanTerkunci = (detik: number) =>
  `Terlalu banyak percobaan login yang gagal. Coba lagi dalam ${Math.max(1, Math.ceil(detik / 60))} menit.`;

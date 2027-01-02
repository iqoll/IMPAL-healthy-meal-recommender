// database/cekMigrasi.ts
// Mengingatkan di terminal jika database belum memakai migrasi terbaru (folder database/migrasi).

import { RowDataPacket } from 'mysql2';
import pool from './connection';

// Kolom terakhir dari setiap migrasi: jika belum ada, migrasi itu belum dijalankan
const KOLOM_WAJIB = [
  { file: '001-tahap1.sql', tabel: 'bahan_makanan', kolom: 'ditambahkan_pada' },
  { file: '001-tahap1.sql', tabel: 'pengguna', kolom: 'no_hp' },
  { file: '002-tahap2.sql', tabel: 'menu_makanan', kolom: 'tersimpan' },
  { file: '002-tahap2.sql', tabel: 'log_kalender', kolom: 'porsi' },
  { file: '002-tahap2.sql', tabel: 'log_berat_badan', kolom: 'berat_kg' },
  { file: '003-food-preferences.sql', tabel: 'preferensi', kolom: 'masakan_favorit' },
  { file: '004-otp.sql', tabel: 'pengguna', kolom: 'email_terverifikasi_pada' },
  { file: '004-otp.sql', tabel: 'kode_otp', kolom: 'kode_hash' },
  { file: '004-otp.sql', tabel: 'login_gagal', kolom: 'terkunci_sampai' },
  { file: '005-perangkat.sql', tabel: 'perangkat_tepercaya', kolom: 'token_hash' },
  { file: '006-feedback.sql', tabel: 'feedback', kolom: 'rating' },
  { file: '007-notifikasi.sql', tabel: 'notifikasi', kolom: 'sudah_dibaca' },
  { file: '008-notifikasi-dihapus.sql', tabel: 'notifikasi', kolom: 'dihapus_pada' },
];

export async function cekMigrasi() {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT TABLE_NAME AS tabel, COLUMN_NAME AS kolom
         FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()`,
    );
    const ada = new Set(rows.map((r) => `${r.tabel}.${r.kolom}`));
    const belum = [...new Set(KOLOM_WAJIB.filter((k) => !ada.has(`${k.tabel}.${k.kolom}`)).map((k) => k.file))];
    for (const file of belum) {
      console.warn(`⚠️   Database belum dimigrasi. Jalankan: mysql -uroot maseh_db < database/migrasi/${file}`);
    }
  } catch {
    // Koneksi gagal sudah dilaporkan oleh database/connection.ts
  }
}

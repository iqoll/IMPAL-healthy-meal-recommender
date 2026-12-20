-- =============================================================
-- Migrasi 001 (Tahap 1: Profile & Ingredients)
-- Untuk database maseh_db yang SUDAH ADA. Aman dijalankan berulang kali.
-- Database baru yang dibuat dari setup.sql sudah berisi perubahan ini.
--
-- Jalankan dari folder server:
--   /opt/lampp/bin/mysql -h127.0.0.1 -uroot maseh_db < database/migrasi/001-tahap1.sql
-- (Butuh MariaDB, seperti di XAMPP, karena memakai ADD COLUMN IF NOT EXISTS)
-- =============================================================

-- Nomor HP di Personal Details (boleh kosong)
ALTER TABLE pengguna
  ADD COLUMN IF NOT EXISTS no_hp VARCHAR(20) DEFAULT NULL AFTER email;

-- Kategori & tanggal ditambahkan di fitur Ingredients
ALTER TABLE bahan_makanan
  ADD COLUMN IF NOT EXISTS kategori VARCHAR(30) DEFAULT NULL AFTER nama_bahan,
  ADD COLUMN IF NOT EXISTS ditambahkan_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER tgl_kadaluarsa;

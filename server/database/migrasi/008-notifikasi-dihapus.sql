-- =============================================================
-- Migrasi 008 (Notifikasi yang dihapus)
-- Untuk database maseh_db yang SUDAH ADA (jalankan setelah 007). Aman dijalankan berulang kali.
-- Database baru yang dibuat dari setup.sql sudah berisi perubahan ini.
--
-- Jalankan dari folder server:
--   mysql -h127.0.0.1 -uroot maseh_db < database/migrasi/008-notifikasi-dihapus.sql
-- (Butuh MariaDB, seperti di XAMPP, karena memakai ADD COLUMN IF NOT EXISTS)
-- =============================================================

-- Notifikasi yang dihapus hanya ditandai. Jika barisnya benar-benar dihapus, notifikasi otomatis
-- hari itu akan dibuat lagi (belum dibaca) setiap kali halaman dibuka.
ALTER TABLE notifikasi
  ADD COLUMN IF NOT EXISTS dihapus_pada TIMESTAMP NULL DEFAULT NULL AFTER dibuat_pada;

-- =============================================================
-- Migrasi 006 (Send Feedback)
-- Untuk database maseh_db yang SUDAH ADA. Aman dijalankan berulang kali.
-- Database baru yang dibuat dari setup.sql sudah berisi perubahan ini.
--
-- Jalankan dari folder server:
--   /opt/lampp/bin/mysql -h127.0.0.1 -uroot maseh_db < database/migrasi/006-feedback.sql
-- (Butuh MariaDB, seperti di XAMPP, karena memakai ADD COLUMN IF NOT EXISTS)
-- =============================================================

-- Nilai 1-5 dari pengguna (opsional). Batas 1-5 diperiksa di routes/feedback.ts.
-- Kolom lain sudah ada: kategori ('issue' / 'suggestion', opsional) dan pesan.
ALTER TABLE feedback
  ADD COLUMN IF NOT EXISTS rating TINYINT DEFAULT NULL AFTER pesan;

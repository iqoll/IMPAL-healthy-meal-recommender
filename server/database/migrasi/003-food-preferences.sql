-- =============================================================
-- Migrasi 003 (Food Preferences)
-- Untuk database maseh_db yang SUDAH ADA. Aman dijalankan berulang kali.
-- Database baru yang dibuat dari setup.sql sudah berisi perubahan ini.
--
-- Jalankan dari folder server:
--   /opt/lampp/bin/mysql -h127.0.0.1 -uroot maseh_db < database/migrasi/003-food-preferences.sql
-- (Butuh MariaDB, seperti di XAMPP, karena memakai ADD COLUMN IF NOT EXISTS)
-- =============================================================

-- Masakan favorit (Cuisines di pop up Food Preferences), daftar dipisah koma, mis. "Indonesian, Japanese".
-- Kolom lain sudah ada: jenis_diet (Diets), alergi (Allergens), bahan_tidak_disukai (Disliked Ingredients).
-- jenis_diet diperlebar dari 50 ke 255 karakter: semua 8 pilihan diet (~80 karakter) harus muat.
ALTER TABLE preferensi
  MODIFY COLUMN jenis_diet VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS masakan_favorit TEXT DEFAULT NULL AFTER jenis_diet;

-- =============================================================
-- Migrasi 002 (Tahap 2: Meals, Calendar, Update Weight, Health)
-- Untuk database maseh_db yang SUDAH ADA. Aman dijalankan berulang kali.
-- Database baru yang dibuat dari setup.sql sudah berisi perubahan ini.
--
-- Jalankan dari folder server:
--   /opt/lampp/bin/mysql -h127.0.0.1 -uroot maseh_db < database/migrasi/002-tahap2.sql
-- (Butuh MariaDB, seperti di XAMPP, karena memakai ... IF NOT EXISTS)
-- =============================================================

-- Menu milik pengguna. Setiap makanan yang dicatat di Meals disimpan di sini.
--   id_pengguna NULL = menu umum (bukan milik siapa pun)
--   tersimpan = 1    = tampil di daftar "My meals" pada pop up Log Food
ALTER TABLE menu_makanan
  ADD COLUMN IF NOT EXISTS id_pengguna INT(11) DEFAULT NULL AFTER id_menu,
  ADD COLUMN IF NOT EXISTS tersimpan TINYINT(1) NOT NULL DEFAULT 0 AFTER kategori,
  ADD COLUMN IF NOT EXISTS dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER tersimpan,
  ADD CONSTRAINT fk_menu_pengguna FOREIGN KEY IF NOT EXISTS (id_pengguna)
    REFERENCES pengguna (id_pengguna) ON DELETE CASCADE ON UPDATE CASCADE;

-- Satu baris = satu makanan yang dimakan pada satu tanggal & waktu makan.
-- Gizi yang dimakan = gizi menu (per porsi) x porsi.
ALTER TABLE log_kalender
  ADD COLUMN IF NOT EXISTS porsi DECIMAL(5,2) NOT NULL DEFAULT 1.00 AFTER waktu_makan,
  ADD COLUMN IF NOT EXISTS dicatat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER berat_badan_kg,
  ADD INDEX IF NOT EXISTS idx_log_pengguna_tanggal (id_pengguna, tanggal);

-- Satu baris = satu kali minum (jumlah per hari = SUM(jumlah_ml))
ALTER TABLE log_asupan_air
  ADD INDEX IF NOT EXISTS idx_air_pengguna_tanggal (id_pengguna, tanggal);

-- Riwayat berat badan (Update Weight di Home): 1 tanggal = 1 berat per pengguna.
-- Tabel terpisah karena log_kalender wajib punya menu (id_menu NOT NULL).
CREATE TABLE IF NOT EXISTS log_berat_badan (
  id_berat INT(11) NOT NULL AUTO_INCREMENT,
  id_pengguna INT(11) NOT NULL,
  tanggal DATE NOT NULL,
  berat_kg DECIMAL(5,1) NOT NULL,
  dicatat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_berat),
  UNIQUE KEY uq_berat_pengguna_tanggal (id_pengguna, tanggal),
  CONSTRAINT fk_berat_pengguna FOREIGN KEY (id_pengguna)
    REFERENCES pengguna (id_pengguna) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

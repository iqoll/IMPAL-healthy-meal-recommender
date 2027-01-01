-- =============================================================
-- Migrasi 005 (OTP login dari perangkat baru)
-- Untuk database maseh_db yang SUDAH ADA. Aman dijalankan berulang kali.
-- Database baru yang dibuat dari setup.sql sudah berisi perubahan ini.
--
-- Jalankan dari folder server:
--   /opt/lampp/bin/mysql -h127.0.0.1 -uroot maseh_db < database/migrasi/005-perangkat.sql
-- =============================================================

-- Perangkat (HP / browser) yang sudah lolos kode OTP. Login dari perangkat ini tidak meminta kode
-- lagi sampai kedaluwarsa_pada (30 hari). Aplikasi menyimpan token aslinya; database hanya
-- menyimpan SHA-256 token itu. Semua baris pengguna dihapus saat password direset.
CREATE TABLE IF NOT EXISTS `perangkat_tepercaya` (
  `id_perangkat` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `token_hash` char(64) NOT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `kedaluwarsa_pada` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_perangkat`),
  UNIQUE KEY `uk_perangkat_token` (`token_hash`),
  KEY `idx_perangkat_pengguna` (`id_pengguna`),
  CONSTRAINT `fk_perangkat_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

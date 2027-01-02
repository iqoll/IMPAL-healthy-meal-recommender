-- =============================================================
-- Migrasi 007 (Notification)
-- Untuk database maseh_db yang SUDAH ADA. Aman dijalankan berulang kali.
-- Database baru yang dibuat dari setup.sql sudah berisi perubahan ini.
--
-- Jalankan dari folder server:
--   mysql -h127.0.0.1 -uroot maseh_db < database/migrasi/007-notifikasi.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS `notifikasi` (
  `id_notifikasi` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `kunci_unik` varchar(120) DEFAULT NULL,
  `kategori` varchar(20) NOT NULL,
  `tipe_ikon` varchar(20) NOT NULL DEFAULT 'reminder',
  `judul` varchar(150) NOT NULL,
  `pesan` text NOT NULL,
  `sudah_dibaca` tinyint(1) NOT NULL DEFAULT 0,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_notifikasi`),
  UNIQUE KEY `uq_notifikasi_pengguna_kunci` (`id_pengguna`, `kunci_unik`),
  KEY `idx_notifikasi_pengguna_waktu` (`id_pengguna`, `dibuat_pada`),
  CONSTRAINT `fk_notifikasi_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

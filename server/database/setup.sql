-- =============================================================
-- Script Setup Database: maseh_db
-- Membuat database baru beserta semua tabelnya (sudah termasuk semua file di database/migrasi).
-- Aman dijalankan berulang: tabel yang sudah ada tidak dihapus.
-- Untuk database yang sudah ada, cukup jalankan file di database/migrasi.
--
-- Jalankan dari folder server:
--   /opt/lampp/bin/mysql -h127.0.0.1 -uroot < database/setup.sql
--
-- Akun demo: demo@example.com / password123
-- Isi data rekomendasi untuk akun demo (opsional): npm run seed:rekomendasi
-- =============================================================

CREATE DATABASE IF NOT EXISTS maseh_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE maseh_db;

CREATE TABLE IF NOT EXISTS `pengguna` (
  `id_pengguna` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `email_terverifikasi_pada` timestamp NULL DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_pengguna`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `profil` (
  `id_profil` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `usia` int(11) DEFAULT NULL,
  `jenis_kelamin` varchar(10) DEFAULT NULL,
  `tinggi_cm` decimal(5,1) DEFAULT NULL,
  `berat_kg` decimal(5,1) DEFAULT NULL,
  `tujuan` varchar(30) DEFAULT NULL,
  `level_aktivitas` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id_profil`),
  UNIQUE KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `fk_profil_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `kebutuhan_nutrisi` (
  `id_kebutuhan` int(11) NOT NULL AUTO_INCREMENT,
  `id_profil` int(11) NOT NULL,
  `target_kalori` int(11) DEFAULT NULL,
  `target_protein_g` decimal(6,1) DEFAULT NULL,
  `target_karbo_g` decimal(6,1) DEFAULT NULL,
  `target_lemak_g` decimal(6,1) DEFAULT NULL,
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id_kebutuhan`),
  UNIQUE KEY `id_profil` (`id_profil`),
  CONSTRAINT `fk_nutrisi_profil` FOREIGN KEY (`id_profil`) REFERENCES `profil` (`id_profil`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `preferensi` (
  `id_preferensi` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `jenis_diet` varchar(255) DEFAULT NULL,
  `masakan_favorit` text DEFAULT NULL,
  `alergi` text DEFAULT NULL,
  `bahan_tidak_disukai` text DEFAULT NULL,
  PRIMARY KEY (`id_preferensi`),
  UNIQUE KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `fk_preferensi_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `bahan_makanan` (
  `id_bahan` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `nama_bahan` varchar(100) NOT NULL,
  `kategori` varchar(30) DEFAULT NULL,
  `jumlah` decimal(8,2) DEFAULT NULL,
  `satuan` varchar(20) DEFAULT NULL,
  `tgl_kadaluarsa` date DEFAULT NULL,
  `ditambahkan_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_bahan`),
  KEY `fk_bahan_pengguna` (`id_pengguna`),
  CONSTRAINT `fk_bahan_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `menu_makanan` (
  `id_menu` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) DEFAULT NULL,
  `nama_menu` varchar(150) NOT NULL,
  `kalori` int(11) DEFAULT NULL,
  `protein_g` decimal(6,1) DEFAULT NULL,
  `karbo_g` decimal(6,1) DEFAULT NULL,
  `lemak_g` decimal(6,1) DEFAULT NULL,
  `kategori` varchar(50) DEFAULT NULL,
  `tersimpan` tinyint(1) NOT NULL DEFAULT 0,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_menu`),
  KEY `fk_menu_pengguna` (`id_pengguna`),
  CONSTRAINT `fk_menu_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `log_kalender` (
  `id_log` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `id_menu` int(11) NOT NULL,
  `tanggal` date NOT NULL,
  `waktu_makan` varchar(20) DEFAULT NULL,
  `porsi` decimal(5,2) NOT NULL DEFAULT 1.00,
  `berat_badan_kg` decimal(5,1) DEFAULT NULL,
  `dicatat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_log`),
  KEY `fk_log_pengguna` (`id_pengguna`),
  KEY `fk_log_menu` (`id_menu`),
  KEY `idx_log_pengguna_tanggal` (`id_pengguna`,`tanggal`),
  CONSTRAINT `fk_log_menu` FOREIGN KEY (`id_menu`) REFERENCES `menu_makanan` (`id_menu`) ON UPDATE CASCADE,
  CONSTRAINT `fk_log_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `log_asupan_air` (
  `id_air` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `tanggal` date NOT NULL,
  `target_ml` int(11) DEFAULT 2000,
  `jumlah_ml` int(11) NOT NULL DEFAULT 0,
  `waktu_catat` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_air`),
  KEY `fk_air_pengguna` (`id_pengguna`),
  KEY `idx_air_pengguna_tanggal` (`id_pengguna`,`tanggal`),
  CONSTRAINT `fk_air_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `log_berat_badan` (
  `id_berat` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `tanggal` date NOT NULL,
  `berat_kg` decimal(5,1) NOT NULL,
  `dicatat_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id_berat`),
  UNIQUE KEY `uq_berat_pengguna_tanggal` (`id_pengguna`,`tanggal`),
  CONSTRAINT `fk_berat_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `feedback` (
  `id_feedback` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `kategori` varchar(30) DEFAULT NULL,
  `pesan` text NOT NULL,
  `rating` tinyint(4) DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_feedback`),
  KEY `fk_feedback_pengguna` (`id_pengguna`),
  CONSTRAINT `fk_feedback_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `kode_otp` (
  `id_kode` int(11) NOT NULL AUTO_INCREMENT,
  `id_pengguna` int(11) NOT NULL,
  `tujuan` varchar(30) NOT NULL DEFAULT 'verifikasi_email',
  `kode_hash` char(64) NOT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `kedaluwarsa_pada` timestamp NULL DEFAULT NULL,
  `percobaan_gagal` tinyint(4) NOT NULL DEFAULT 0,
  `dipakai_pada` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_kode`),
  KEY `idx_kode_otp_pengguna` (`id_pengguna`, `tujuan`, `dibuat_pada`),
  CONSTRAINT `fk_kode_otp_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `login_gagal` (
  `email` varchar(150) NOT NULL,
  `jumlah_gagal` int(11) NOT NULL DEFAULT 0,
  `gagal_pertama_pada` timestamp NULL DEFAULT NULL,
  `terkunci_sampai` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Perangkat yang sudah lolos kode OTP login (hanya SHA-256 tokennya yang disimpan)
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
  `dihapus_pada` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id_notifikasi`),
  UNIQUE KEY `uq_notifikasi_pengguna_kunci` (`id_pengguna`, `kunci_unik`),
  KEY `idx_notifikasi_pengguna_waktu` (`id_pengguna`, `dibuat_pada`),
  CONSTRAINT `fk_notifikasi_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================
-- Akun demo untuk pengujian tim (password: password123), sudah terverifikasi (tanpa OTP)
-- =============================================================
INSERT IGNORE INTO pengguna (nama, email, password_hash, email_terverifikasi_pada) VALUES
  ('Haiqal Demo', 'demo@example.com', '$2b$10$dZe9IbGfCsdpJRkb8i4JZuk63qOmnLKg36t/demDcCajVHaGJ4yUa', CURRENT_TIMESTAMP);

SELECT 'Setup database maseh_db selesai.' AS status;

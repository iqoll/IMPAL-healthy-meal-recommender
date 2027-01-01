-- =============================================================
-- Migrasi 004 (OTP verifikasi email & batas login gagal)
-- Untuk database maseh_db yang SUDAH ADA. Aman dijalankan berulang kali.
-- Database baru yang dibuat dari setup.sql sudah berisi perubahan ini.
--
-- Jalankan dari folder server:
--   /opt/lampp/bin/mysql -h127.0.0.1 -uroot maseh_db < database/migrasi/004-otp.sql
-- (Butuh MariaDB, seperti di XAMPP, karena memakai ADD COLUMN IF NOT EXISTS)
-- =============================================================

-- Waktu email pengguna terverifikasi lewat kode OTP. NULL = belum, dan akun belum bisa login.
-- Kolom sengaja dibuat dulu dengan default waktu sekarang, supaya SEMUA akun yang sudah ada
-- (termasuk demo@example.com) langsung dianggap terverifikasi dan tidak terkunci.
-- Setelah itu default diganti NULL: akun yang mendaftar sesudah migrasi wajib verifikasi.
-- Saat dijalankan ulang, ADD COLUMN dilewati sehingga akun yang belum verifikasi tetap NULL.
ALTER TABLE pengguna
  ADD COLUMN IF NOT EXISTS email_terverifikasi_pada TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP AFTER password_hash;
ALTER TABLE pengguna
  MODIFY COLUMN email_terverifikasi_pada TIMESTAMP NULL DEFAULT NULL;

-- Kode OTP yang dikirim lewat email. Yang berlaku hanya kode terbaru per pengguna & tujuan.
-- Kode disimpan sebagai HMAC-SHA256 (bukan kode aslinya).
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

-- Hitungan login gagal per email (juga email yang tidak terdaftar, supaya jawabannya sama).
-- Baris dihapus saat login berhasil.
CREATE TABLE IF NOT EXISTS `login_gagal` (
  `email` varchar(150) NOT NULL,
  `jumlah_gagal` int(11) NOT NULL DEFAULT 0,
  `gagal_pertama_pada` timestamp NULL DEFAULT NULL,
  `terkunci_sampai` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

// services/otp.ts
// Kode OTP 6 digit yang dikirim lewat email, untuk verifikasi email setelah registrasi, reset password
// (Forgot Password), dan login dari perangkat baru. Kode tiap tujuan dihitung terpisah.
// Aturan:
//   - kode berlaku 10 menit, dan hanya kode TERBARU yang berlaku
//   - kode salah maksimal 5 kali, setelah itu harus minta kode baru
//   - kirim ulang paling cepat 60 detik sejak kode terakhir, maksimal 5 kode per jam
//   - database hanya menyimpan HMAC-SHA256 kode, bukan kodenya
// Semua perhitungan waktu memakai NOW() dari database, supaya tidak bergantung pada jam server Node.

import crypto from 'crypto';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { jwtSecret } from '../middleware/auth';
import { kirimEmail } from './email';

export const OTP = {
  PANJANG: 6,
  BERLAKU_MENIT: 10,
  JEDA_KIRIM_DETIK: 60,
  MAKS_KIRIM_PER_JAM: 5,
  MAKS_SALAH: 5,
} as const;

export type TujuanOtp = 'verifikasi_email' | 'reset_password' | 'login';

// Isi email dan nama kode per tujuan
const TEKS_TUJUAN: Record<TujuanOtp, { namaKode: string; subjek: string; kalimat: string; abaikan: string }> = {
  verifikasi_email: {
    namaKode: 'kode verifikasi',
    subjek: 'Kode verifikasi MASEH',
    kalimat: 'Kode verifikasi email MASEH kamu',
    abaikan: 'Abaikan email ini jika kamu tidak mendaftar di MASEH.',
  },
  reset_password: {
    namaKode: 'kode reset password',
    subjek: 'Kode reset password MASEH',
    kalimat: 'Kode untuk mengatur ulang password MASEH kamu',
    abaikan: 'Abaikan email ini jika kamu tidak meminta reset password. Password kamu tidak akan berubah.',
  },
  login: {
    namaKode: 'kode login',
    subjek: 'Kode login MASEH',
    kalimat: 'Kode untuk login ke MASEH dari perangkat baru',
    abaikan:
      'Kalau kamu tidak sedang login, jangan berikan kode ini dan segera ganti password lewat Forgot Password, karena orang lain mungkin sudah mengetahui password kamu.',
  },
};

export interface PenerimaOtp {
  id: number;
  nama: string;
  email: string;
}

/** Sisa waktu (detik) kode terbaru dan jeda sebelum boleh minta kode baru */
export interface InfoKode {
  berlakuDetik: number;
  kirimUlangDetik: number;
}

export interface GagalOtp {
  ok: false;
  status: number;
  message: string;
  tungguDetik?: number;
  sisaPercobaan?: number;
}

const FORMAT_KODE = new RegExp(`^\\d{${OTP.PANJANG}}$`);

const hashKode = (idPengguna: number, tujuan: TujuanOtp, kode: string) =>
  crypto.createHmac('sha256', jwtSecret()).update(`${tujuan}:${idPengguna}:${kode}`).digest('hex');

const buatKode = () => crypto.randomInt(0, 10 ** OTP.PANJANG).toString().padStart(OTP.PANJANG, '0');

const menit = (detik: number) => Math.max(1, Math.ceil(detik / 60));

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function isiEmail(penerima: PenerimaOtp, tujuan: TujuanOtp, kode: string) {
  const t = TEKS_TUJUAN[tujuan];
  const teks =
    `Halo ${penerima.nama},\n\n` +
    `${t.kalimat}: ${kode}\n` +
    `Kode berlaku ${OTP.BERLAKU_MENIT} menit. Jangan berikan kode ini kepada siapa pun.\n\n` +
    t.abaikan;
  const html =
    `<p>Halo ${escapeHtml(penerima.nama)},</p>` +
    `<p>${t.kalimat}:</p>` +
    `<p style="font-size:28px;font-weight:bold;letter-spacing:6px">${kode}</p>` +
    `<p>Kode berlaku ${OTP.BERLAKU_MENIT} menit. Jangan berikan kode ini kepada siapa pun.</p>` +
    `<p style="color:#777">${t.abaikan}</p>`;
  return { ke: penerima.email, subjek: `${t.subjek}: ${kode}`, teks, html };
}

/** Keadaan kode terbaru; null jika belum pernah ada kode */
export async function infoKodeTerbaru(
  idPengguna: number,
  tujuan: TujuanOtp
): Promise<(InfoKode & { aktif: boolean }) | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT GREATEST(0, TIMESTAMPDIFF(SECOND, NOW(), kedaluwarsa_pada)) AS berlaku,
            TIMESTAMPDIFF(SECOND, dibuat_pada, NOW()) AS sejak,
            percobaan_gagal, dipakai_pada IS NOT NULL AS dipakai
       FROM kode_otp WHERE id_pengguna = ? AND tujuan = ?
      ORDER BY id_kode DESC LIMIT 1`,
    [idPengguna, tujuan]
  );
  if (rows.length === 0) return null;
  const r = rows[0];
  const berlakuDetik = Number(r.berlaku) || 0;
  return {
    berlakuDetik,
    kirimUlangDetik: Math.max(0, OTP.JEDA_KIRIM_DETIK - Number(r.sejak)),
    aktif: berlakuDetik > 0 && !Number(r.dipakai) && Number(r.percobaan_gagal) < OTP.MAKS_SALAH,
  };
}

/**
 * Membuat kode baru dan mengirimkannya ke email.
 * hanyaJikaPerlu: tidak membuat kode baru bila kode terbaru masih bisa dipakai (dipakai saat login).
 */
export async function kirimKode(
  penerima: PenerimaOtp,
  tujuan: TujuanOtp,
  { hanyaJikaPerlu = false } = {}
): Promise<({ ok: true; terkirim: boolean } & InfoKode) | GagalOtp> {
  if (hanyaJikaPerlu) {
    const info = await infoKodeTerbaru(penerima.id, tujuan);
    if (info?.aktif) return { ok: true, terkirim: false, berlakuDetik: info.berlakuDetik, kirimUlangDetik: info.kirimUlangDetik };
  }

  const [[batas]] = await pool.query<RowDataPacket[]>(
    `SELECT TIMESTAMPDIFF(SECOND, MAX(dibuat_pada), NOW()) AS sejak,
            COALESCE(SUM(dibuat_pada > NOW() - INTERVAL 1 HOUR), 0) AS sejam,
            TIMESTAMPDIFF(SECOND, NOW(),
              MIN(IF(dibuat_pada > NOW() - INTERVAL 1 HOUR, dibuat_pada, NULL)) + INTERVAL 1 HOUR) AS tunggu_jam
       FROM kode_otp WHERE id_pengguna = ? AND tujuan = ?`,
    [penerima.id, tujuan]
  );
  if (batas.sejak !== null && Number(batas.sejak) < OTP.JEDA_KIRIM_DETIK) {
    const tunggu = OTP.JEDA_KIRIM_DETIK - Number(batas.sejak);
    return { ok: false, status: 429, message: `Tunggu ${tunggu} detik sebelum meminta kode baru.`, tungguDetik: tunggu };
  }
  if (Number(batas.sejam) >= OTP.MAKS_KIRIM_PER_JAM) {
    const tunggu = Math.max(1, Number(batas.tunggu_jam) || 0);
    return {
      ok: false,
      status: 429,
      message: `Sudah ${OTP.MAKS_KIRIM_PER_JAM} kode dikirim dalam 1 jam terakhir. Coba lagi dalam ${menit(tunggu)} menit.`,
      tungguDetik: tunggu,
    };
  }

  const kode = buatKode();
  const [hasil] = await pool.query<ResultSetHeader>(
    `INSERT INTO kode_otp (id_pengguna, tujuan, kode_hash, kedaluwarsa_pada)
     VALUES (?, ?, ?, NOW() + INTERVAL ? MINUTE)`,
    [penerima.id, tujuan, hashKode(penerima.id, tujuan, kode), OTP.BERLAKU_MENIT]
  );

  try {
    await kirimEmail(isiEmail(penerima, tujuan, kode));
  } catch (error: any) {
    // Kode yang tidak sampai ke pengguna dihapus, supaya bisa langsung minta lagi
    await pool.query('DELETE FROM kode_otp WHERE id_kode = ?', [hasil.insertId]);
    console.error('[otp] gagal mengirim email:', error?.message);
    return {
      ok: false,
      status: 502,
      message: `Email ${TEKS_TUJUAN[tujuan].namaKode} gagal dikirim. Coba lagi beberapa saat lagi.`,
    };
  }

  return { ok: true, terkirim: true, berlakuDetik: OTP.BERLAKU_MENIT * 60, kirimUlangDetik: OTP.JEDA_KIRIM_DETIK };
}

/** Memeriksa kode. Jika benar, kode ditandai sudah dipakai (tidak bisa dipakai lagi). */
export async function cekKode(idPengguna: number, tujuan: TujuanOtp, kode: unknown): Promise<{ ok: true } | GagalOtp> {
  const teks = typeof kode === 'string' ? kode.trim() : '';
  if (!FORMAT_KODE.test(teks)) {
    return { ok: false, status: 400, message: `Kode harus ${OTP.PANJANG} digit angka.` };
  }

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id_kode, kode_hash, percobaan_gagal, dipakai_pada IS NOT NULL AS dipakai,
            kedaluwarsa_pada > NOW() AS berlaku
       FROM kode_otp WHERE id_pengguna = ? AND tujuan = ?
      ORDER BY id_kode DESC LIMIT 1`,
    [idPengguna, tujuan]
  );
  const baris = rows[0];
  const habisSalah: GagalOtp = {
    ok: false,
    status: 429,
    message: `Kode salah ${OTP.MAKS_SALAH} kali. Minta kode baru.`,
    sisaPercobaan: 0,
  };
  if (!baris || Number(baris.dipakai)) {
    return { ok: false, status: 400, message: 'Kode tidak berlaku lagi. Minta kode baru.' };
  }
  if (Number(baris.percobaan_gagal) >= OTP.MAKS_SALAH) return habisSalah;
  if (!Number(baris.berlaku)) {
    return { ok: false, status: 410, message: 'Kode sudah kedaluwarsa. Minta kode baru.' };
  }

  // Jatah percobaan diambil dulu, supaya tebakan yang dikirim bersamaan tetap terhitung semua
  const [ambil] = await pool.query<ResultSetHeader>(
    `UPDATE kode_otp SET percobaan_gagal = percobaan_gagal + 1
      WHERE id_kode = ? AND percobaan_gagal < ? AND dipakai_pada IS NULL`,
    [baris.id_kode, OTP.MAKS_SALAH]
  );
  if (ambil.affectedRows === 0) return habisSalah;

  const cocok = crypto.timingSafeEqual(
    Buffer.from(hashKode(idPengguna, tujuan, teks), 'hex'),
    Buffer.from(String(baris.kode_hash), 'hex')
  );
  if (cocok) {
    const [pakai] = await pool.query<ResultSetHeader>(
      `UPDATE kode_otp SET dipakai_pada = NOW(), percobaan_gagal = percobaan_gagal - 1
        WHERE id_kode = ? AND dipakai_pada IS NULL`,
      [baris.id_kode]
    );
    if (pakai.affectedRows === 1) return { ok: true };
    return { ok: false, status: 400, message: 'Kode tidak berlaku lagi. Minta kode baru.' };
  }

  const [[sekarang]] = await pool.query<RowDataPacket[]>(
    'SELECT percobaan_gagal FROM kode_otp WHERE id_kode = ?',
    [baris.id_kode]
  );
  const sisa = Math.max(0, OTP.MAKS_SALAH - Number(sekarang.percobaan_gagal));
  if (sisa === 0) return habisSalah;
  return { ok: false, status: 400, message: `Kode salah. Sisa ${sisa} percobaan.`, sisaPercobaan: sisa };
}

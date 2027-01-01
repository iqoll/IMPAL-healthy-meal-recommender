// server/routes/auth.ts
// Route autentikasi:
//   POST /api/auth/register    daftar akun, lalu kode OTP dikirim ke email
//   POST /api/auth/otp/verify  cek kode OTP; jika benar email terverifikasi dan langsung login
//   POST /api/auth/otp/resend  kirim ulang kode OTP
//   POST /api/auth/login       login; akun yang belum verifikasi diarahkan ke halaman kode OTP
// Validasi RegEx diterapkan di sisi server sebagai lapisan keamanan kedua

import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { jwtSecret } from '../middleware/auth';
import { pesanPassword } from '../utils/password';
import { cekKode, GagalOtp, infoKodeTerbaru, InfoKode, kirimKode, PenerimaOtp } from '../services/otp';
import { BATAS_LOGIN, catatGagal, hapusGagal, pesanTerkunci, sisaKunci } from '../services/batasLogin';

const router = Router();

// ============================================================
// Pola RegEx (sama dengan yang ada di client/utils/validation.ts)
// Diduplikasi di server agar validasi tetap berjalan meskipun
// request dikirim langsung ke API tanpa melalui frontend.
// Aturan password ada di utils/password.ts.
// ============================================================
const NAMA_REGEX = /^[a-zA-Z\s]{3,50}$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const teks = (v: unknown) => (typeof v === 'string' ? v : '');
const rapikanEmail = (v: unknown) => teks(v).trim().toLowerCase();

interface BarisPengguna extends RowDataPacket {
  id_pengguna: number;
  nama: string;
  email: string;
  password_hash: string;
  terverifikasi: number;
}

async function cariPengguna(email: string): Promise<BarisPengguna | null> {
  const [rows] = await pool.query<BarisPengguna[]>(
    `SELECT id_pengguna, nama, email, password_hash, email_terverifikasi_pada IS NOT NULL AS terverifikasi
       FROM pengguna WHERE email = ?`,
    [email]
  );
  return rows[0] ?? null;
}

// Jawaban gagal dari services/otp.ts -> HTTP: { status: 'error', message, tungguDetik?, sisaPercobaan? }
function jawabGagal(res: Response, gagal: GagalOtp) {
  const { status: kodeHttp, ok: _ok, ...isi } = gagal;
  return res.status(kodeHttp).json({ status: 'error', ...isi });
}

const penerima = (p: BarisPengguna): PenerimaOtp => ({ id: p.id_pengguna, nama: p.nama, email: p.email });

// Token login (berlaku 7 hari) + data pengguna untuk disimpan di aplikasi
function sesiLogin(p: BarisPengguna) {
  const token = jwt.sign({ id: p.id_pengguna, email: p.email }, jwtSecret(), { expiresIn: '7d' });
  return { token, user: { id: p.id_pengguna, nama: p.nama, email: p.email } };
}

// Kirim kode baru bila boleh. Jika sedang jeda kirim ulang, kode sebelumnya tetap dipakai.
async function kirimAtauPakaiKodeLama(
  p: BarisPengguna,
  hanyaJikaPerlu: boolean
): Promise<InfoKode & { emailTerkirim: boolean; pesanEmail?: string }> {
  const hasil = await kirimKode(penerima(p), 'verifikasi_email', { hanyaJikaPerlu });
  if (hasil.ok) return { berlakuDetik: hasil.berlakuDetik, kirimUlangDetik: hasil.kirimUlangDetik, emailTerkirim: hasil.terkirim };
  const lama = await infoKodeTerbaru(p.id_pengguna, 'verifikasi_email');
  return {
    berlakuDetik: lama?.aktif ? lama.berlakuDetik : 0,
    kirimUlangDetik: hasil.tungguDetik ?? lama?.kirimUlangDetik ?? 0,
    emailTerkirim: false,
    pesanEmail: hasil.message,
  };
}

// ============================================================
// POST /api/auth/register
// Body: { nama, email, password }
// Response 201: { status, message, email, perluVerifikasi, berlakuDetik, kirimUlangDetik, emailTerkirim }
// ============================================================
router.post('/register', async (req: Request, res: Response) => {
  const { nama, email, password } = (req.body ?? {}) as Record<string, unknown>;

  // 1. Validasi keberadaan field
  if (!teks(nama) || !teks(email) || !teks(password)) {
    return res.status(400).json({
      status: 'error',
      message: 'nama, email, dan password wajib diisi.',
    });
  }

  // 2. Validasi nama dengan RegEx
  const trimmedNama = teks(nama).trim();
  if (!NAMA_REGEX.test(trimmedNama)) {
    return res.status(400).json({
      status: 'error',
      message: 'Nama hanya boleh huruf dan spasi, panjang 3–50 karakter.',
    });
  }

  // 3. Validasi email dengan RegEx
  const trimmedEmail = rapikanEmail(email);
  if (!EMAIL_REGEX.test(trimmedEmail)) {
    return res.status(400).json({
      status: 'error',
      message: 'Format email tidak valid.',
    });
  }

  // 4. Validasi password: pesan menyebut syarat yang belum terpenuhi
  const salahPassword = pesanPassword(teks(password));
  if (salahPassword) {
    return res.status(400).json({ status: 'error', message: salahPassword });
  }

  try {
    const ada = await cariPengguna(trimmedEmail);
    if (ada?.terverifikasi) {
      return res.status(409).json({
        status: 'error',
        message: 'Email sudah terdaftar.',
      });
    }

    // Hash password sebelum disimpan (bcrypt 10 rounds)
    const passwordHash = await bcrypt.hash(teks(password), 10);

    if (ada) {
      // Email pernah didaftarkan tetapi belum diverifikasi: data diganti dengan isian baru.
      // Akun baru aktif setelah pemilik email memasukkan kode OTP.
      await pool.query('UPDATE pengguna SET nama = ?, password_hash = ? WHERE id_pengguna = ?', [
        trimmedNama,
        passwordHash,
        ada.id_pengguna,
      ]);
    } else {
      await pool.query<ResultSetHeader>(
        'INSERT INTO pengguna (nama, email, password_hash) VALUES (?, ?, ?)',
        [trimmedNama, trimmedEmail, passwordHash]
      );
    }

    const pengguna = (await cariPengguna(trimmedEmail))!;
    const kode = await kirimAtauPakaiKodeLama(pengguna, false);

    return res.status(201).json({
      status: 'success',
      message: kode.emailTerkirim
        ? 'Akun dibuat. Masukkan kode verifikasi yang dikirim ke email kamu.'
        : kode.berlakuDetik > 0
          ? 'Akun dibuat. Masukkan kode verifikasi yang sudah dikirim sebelumnya ke email kamu.'
          : `Akun dibuat, tetapi kode verifikasi belum terkirim. ${kode.pesanEmail ?? ''}`.trim(),
      email: trimmedEmail,
      perluVerifikasi: true,
      ...kode,
    });
  } catch (error: any) {
    console.error('[register] DB error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan server.',
    });
  }
});

// ============================================================
// POST /api/auth/otp/verify
// Body: { email, kode }
// Response 200: { status, message, token, user }   (langsung login)
// ============================================================
router.post('/otp/verify', async (req: Request, res: Response) => {
  const { email, kode } = (req.body ?? {}) as Record<string, unknown>;
  try {
    const pengguna = await cariPengguna(rapikanEmail(email));
    if (!pengguna) {
      return res.status(400).json({ status: 'error', message: 'Kode tidak berlaku lagi. Minta kode baru.' });
    }
    if (pengguna.terverifikasi) {
      return res.status(409).json({ status: 'error', message: 'Email sudah terverifikasi. Silakan login.' });
    }

    const hasil = await cekKode(pengguna.id_pengguna, 'verifikasi_email', kode);
    if (!hasil.ok) return jawabGagal(res, hasil);

    await pool.query(
      'UPDATE pengguna SET email_terverifikasi_pada = NOW() WHERE id_pengguna = ? AND email_terverifikasi_pada IS NULL',
      [pengguna.id_pengguna]
    );
    return res.status(200).json({ status: 'success', message: 'Email terverifikasi.', ...sesiLogin(pengguna) });
  } catch (error: any) {
    console.error('[otp/verify] DB error:', error.message);
    return res.status(500).json({ status: 'error', message: 'Terjadi kesalahan server.' });
  }
});

// ============================================================
// POST /api/auth/otp/resend
// Body: { email }
// Response 200: { status, message, berlakuDetik, kirimUlangDetik }
// Response 429: { status, message, tungguDetik }   (jeda 60 detik / maksimal 5 kode per jam)
// ============================================================
router.post('/otp/resend', async (req: Request, res: Response) => {
  const { email } = (req.body ?? {}) as Record<string, unknown>;
  try {
    const pengguna = await cariPengguna(rapikanEmail(email));
    if (!pengguna) {
      return res.status(404).json({ status: 'error', message: 'Email belum terdaftar.' });
    }
    if (pengguna.terverifikasi) {
      return res.status(409).json({ status: 'error', message: 'Email sudah terverifikasi. Silakan login.' });
    }

    const hasil = await kirimKode(penerima(pengguna), 'verifikasi_email');
    if (!hasil.ok) return jawabGagal(res, hasil);
    return res.status(200).json({
      status: 'success',
      message: 'Kode baru sudah dikirim ke email kamu.',
      berlakuDetik: hasil.berlakuDetik,
      kirimUlangDetik: hasil.kirimUlangDetik,
    });
  } catch (error: any) {
    console.error('[otp/resend] DB error:', error.message);
    return res.status(500).json({ status: 'error', message: 'Terjadi kesalahan server.' });
  }
});

// ============================================================
// POST /api/auth/login
// Body: { email, password }
// Response 200: { status, token, user: { id, nama, email } }
// Response 401: password salah | 429: terlalu banyak gagal (code LOGIN_DIKUNCI)
// Response 403: email belum diverifikasi (code EMAIL_BELUM_VERIFIKASI, + berlakuDetik, kirimUlangDetik)
// ============================================================
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = (req.body ?? {}) as Record<string, unknown>;

  if (!teks(email) || !teks(password)) {
    return res.status(400).json({
      status: 'error',
      message: 'Email dan password wajib diisi.',
    });
  }
  const emailRapi = rapikanEmail(email);

  try {
    // Saat terkunci, password tidak diperiksa sama sekali
    const kunci = await sisaKunci(emailRapi);
    if (kunci > 0) {
      return res.status(429).json({ status: 'error', code: 'LOGIN_DIKUNCI', message: pesanTerkunci(kunci), tungguDetik: kunci });
    }

    // Ambil pengguna berdasarkan email, lalu bandingkan password dengan hash di database
    const pengguna = await cariPengguna(emailRapi);
    const passwordValid = pengguna ? await bcrypt.compare(teks(password), pengguna.password_hash) : false;

    if (!pengguna || !passwordValid) {
      const gagal = await catatGagal(emailRapi);
      if (gagal.tungguDetik > 0) {
        return res.status(429).json({
          status: 'error',
          code: 'LOGIN_DIKUNCI',
          message: `Email atau password salah ${BATAS_LOGIN.MAKS_GAGAL} kali. Login dikunci selama ${BATAS_LOGIN.KUNCI_MENIT} menit.`,
          tungguDetik: gagal.tungguDetik,
        });
      }
      const peringatan =
        gagal.sisaPercobaan <= 2
          ? ` Sisa ${gagal.sisaPercobaan} percobaan sebelum login dikunci ${BATAS_LOGIN.KUNCI_MENIT} menit.`
          : '';
      return res.status(401).json({
        status: 'error',
        message: `Email atau password salah.${peringatan}`,
        sisaPercobaan: gagal.sisaPercobaan,
      });
    }

    await hapusGagal(emailRapi);

    if (!pengguna.terverifikasi) {
      // Kode baru hanya dikirim jika kode sebelumnya sudah tidak bisa dipakai
      const kode = await kirimAtauPakaiKodeLama(pengguna, true);
      return res.status(403).json({
        status: 'error',
        code: 'EMAIL_BELUM_VERIFIKASI',
        message: 'Email belum diverifikasi. Masukkan kode yang dikirim ke email kamu.',
        email: pengguna.email,
        ...kode,
      });
    }

    return res.status(200).json({ status: 'success', ...sesiLogin(pengguna) });
  } catch (error: any) {
    console.error('[login] DB error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan server.',
    });
  }
});

export default router;

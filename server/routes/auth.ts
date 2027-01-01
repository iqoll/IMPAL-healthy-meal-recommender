// server/routes/auth.ts
// Route autentikasi:
//   POST /api/auth/register    daftar akun, lalu kode OTP dikirim ke email
//   POST /api/auth/otp/verify  cek kode OTP; jika benar email terverifikasi dan langsung login
//   POST /api/auth/otp/resend  kirim ulang kode OTP
//   POST /api/auth/login       login; akun yang belum verifikasi diarahkan ke halaman kode OTP,
//                              dan login dari perangkat baru harus memasukkan kode OTP login
//   POST /api/auth/login/verify  cek kode OTP login dari perangkat baru, lalu perangkat diingat 30 hari
//   POST /api/auth/login/resend  kirim ulang kode OTP login
//   POST /api/auth/password/forgot  lupa password: kode OTP reset password dikirim ke email
//   POST /api/auth/password/resend  kirim ulang kode reset password
//   POST /api/auth/password/reset   cek kode + simpan password baru, lalu langsung login
// Validasi RegEx diterapkan di sisi server sebagai lapisan keamanan kedua

import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { jwtSecret } from '../middleware/auth';
import { pesanPassword } from '../utils/password';
import { cekKode, GagalOtp, infoKodeTerbaru, InfoKode, kirimKode, OTP, PenerimaOtp, TujuanOtp } from '../services/otp';
import { bacaTantangan, buatTantangan, buatTokenPerangkat, hapusSemuaPerangkat, perangkatTepercaya } from '../services/perangkat';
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

async function cariPenggunaBy(kolom: 'email' | 'id_pengguna', nilai: string | number): Promise<BarisPengguna | null> {
  const [rows] = await pool.query<BarisPengguna[]>(
    `SELECT id_pengguna, nama, email, password_hash, email_terverifikasi_pada IS NOT NULL AS terverifikasi
       FROM pengguna WHERE ${kolom} = ?`,
    [nilai]
  );
  return rows[0] ?? null;
}
const cariPengguna = (email: string) => cariPenggunaBy('email', email);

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

// Setelah kode OTP benar: sesi login + token perangkat, supaya login berikutnya dari perangkat ini
// tidak meminta kode lagi (lihat services/perangkat.ts)
async function sesiPerangkatBaru(p: BarisPengguna) {
  return { ...sesiLogin(p), perangkat: await buatTokenPerangkat(p.id_pengguna) };
}

// Tanda tantangan tidak valid / lewat 15 menit: pengguna harus login ulang dengan password
const TANTANGAN_HABIS = {
  status: 'error',
  code: 'TANTANGAN_TIDAK_BERLAKU',
  message: 'Sesi login sudah habis. Silakan login ulang.',
};

// Kirim kode baru bila boleh. Jika sedang jeda kirim ulang, kode sebelumnya tetap dipakai.
async function kirimAtauPakaiKodeLama(
  p: BarisPengguna,
  tujuan: TujuanOtp,
  hanyaJikaPerlu: boolean
): Promise<InfoKode & { emailTerkirim: boolean; pesanEmail?: string }> {
  const hasil = await kirimKode(penerima(p), tujuan, { hanyaJikaPerlu });
  if (hasil.ok) return { berlakuDetik: hasil.berlakuDetik, kirimUlangDetik: hasil.kirimUlangDetik, emailTerkirim: hasil.terkirim };
  const lama = await infoKodeTerbaru(p.id_pengguna, tujuan);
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
    const kode = await kirimAtauPakaiKodeLama(pengguna, 'verifikasi_email', false);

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
// Response 200: { status, message, token, user, perangkat }   (langsung login)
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
    return res.status(200).json({ status: 'success', message: 'Email terverifikasi.', ...(await sesiPerangkatBaru(pengguna)) });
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
// Lupa password (Forgot Password) dengan kode OTP tujuan 'reset_password'.
// Email yang tidak terdaftar mendapat jawaban yang sama dengan email terdaftar (tanpa email
// dikirim), supaya halaman ini tidak bisa dipakai untuk mengecek email mana yang terdaftar.
// ============================================================
const PESAN_KODE_RESET = 'Kalau email ini terdaftar, kode reset password sudah dikirim ke email tersebut.';
const PESAN_KODE_RESET_BARU = 'Kalau email ini terdaftar, kode baru sudah dikirim ke email tersebut.';
const INFO_KODE_BARU: InfoKode = { berlakuDetik: OTP.BERLAKU_MENIT * 60, kirimUlangDetik: OTP.JEDA_KIRIM_DETIK };

// POST /api/auth/password/forgot
// Body: { email }
// Response 200: { status, message, email, berlakuDetik, kirimUlangDetik }
// Kode reset yang masih berlaku dipakai lagi (tidak dikirim ulang); kode baru lewat /password/resend.
router.post('/password/forgot', async (req: Request, res: Response) => {
  const email = rapikanEmail(((req.body ?? {}) as Record<string, unknown>).email);
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ status: 'error', message: 'Format email tidak valid.' });
  }
  try {
    const pengguna = await cariPengguna(email);
    let info = INFO_KODE_BARU;
    if (pengguna) {
      const hasil = await kirimKode(penerima(pengguna), 'reset_password', { hanyaJikaPerlu: true });
      if (hasil.ok) {
        info = { berlakuDetik: hasil.berlakuDetik, kirimUlangDetik: hasil.kirimUlangDetik };
      } else if (hasil.status === 502) {
        return jawabGagal(res, hasil); // email gagal dikirim
      } else {
        // Sedang jeda kirim ulang / sudah 5 kode dalam 1 jam: halaman kode menunjukkan kapan boleh minta lagi
        info = { berlakuDetik: 0, kirimUlangDetik: hasil.tungguDetik ?? OTP.JEDA_KIRIM_DETIK };
      }
    }
    return res.status(200).json({ status: 'success', message: PESAN_KODE_RESET, email, ...info });
  } catch (error: any) {
    console.error('[password/forgot] DB error:', error.message);
    return res.status(500).json({ status: 'error', message: 'Terjadi kesalahan server.' });
  }
});

// POST /api/auth/password/resend
// Body: { email }
// Response 200: { status, message, berlakuDetik, kirimUlangDetik }
// Response 429: { status, message, tungguDetik }   (jeda 60 detik / maksimal 5 kode per jam)
router.post('/password/resend', async (req: Request, res: Response) => {
  const email = rapikanEmail(((req.body ?? {}) as Record<string, unknown>).email);
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ status: 'error', message: 'Format email tidak valid.' });
  }
  try {
    const pengguna = await cariPengguna(email);
    if (!pengguna) {
      return res.status(200).json({ status: 'success', message: PESAN_KODE_RESET_BARU, ...INFO_KODE_BARU });
    }
    const hasil = await kirimKode(penerima(pengguna), 'reset_password');
    if (!hasil.ok) return jawabGagal(res, hasil);
    return res.status(200).json({
      status: 'success',
      message: PESAN_KODE_RESET_BARU,
      berlakuDetik: hasil.berlakuDetik,
      kirimUlangDetik: hasil.kirimUlangDetik,
    });
  } catch (error: any) {
    console.error('[password/resend] DB error:', error.message);
    return res.status(500).json({ status: 'error', message: 'Terjadi kesalahan server.' });
  }
});

// POST /api/auth/password/reset
// Body: { email, kode, password }   (password = password baru)
// Response 200: { status, message, token, user, perangkat }   (langsung login)
// Response 400 dengan field 'password': password baru tidak memenuhi aturan (jatah kode tidak terpakai)
router.post('/password/reset', async (req: Request, res: Response) => {
  const { email, kode, password } = (req.body ?? {}) as Record<string, unknown>;
  const emailRapi = rapikanEmail(email);

  // Password dicek lebih dulu, supaya password yang ditolak tidak menghabiskan jatah percobaan kode
  const salahPassword = teks(password) ? pesanPassword(teks(password)) : 'Password baru wajib diisi.';
  if (salahPassword) {
    return res.status(400).json({ status: 'error', field: 'password', message: salahPassword });
  }

  try {
    const pengguna = await cariPengguna(emailRapi);
    if (!pengguna) {
      return res.status(400).json({ status: 'error', message: 'Kode tidak berlaku lagi. Minta kode baru.' });
    }

    const hasil = await cekKode(pengguna.id_pengguna, 'reset_password', kode);
    if (!hasil.ok) return jawabGagal(res, hasil);

    // Kode dari email membuktikan pemilik email, jadi email yang belum diverifikasi ikut terverifikasi
    const passwordHash = await bcrypt.hash(teks(password), 10);
    await pool.query(
      `UPDATE pengguna SET password_hash = ?, email_terverifikasi_pada = COALESCE(email_terverifikasi_pada, NOW())
        WHERE id_pengguna = ?`,
      [passwordHash, pengguna.id_pengguna]
    );
    // Kunci login karena password salah berkali-kali ikut dibuka
    await hapusGagal(emailRapi);
    // Perangkat lain yang tadinya tepercaya harus memasukkan kode OTP lagi; perangkat ini jadi tepercaya
    await hapusSemuaPerangkat(pengguna.id_pengguna);

    return res
      .status(200)
      .json({ status: 'success', message: 'Password berhasil diubah.', ...(await sesiPerangkatBaru(pengguna)) });
  } catch (error: any) {
    console.error('[password/reset] DB error:', error.message);
    return res.status(500).json({ status: 'error', message: 'Terjadi kesalahan server.' });
  }
});

// ============================================================
// POST /api/auth/login
// Body: { email, password, perangkat? }   (perangkat = token perangkat tepercaya yang tersimpan di aplikasi)
// Response 200: { status, token, user: { id, nama, email } }
// Response 401: password salah | 429: terlalu banyak gagal (code LOGIN_DIKUNCI)
// Response 403: email belum diverifikasi (code EMAIL_BELUM_VERIFIKASI, + berlakuDetik, kirimUlangDetik)
// Response 403: perangkat baru, kode OTP login dikirim ke email
//               (code PERLU_KODE_LOGIN, + email, tantangan, berlakuDetik, kirimUlangDetik)
// ============================================================
router.post('/login', async (req: Request, res: Response) => {
  const { email, password, perangkat } = (req.body ?? {}) as Record<string, unknown>;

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
      const kode = await kirimAtauPakaiKodeLama(pengguna, 'verifikasi_email', true);
      return res.status(403).json({
        status: 'error',
        code: 'EMAIL_BELUM_VERIFIKASI',
        message: 'Email belum diverifikasi. Masukkan kode yang dikirim ke email kamu.',
        email: pengguna.email,
        ...kode,
      });
    }

    if (!(await perangkatTepercaya(pengguna.id_pengguna, perangkat))) {
      // Perangkat baru: password benar, tetapi kode OTP login dari email juga harus dimasukkan.
      // Kode baru hanya dikirim jika kode login sebelumnya sudah tidak bisa dipakai.
      const kode = await kirimAtauPakaiKodeLama(pengguna, 'login', true);
      return res.status(403).json({
        status: 'error',
        code: 'PERLU_KODE_LOGIN',
        message:
          kode.emailTerkirim || kode.berlakuDetik > 0
            ? 'Login dari perangkat baru. Masukkan kode yang dikirim ke email kamu.'
            : `Login dari perangkat baru, tetapi kode belum terkirim. ${kode.pesanEmail ?? ''}`.trim(),
        email: pengguna.email,
        tantangan: buatTantangan(pengguna.id_pengguna),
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

// ============================================================
// POST /api/auth/login/verify
// Body: { tantangan, kode }   (tantangan dari jawaban 403 PERLU_KODE_LOGIN)
// Response 200: { status, message, token, user, perangkat }
// Response 401: tantangan tidak berlaku lagi (code TANTANGAN_TIDAK_BERLAKU) -> login ulang
// ============================================================
router.post('/login/verify', async (req: Request, res: Response) => {
  const { tantangan, kode } = (req.body ?? {}) as Record<string, unknown>;
  try {
    const id = bacaTantangan(tantangan);
    const pengguna = id ? await cariPenggunaBy('id_pengguna', id) : null;
    if (!pengguna) return res.status(401).json(TANTANGAN_HABIS);

    const hasil = await cekKode(pengguna.id_pengguna, 'login', kode);
    if (!hasil.ok) return jawabGagal(res, hasil);

    return res.status(200).json({ status: 'success', message: 'Login berhasil.', ...(await sesiPerangkatBaru(pengguna)) });
  } catch (error: any) {
    console.error('[login/verify] DB error:', error.message);
    return res.status(500).json({ status: 'error', message: 'Terjadi kesalahan server.' });
  }
});

// ============================================================
// POST /api/auth/login/resend
// Body: { tantangan }
// Response 200: { status, message, berlakuDetik, kirimUlangDetik }
// Response 429: { status, message, tungguDetik }   (jeda 60 detik / maksimal 5 kode per jam)
// ============================================================
router.post('/login/resend', async (req: Request, res: Response) => {
  const { tantangan } = (req.body ?? {}) as Record<string, unknown>;
  try {
    const id = bacaTantangan(tantangan);
    const pengguna = id ? await cariPenggunaBy('id_pengguna', id) : null;
    if (!pengguna) return res.status(401).json(TANTANGAN_HABIS);

    const hasil = await kirimKode(penerima(pengguna), 'login');
    if (!hasil.ok) return jawabGagal(res, hasil);
    return res.status(200).json({
      status: 'success',
      message: 'Kode baru sudah dikirim ke email kamu.',
      berlakuDetik: hasil.berlakuDetik,
      kirimUlangDetik: hasil.kirimUlangDetik,
    });
  } catch (error: any) {
    console.error('[login/resend] DB error:', error.message);
    return res.status(500).json({ status: 'error', message: 'Terjadi kesalahan server.' });
  }
});

export default router;

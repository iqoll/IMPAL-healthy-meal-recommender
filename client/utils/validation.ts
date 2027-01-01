// client/utils/validation.ts
// Modul utilitas validasi input menggunakan Regular Expression (RegEx)
// Digunakan di sisi client (React Native) untuk memvalidasi form registrasi.
// Pola RegEx yang sama juga diterapkan di server sebagai lapisan keamanan kedua.

// ============================================================
// Pola RegEx (Regular Expression)
// ============================================================

/**
 * NAMA: Hanya huruf (a-z, A-Z) dan spasi, panjang 3–50 karakter.
 * Penjelasan pola: ^[a-zA-Z\s]{3,50}$
 *   ^            → Awal string
 *   [a-zA-Z\s]   → Karakter yang dibolehkan: huruf kecil, huruf besar, spasi
 *   {3,50}       → Minimal 3 karakter, maksimal 50 karakter
 *   $            → Akhir string
 */
export const NAMA_REGEX = /^[a-zA-Z\s]{3,50}$/;

/**
 * EMAIL: Format email standar (RFC sederhana).
 * Penjelasan pola: ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$
 *   ^[a-zA-Z0-9._%+-]+  → Bagian lokal (sebelum @): huruf, angka, titik, underscore, persen, plus, minus
 *   @                    → Wajib ada simbol @
 *   [a-zA-Z0-9.-]+       → Nama domain: huruf, angka, titik, minus
 *   \.                   → Wajib ada titik pemisah domain
 *   [a-zA-Z]{2,}         → TLD (top-level domain) minimal 2 huruf (com, id, co.id, dsb.)
 *   $                    → Akhir string
 */
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/**
 * PASSWORD: 8–64 karakter tanpa spasi, wajib ada ≥1 huruf kecil, ≥1 huruf besar, ≥1 angka.
 * Simbol apa pun boleh dipakai (mis. # @ ! _ - .) tetapi tidak wajib.
 * Setiap syarat diperiksa dengan RegEx sendiri, supaya pesan error bisa menyebut syarat
 * mana yang belum terpenuhi (aturan yang sama ada di server/utils/password.ts):
 *   /[a-z]/   → ada minimal 1 huruf kecil
 *   /[A-Z]/   → ada minimal 1 huruf besar
 *   /\d/      → ada minimal 1 angka (digit 0-9)
 *   /\s/      → ada spasi (ditolak)
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;
export const PASSWORD_WAJIB: { regex: RegExp; nama: string }[] = [
  { regex: /[a-z]/, nama: 'huruf kecil' },
  { regex: /[A-Z]/, nama: 'huruf besar' },
  { regex: /\d/, nama: 'angka' },
];

// ============================================================
// Tipe untuk hasil validasi
// ============================================================

/** Hasil validasi per field: valid atau tidak, beserta pesan error jika gagal */
export interface ValidationResult {
  valid: boolean;
  message: string;
}

/** Hasil validasi keseluruhan form registrasi */
export interface RegisterValidation {
  nama: ValidationResult;
  email: ValidationResult;
  password: ValidationResult;
  repeatPassword: ValidationResult;
  /** true jika semua field lolos validasi */
  isAllValid: boolean;
}

// ============================================================
// Fungsi validasi per field
// ============================================================

/** Validasi nama lengkap */
export function validateNama(nama: string): ValidationResult {
  const trimmed = nama.trim();
  if (!trimmed) {
    return { valid: false, message: 'Nama tidak boleh kosong.' };
  }
  if (!NAMA_REGEX.test(trimmed)) {
    return {
      valid: false,
      message: 'Nama hanya boleh huruf dan spasi, panjang 3–50 karakter.',
    };
  }
  return { valid: true, message: '' };
}

/** Validasi alamat email */
export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, message: 'Email tidak boleh kosong.' };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return {
      valid: false,
      message: 'Format email tidak valid. Contoh: nama@email.com',
    };
  }
  return { valid: true, message: '' };
}

// "a, b, dan c"
const gabung = (daftar: string[]) =>
  daftar.length <= 1
    ? daftar.join('')
    : `${daftar.slice(0, -1).join(', ')}${daftar.length > 2 ? ',' : ''} dan ${daftar[daftar.length - 1]}`;

/** Pesan kenapa password ditolak (hanya syarat yang belum terpenuhi); string kosong = valid */
export function pesanPassword(password: string): string {
  if (/\s/.test(password)) return 'Password tidak boleh mengandung spasi.';
  const panjang = [...password].length;
  if (panjang > PASSWORD_MAX) return `Password maksimal ${PASSWORD_MAX} karakter.`;
  const bagian: string[] = [];
  if (panjang < PASSWORD_MIN) bagian.push(`minimal ${PASSWORD_MIN} karakter`);
  const kurang = PASSWORD_WAJIB.filter((a) => !a.regex.test(password)).map((a) => a.nama);
  if (kurang.length) bagian.push(`mengandung ${gabung(kurang)}`);
  return bagian.length ? `Password harus ${bagian.join(', serta ')}.` : '';
}

/** Validasi password (kekuatan) */
export function validatePassword(password: string): ValidationResult {
  if (!password) {
    return { valid: false, message: 'Password tidak boleh kosong.' };
  }
  const message = pesanPassword(password);
  return { valid: !message, message };
}

/** Validasi konfirmasi password (harus sama dengan password utama) */
export function validateRepeatPassword(
  password: string,
  repeatPassword: string
): ValidationResult {
  if (!repeatPassword) {
    return { valid: false, message: 'Konfirmasi password tidak boleh kosong.' };
  }
  if (password !== repeatPassword) {
    return { valid: false, message: 'Password dan konfirmasi password tidak cocok.' };
  }
  return { valid: true, message: '' };
}

// ============================================================
// Fungsi validasi seluruh form sekaligus
// ============================================================

/**
 * Memvalidasi seluruh input form registrasi.
 * Mengembalikan objek berisi hasil validasi tiap field dan flag isAllValid.
 */
export function validateRegisterForm(
  nama: string,
  email: string,
  password: string,
  repeatPassword: string
): RegisterValidation {
  const namaResult = validateNama(nama);
  const emailResult = validateEmail(email);
  const passwordResult = validatePassword(password);
  const repeatResult = validateRepeatPassword(password, repeatPassword);

  return {
    nama: namaResult,
    email: emailResult,
    password: passwordResult,
    repeatPassword: repeatResult,
    isAllValid:
      namaResult.valid &&
      emailResult.valid &&
      passwordResult.valid &&
      repeatResult.valid,
  };
}

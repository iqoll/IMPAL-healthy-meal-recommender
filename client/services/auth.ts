// services/auth.ts
// Request ke /api/auth/... (login, kode OTP, lupa password). Tidak memakai token login.
// Mengembalikan kode status + isi JSON, supaya halaman bisa membedakan jawaban server
// (mis. 403, 409, 410, 429). Server tidak bisa dihubungi atau terlalu lama -> melempar error.
import { getApiBaseUrl } from '@/services/api';

// Lebih lama dari request biasa, karena server bisa sedang mengirim email kode OTP
const TIMEOUT_MS = 30_000;

export interface JawabanAuth {
  ok: boolean;
  status: number;
  json: any;
}

// Tanda tantangan login dari perangkat baru (jawaban 403 PERLU_KODE_LOGIN). Hanya disimpan di memori,
// tidak di URL atau penyimpanan perangkat: berlaku 15 menit, dan kalau aplikasi dimuat ulang pengguna
// cukup login lagi.
let tantanganLogin: string | null = null;
export const setTantanganLogin = (tantangan: string | null) => {
  tantanganLogin = tantangan;
};
export const getTantanganLogin = () => tantanganLogin;

export async function postAuth(path: string, body: object): Promise<JawabanAuth> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/auth${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    let json: any = {};
    try {
      json = (await res.json()) ?? {};
    } catch {}
    return { ok: res.ok, status: res.status, json };
  } finally {
    clearTimeout(timeout);
  }
}

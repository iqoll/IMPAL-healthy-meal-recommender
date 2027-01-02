// services/api.ts
// Satu tempat untuk memanggil backend. Token login otomatis dikirim,
// dan jika server menjawab 401 (sesi habis) pengguna otomatis keluar ke halaman login.
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { clearSession, getAuthToken } from '@/services/session';

const TIMEOUT_MS = 20_000;
const SERVER_PORT = 5000;
export const ERROR_TEXT = 'Terjadi kesalahan pada sistem, coba lagi nanti.';
export const OFFLINE_TEXT = 'Gagal terhubung ke server. Pastikan backend aktif.';

// Alamat server:
// 1. EXPO_PUBLIC_API_URL di client/.env (untuk server yang sudah di-hosting), atau
// 2. IP komputer yang menjalankan Metro (Expo Go / HP fisik), atau nama host browser (web)
export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const host =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.hostname
      : Constants.expoConfig?.hostUri?.split(':')[0] ?? '192.168.100.13';
  return `http://${host}:${SERVER_PORT}`;
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}

// Mengembalikan isi JSON jawaban server; gagal -> melempar ApiError berisi pesan yang siap ditampilkan
export async function apiRequest<T>(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
  const token = getAuthToken();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(controller.signal.aborted ? ERROR_TEXT : OFFLINE_TEXT, 0);
  } finally {
    clearTimeout(timeout);
  }

  const result = await response.json().catch(() => null);

  if (response.status === 401 && token) {
    await clearSession(); // Halaman login muncul otomatis (lihat app/_layout.tsx)
  }
  if (!response.ok) {
    throw new ApiError(result?.message || ERROR_TEXT, response.status);
  }
  return result as T;
}

// Helper untuk memanggil server (alamat, token login, timeout, dan pesan error)
import Constants from 'expo-constants';
import { getAuthToken } from '@/services/session';

const REQUEST_TIMEOUT_MS = 15_000;
const ERROR_TEXT = 'Terjadi kesalahan pada sistem, coba lagi nanti.';
const OFFLINE_TEXT = 'Gagal terhubung ke server. Pastikan backend aktif.';

// Ambil IP komputer dari Metro bundler saat berjalan via Expo Go / device fisik
export function getApiUrl(path: string) {
  const debuggerHost = Constants.expoConfig?.hostUri;
  const hostIp = debuggerHost ? debuggerHost.split(':')[0] : '192.168.100.13';
  return `http://${hostIp}:5000${path}`;
}

// Server mengenali pengguna dari token ini
export function getAuthHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export class ApiError extends Error {
  // status 0 = server tidak bisa dihubungi
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: object;
}

// Mengembalikan isi JSON, atau melempar ApiError dengan pesan yang siap ditampilkan
export async function apiRequest<T>(path: string, { method = 'GET', body }: ApiRequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(getApiUrl(path), {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...getAuthHeaders() },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) throw new ApiError(result?.message || ERROR_TEXT, response.status);
    return result as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(OFFLINE_TEXT, 0);
  } finally {
    clearTimeout(timeout);
  }
}

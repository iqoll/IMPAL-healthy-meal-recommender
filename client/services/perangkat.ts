// services/perangkat.ts
// Token "perangkat tepercaya" per email. Diberikan server setelah kode OTP benar (verifikasi email,
// kode login, atau reset password), lalu dikirim saat login supaya login dari perangkat ini tidak
// meminta kode lagi selama 30 hari. Sengaja TIDAK dihapus saat logout.
// Disimpan seperti sesi: SecureStore di Android/iOS, localStorage di web.
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const STORAGE_KEY = 'maseh.perangkat';
const rapikan = (email: string) => email.trim().toLowerCase();

async function baca(): Promise<Record<string, string>> {
  try {
    const isi = Platform.OS === 'web' ? localStorage.getItem(STORAGE_KEY) : await SecureStore.getItemAsync(STORAGE_KEY);
    const data = JSON.parse(isi ?? '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

export async function ambilTokenPerangkat(email: string): Promise<string | undefined> {
  const token = (await baca())[rapikan(email)];
  return typeof token === 'string' ? token : undefined;
}

export async function simpanTokenPerangkat(email: string, token: unknown) {
  if (typeof token !== 'string' || !token || !email) return;
  try {
    const isi = JSON.stringify({ ...(await baca()), [rapikan(email)]: token });
    if (Platform.OS === 'web') localStorage.setItem(STORAGE_KEY, isi);
    else await SecureStore.setItemAsync(STORAGE_KEY, isi);
  } catch (error) {
    console.warn('[perangkat] gagal menyimpan token perangkat', error); // login berikutnya minta kode lagi
  }
}

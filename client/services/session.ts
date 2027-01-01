// services/session.ts
// Sesi login (token + data pengguna). Disimpan di perangkat agar tetap login
// walau aplikasi ditutup: SecureStore di Android/iOS, localStorage di web.
// Komponen yang perlu tahu status login memakai useSession().
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export interface SessionUser {
  id: number;
  nama: string;
  email: string;
}

interface Session {
  token: string;
  user: SessionUser;
  needsOnboarding?: boolean; // true = akun baru yang belum melewati onboarding (app/onboarding.tsx)
}

interface SessionState {
  loaded: boolean;          // false sampai sesi tersimpan selesai dibaca saat aplikasi dibuka
  session: Session | null;  // null = belum login
}

const STORAGE_KEY = 'maseh.session';

const storage = {
  get: () =>
    Platform.OS === 'web' ? Promise.resolve(localStorage.getItem(STORAGE_KEY)) : SecureStore.getItemAsync(STORAGE_KEY),
  set: (value: string) =>
    Platform.OS === 'web'
      ? Promise.resolve(localStorage.setItem(STORAGE_KEY, value))
      : SecureStore.setItemAsync(STORAGE_KEY, value),
  remove: () =>
    Platform.OS === 'web' ? Promise.resolve(localStorage.removeItem(STORAGE_KEY)) : SecureStore.deleteItemAsync(STORAGE_KEY),
};

let state: SessionState = { loaded: false, session: null };
const listeners = new Set<() => void>();

function update(next: Partial<SessionState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

const isSession = (value: any): value is Session =>
  typeof value?.token === 'string' &&
  typeof value?.user?.id === 'number' &&
  typeof value?.user?.nama === 'string' &&
  typeof value?.user?.email === 'string';

// Dipanggil sekali saat aplikasi dibuka (app/_layout.tsx)
export async function loadSession() {
  let session: Session | null = null;
  try {
    const parsed = JSON.parse((await storage.get()) ?? 'null');
    if (isSession(parsed)) session = parsed;
  } catch (error) {
    console.warn('[session] gagal membaca sesi tersimpan', error);
  }
  update({ loaded: true, session });
}

async function save(session: Session | null) {
  update({ session });
  try {
    if (session) await storage.set(JSON.stringify(session));
    else await storage.remove();
  } catch (error) {
    console.warn('[session] gagal menyimpan sesi', error); // Tetap login sampai aplikasi ditutup
  }
}

export const setSession = (token: string, user: SessionUser, needsOnboarding = false) =>
  save({ token, user, needsOnboarding });

// Onboarding selesai: app/_layout.tsx otomatis memindahkan ke Home
export const finishOnboarding = () =>
  state.session ? save({ ...state.session, needsOnboarding: false }) : Promise.resolve();

// Mis. setelah nama/email diubah di Personal Details
export const updateSessionUser = (user: SessionUser) =>
  state.session ? save({ ...state.session, user }) : Promise.resolve();

export const clearSession = () => save(null);

export const getAuthToken = () => state.session?.token ?? null;
export const getCurrentUser = () => state.session?.user ?? null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useSession(): SessionState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

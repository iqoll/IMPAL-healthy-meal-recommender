// Sesi login sederhana (disimpan di memori, hilang saat aplikasi ditutup / di-reload).
// Token dikirim ke server agar AI bisa memakai data pengguna (preferensi, nutrisi, bahan makanan).

export interface SessionUser {
  id: number;
  nama: string;
  email: string;
}

let authToken: string | null = null;
let currentUser: SessionUser | null = null;

export function setSession(token: string, user: SessionUser) {
  authToken = token;
  currentUser = user;
}

export function clearSession() {
  authToken = null;
  currentUser = null;
}

export const getAuthToken = () => authToken;
export const getCurrentUser = () => currentUser;

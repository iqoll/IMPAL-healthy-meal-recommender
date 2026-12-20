// utils/tanggal.ts
// Tanggal dikirim client sebagai teks lokal "YYYY-MM-DD" (bukan ISO dengan jam),
// supaya tidak bergeser satu hari karena beda zona waktu.

const TANGGAL_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const BULAN_REGEX = /^\d{4}-\d{2}$/;

const pad = (n: number) => String(n).padStart(2, '0');

// "2026-12-20" valid, "2026-02-30" tidak
export function tanggalValid(teks: unknown): teks is string {
  if (typeof teks !== 'string' || !TANGGAL_REGEX.test(teks)) return false;
  const [y, m, d] = teks.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

// "2026-12" valid, "2026-13" tidak
export function bulanValid(teks: unknown): teks is string {
  if (typeof teks !== 'string' || !BULAN_REGEX.test(teks)) return false;
  const m = Number(teks.slice(5));
  return m >= 1 && m <= 12;
}

export const keyTanggal = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Tanggal di masa depan? Diberi kelonggaran 1 hari karena zona waktu HP bisa berbeda dengan server
export function diMasaDepan(teks: string): boolean {
  const besok = new Date();
  besok.setDate(besok.getDate() + 1);
  return teks > keyTanggal(besok);
}

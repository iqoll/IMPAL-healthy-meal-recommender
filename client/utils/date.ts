// Helper tanggal sederhana (tanpa library), format manual agar sama di semua device

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// 17 Dec 2026
export const formatShortDate = (date: Date) =>
  `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;

// Thursday, 17 Dec 2026
export const formatLongDate = (date: Date) => `${WEEKDAYS_LONG[date.getDay()]}, ${formatShortDate(date)}`;

export const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

// Pindah bulan dengan tanggal yang sama; jika tidak ada (mis. 31 -> Feb) pakai hari terakhir bulan itu
export const addMonths = (date: Date, months: number) => {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const day = Math.min(date.getDate(), daysInMonth(target.getFullYear(), target.getMonth()));
  return new Date(target.getFullYear(), target.getMonth(), day);
};

// Tanggal untuk dikirim ke server: teks lokal "2026-12-17" (bukan ISO, supaya tidak bergeser karena zona waktu)
const pad2 = (n: number) => String(n).padStart(2, '0');

export const toDateKey = (date: Date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

// "2026-12"
export const toMonthKey = (date: Date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;

export const fromDateKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

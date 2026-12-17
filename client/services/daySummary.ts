// Ringkasan kalori per hari untuk halaman Calendar.
// Masih data contoh (mock) — nanti diganti dari API (tabel log_kalender + menu_makanan).
import { DaySummary } from '@/types/calendar';
import { startOfDay } from '@/utils/date';

const DAILY_GOAL = 2400; // Kcal

export function getDaySummary(date: Date): DaySummary {
  const day = startOfDay(date);
  const today = startOfDay(new Date());

  // Hari ini: baru sebagian tercatat
  if (day.getTime() === today.getTime()) {
    return { date: day, status: 'partial', consumed: 550, goal: DAILY_GOAL };
  }

  // Hari yang akan datang: belum ada catatan
  if (day > today) {
    return { date: day, status: 'not_logged', consumed: 0, goal: DAILY_GOAL };
  }

  // Hari yang sudah lewat: angka "acak" tapi selalu sama untuk tanggal yang sama
  const seed = day.getDate() * 31 + day.getMonth() * 7 + day.getFullYear();
  if (seed % 6 === 0) {
    return { date: day, status: 'partial', consumed: 1300 + (seed % 500), goal: DAILY_GOAL };
  }
  return { date: day, status: 'goal_met', consumed: 2150 + (seed % 250), goal: DAILY_GOAL };
}

// Tipe data untuk halaman Calendar

export type DayStatus = 'goal_met' | 'partial' | 'not_logged';

export interface DaySummary {
  date: Date;
  status: DayStatus;
  consumed: number; // Kcal
  goal: number;     // Kcal
}

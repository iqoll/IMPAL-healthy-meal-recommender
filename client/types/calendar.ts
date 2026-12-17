// Tipe data untuk halaman Calendar
import { MealType } from '@/types/meal';

export type DayStatus = 'goal_met' | 'partial' | 'not_logged';

export interface DaySummary {
  date: Date;
  status: DayStatus;
  consumed: number; // Kcal
  goal: number;     // Kcal
}

// Satu menu yang dimakan (untuk popup Menu Details)
export interface MenuItem {
  id: string;
  name: string;
  calories: number; // Kcal
  protein: number;  // gram
  carbs: number;    // gram
  fats: number;     // gram
}

export interface DayMenu {
  date: Date;
  meals: Record<MealType, MenuItem[]>;
}

export interface NutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

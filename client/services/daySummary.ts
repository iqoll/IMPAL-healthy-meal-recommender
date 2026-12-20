// services/daySummary.ts
// Helper untuk pop up Menu Details di Calendar.
// Data makanannya diambil dari server lewat services/meals.ts (tabel log_kalender + menu_makanan).
import { DayMenu, MenuItem, NutritionTotals } from '@/types/calendar';
import { MealEntry } from '@/types/meal';
import { startOfDay } from '@/utils/date';

// Kelompokkan makanan satu hari per waktu makan
export function toDayMenu(date: Date, entries: MealEntry[]): DayMenu {
  const meals: DayMenu['meals'] = { breakfast: [], lunch: [], dinner: [], snack: [] };
  for (const { id, name, calories, protein, carbs, fats, type } of entries) {
    meals[type].push({ id, name, calories, protein, carbs, fats });
  }
  return { date: startOfDay(date), meals };
}

export function sumNutrition(items: MenuItem[]): NutritionTotals {
  return items.reduce(
    (total, item) => ({
      calories: total.calories + item.calories,
      protein: total.protein + item.protein,
      carbs: total.carbs + item.carbs,
      fats: total.fats + item.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  );
}

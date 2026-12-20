// Menu & ringkasan kalori per hari untuk halaman Calendar, dihitung dari makanan yang tercatat
// (lihat contexts/MealsContext). Kartu kalender dan popup Menu Details memakai data yang sama.
import { DayMenu, DaySummary, DayStatus, MenuItem, NutritionTotals } from '@/types/calendar';
import { MealEntry } from '@/types/meal';

const DAILY_GOAL = 2400; // Kcal, nanti diganti dari tabel kebutuhan_nutrisi

// >= 60% target dianggap "goal met". Aturan sementara, sesuaikan dengan kebutuhan aplikasi.
const GOAL_MET_RATIO = 0.6;

export function getDayMenu(date: Date, meals: MealEntry[]): DayMenu {
  const menu: DayMenu = { date, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } };
  meals.forEach((meal) => menu.meals[meal.type].push(meal));
  return menu;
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

export function getDaySummary(date: Date, meals: MealEntry[]): DaySummary {
  const consumed = sumNutrition(meals).calories;

  let status: DayStatus = 'not_logged';
  if (meals.length > 0) status = consumed >= DAILY_GOAL * GOAL_MET_RATIO ? 'goal_met' : 'partial';

  return { date, status, consumed, goal: DAILY_GOAL };
}

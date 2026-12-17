// Menu & ringkasan kalori per hari untuk halaman Calendar.
// Masih data contoh (mock) — nanti diganti dari API (tabel log_kalender + menu_makanan).
// Ringkasan (getDaySummary) dihitung dari menu yang sama (getDayMenu),
// jadi angka di kartu kalender selalu cocok dengan popup Menu Details.
import { DayMenu, DaySummary, DayStatus, MenuItem, NutritionTotals } from '@/types/calendar';
import { MealType } from '@/types/meal';
import { startOfDay } from '@/utils/date';

const DAILY_GOAL = 2400; // Kcal
// >= 60% target dianggap "goal met". Aturan sementara agar data mock terlihat wajar
// (±2/3 hari hijau); aturan sebenarnya ditentukan saat terhubung ke API.
const GOAL_MET_RATIO = 0.6;

type Food = Omit<MenuItem, 'id'>;

const FOOD_POOL: Record<MealType, Food[]> = {
  breakfast: [
    { name: 'Oatmeal, banana, honey', calories: 420, protein: 14, carbs: 68, fats: 8 },
    { name: 'Egg Benedict', calories: 595, protein: 24, carbs: 38, fats: 36 },
    { name: 'Nasi uduk, telur dadar', calories: 520, protein: 16, carbs: 70, fats: 18 },
    { name: 'Yogurt, granola, berries', calories: 360, protein: 15, carbs: 52, fats: 9 },
  ],
  lunch: [
    { name: 'Rice, grilled chicken, spinach', calories: 650, protein: 42, carbs: 58, fats: 18 },
    { name: 'Bakso', calories: 325, protein: 20, carbs: 30, fats: 12 },
    { name: 'Nasi merah, ikan bakar, sayur', calories: 610, protein: 38, carbs: 66, fats: 16 },
    { name: 'Chicken salad wrap', calories: 480, protein: 32, carbs: 44, fats: 17 },
  ],
  dinner: [
    { name: 'Salmon, quinoa, broccoli', calories: 620, protein: 40, carbs: 45, fats: 26 },
    { name: 'Soto ayam, nasi', calories: 540, protein: 32, carbs: 60, fats: 16 },
    { name: 'Tofu stir fry, brown rice', calories: 510, protein: 24, carbs: 70, fats: 14 },
    { name: 'Chicken soup, bread', calories: 450, protein: 30, carbs: 40, fats: 14 },
  ],
  snack: [
    { name: 'Watermelon', calories: 95, protein: 2, carbs: 22, fats: 0 },
    { name: 'Banana', calories: 105, protein: 1, carbs: 27, fats: 0 },
    { name: 'Greek yogurt', calories: 150, protein: 15, carbs: 8, fats: 6 },
    { name: 'Almonds', calories: 180, protein: 6, carbs: 6, fats: 15 },
  ],
};

const emptyMeals = (): Record<MealType, MenuItem[]> => ({
  breakfast: [],
  lunch: [],
  dinner: [],
  snack: [],
});

// Ambil makanan dari pool; angka "acak" tapi selalu sama untuk tanggal yang sama
const pick = (type: MealType, seed: number, dateKey: string): MenuItem => {
  const pool = FOOD_POOL[type];
  return { id: `${dateKey}-${type}`, ...pool[seed % pool.length] };
};

export function getDayMenu(date: Date): DayMenu {
  const day = startOfDay(date);
  const today = startOfDay(new Date());
  const meals = emptyMeals();

  // Hari yang akan datang: belum ada catatan
  if (day > today) return { date: day, meals };

  const seed = day.getDate() * 31 + day.getMonth() * 7 + day.getFullYear();
  const dateKey = day.toDateString();

  meals.breakfast.push(pick('breakfast', seed, dateKey));

  // Hari ini: baru sarapan & camilan yang tercatat
  if (day.getTime() === today.getTime()) {
    meals.snack.push(pick('snack', seed + 1, dateKey));
    return { date: day, meals };
  }

  meals.lunch.push(pick('lunch', seed + 1, dateKey));
  if (seed % 6 !== 0) meals.dinner.push(pick('dinner', seed + 2, dateKey)); // sesekali lupa dicatat
  meals.snack.push(pick('snack', seed + 3, dateKey));

  return { date: day, meals };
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

export function getDaySummary(date: Date): DaySummary {
  const menu = getDayMenu(date);
  const consumed = sumNutrition(Object.values(menu.meals).flat()).calories;

  let status: DayStatus = 'not_logged';
  if (consumed > 0) status = consumed >= DAILY_GOAL * GOAL_MET_RATIO ? 'goal_met' : 'partial';

  return { date: menu.date, status, consumed, goal: DAILY_GOAL };
}

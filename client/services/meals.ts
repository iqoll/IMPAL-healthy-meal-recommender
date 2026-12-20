// services/meals.ts
// Makanan yang dicatat pengguna (server: routes/meals.ts).
// Dipakai halaman Meals, Calendar, dan kartu My Target di Home.
import { apiRequest } from '@/services/api';
import { DayStatus } from '@/types/calendar';
import { DailyGoal, MealEdit, MealEntry, MealSource, MealType, PortionNutrition } from '@/types/meal';
import { SavedMealOption } from '@/components/log-food/MealOptionCard';
import { NutritionTargets } from '@/shared/EditCaloriesSheet';
import { toDateKey, toMonthKey } from '@/utils/date';

interface MealEntryJSON extends Omit<MealEntry, 'type'> {
  mealType: MealType;
}

const fromJSON = ({ mealType, ...rest }: MealEntryJSON): MealEntry => ({ ...rest, type: mealType });

export interface DayMeals {
  goal: DailyGoal;
  entries: MealEntry[];
}

export async function fetchDayMeals(date: Date): Promise<DayMeals> {
  const { goal, entries } = await apiRequest<{ goal: DailyGoal; entries: MealEntryJSON[] }>(
    `/api/meals/day?date=${toDateKey(date)}`,
  );
  return { goal, entries: entries.map(fromJSON) };
}

export interface MonthDay {
  calories: number;
  status: DayStatus;
}

// Ringkasan satu bulan untuk Calendar. Kunci Map = "YYYY-MM-DD"; tanggal tanpa catatan tidak ada di Map.
export async function fetchMonthSummary(date: Date): Promise<{ goal: DailyGoal; days: Map<string, MonthDay> }> {
  const { goal, days } = await apiRequest<{ goal: DailyGoal; days: ({ date: string } & MonthDay)[] }>(
    `/api/meals/month?month=${toMonthKey(date)}`,
  );
  return { goal, days: new Map(days.map(({ date: key, ...day }) => [key, day])) };
}

// Daftar "My meals" di pop up Log Food
export async function fetchSavedMeals(): Promise<SavedMealOption[]> {
  const { meals } = await apiRequest<{ meals: SavedMealOption[] }>('/api/meals/saved');
  return meals;
}

export interface NewMealPayload extends PortionNutrition {
  name: string;
}

type LogMealInput =
  | { date: Date; type: MealType; portion?: number; menuId: string }
  | { date: Date; type: MealType; portion?: number; menu: NewMealPayload; saveToMyMeals: boolean; source?: MealSource };

// savedMeal terisi jika makanan baru juga disimpan ke "My meals"
export async function logMeal(input: LogMealInput): Promise<{ entry: MealEntry; savedMeal: SavedMealOption | null }> {
  const { date, type, ...rest } = input;
  const { entry, savedMeal } = await apiRequest<{ entry: MealEntryJSON; savedMeal: SavedMealOption | null }>(
    '/api/meals/log',
    { method: 'POST', body: { date: toDateKey(date), mealType: type, ...rest } },
  );
  return { entry: fromJSON(entry), savedMeal };
}

export async function updateMealEntry(id: string, { type, portion, ...menu }: MealEdit): Promise<MealEntry> {
  const { entry } = await apiRequest<{ entry: MealEntryJSON }>(`/api/meals/log/${id}`, {
    method: 'PUT',
    body: { mealType: type, portion, menu },
  });
  return fromJSON(entry);
}

export async function deleteMealEntry(id: string): Promise<void> {
  await apiRequest(`/api/meals/log/${id}`, { method: 'DELETE' });
}

// Simpan target kalori & makro harian (berlaku juga untuk Calendar, Personal Details, dan rekomendasi AI)
export async function saveDailyGoal(targets: NutritionTargets): Promise<DailyGoal> {
  const { goal } = await apiRequest<{ goal: DailyGoal }>('/api/meals/goal', { method: 'PUT', body: targets });
  return goal;
}

// Jumlah gizi beberapa makanan (dibulatkan agar enak dibaca)
export function sumMeals(entries: MealEntry[]) {
  const total = entries.reduce(
    (sum, e) => ({
      calories: sum.calories + e.calories,
      protein: sum.protein + e.protein,
      carbs: sum.carbs + e.carbs,
      fats: sum.fats + e.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  );
  return {
    calories: Math.round(total.calories),
    protein: Math.round(total.protein),
    carbs: Math.round(total.carbs),
    fats: Math.round(total.fats),
  };
}

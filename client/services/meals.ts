// Catatan makanan harian di server (tabel log_kalender + menu_makanan)
import { ApiError, apiRequest } from '@/services/api';
import { MealEntry, MealInput, MealSource } from '@/types/meal';

// `from` & `to` = YYYY-MM-DD, inklusif
export async function fetchMeals(from: string, to: string): Promise<MealEntry[]> {
  const result = await apiRequest<{ meals: MealEntry[] }>(`/api/meals?from=${from}&to=${to}`);
  return result.meals;
}

export async function createMeal(date: string, meal: MealInput, source: MealSource): Promise<MealEntry> {
  const result = await apiRequest<{ meal: MealEntry }>('/api/meals', {
    method: 'POST',
    body: { ...meal, date, source },
  });
  return result.meal;
}

export async function saveMeal({ id, date: _date, ...meal }: MealEntry): Promise<MealEntry> {
  const result = await apiRequest<{ meal: MealEntry }>(`/api/meals/${id}`, { method: 'PUT', body: meal });
  return result.meal;
}

export async function removeMeal(id: string): Promise<void> {
  try {
    await apiRequest(`/api/meals/${id}`, { method: 'DELETE' });
  } catch (error) {
    // Sudah tidak ada di server (mis. dihapus dari device lain): hasilnya sama
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
}

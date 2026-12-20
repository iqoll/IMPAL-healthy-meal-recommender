// services/FoodPreferencesService.ts
// Food Preferences pengguna yang sedang login (server: routes/preferences.ts).
// Dipakai chat AI untuk rekomendasi: alergi & bahan tidak disukai dihindari, diet & masakan favorit diikuti.
import { apiRequest } from '@/services/api';
import { FoodPreferences, FoodPreferencesData } from '@/models/FoodPreferences';

export async function fetchFoodPreferences(): Promise<FoodPreferences> {
  const { preferences } = await apiRequest<{ preferences: FoodPreferencesData }>('/api/preferences');
  return FoodPreferences.from(preferences);
}

// Mengembalikan data yang tersimpan di server (sudah dirapikan server)
export async function saveFoodPreferences(prefs: FoodPreferences): Promise<FoodPreferences> {
  const { preferences } = await apiRequest<{ preferences: FoodPreferencesData }>('/api/preferences', {
    method: 'PUT',
    body: prefs.toJSON(),
  });
  return FoodPreferences.from(preferences);
}

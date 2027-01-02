// services/onboarding.ts
// Menyimpan jawaban onboarding ke profil dan Food Preferences pengguna, lalu mengembalikan profil
// terbaru (termasuk target kalori otomatis yang dihitung server).
import { FoodPreferences } from '@/models/FoodPreferences';
import { OnboardingForm, toFoodChanges, toProfileChanges } from '@/models/Onboarding';
import type { PersonalDetailsJSON } from '@/models/PersonalDetails';
import { apiRequest } from '@/services/api';
import { fetchFoodPreferences, saveFoodPreferences } from '@/services/FoodPreferencesService';

interface ProfileResponse {
  profile: PersonalDetailsJSON;
}

// PUT di server mengganti seluruh data, jadi data yang sudah ada ikut dikirim.
// Jika salah satu gagal, keduanya boleh dikirim ulang: hasilnya tetap sama.
export async function saveOnboarding(form: OnboardingForm): Promise<PersonalDetailsJSON> {
  const foodChanges = toFoodChanges(form);
  if (Object.keys(foodChanges).length > 0) {
    const current = await fetchFoodPreferences();
    await saveFoodPreferences(FoodPreferences.from({ ...current.toJSON(), ...foodChanges }));
  }

  const { profile } = await apiRequest<ProfileResponse>('/api/profile');
  const changes = toProfileChanges(form);
  if (Object.keys(changes).length === 0) return profile;

  const result = await apiRequest<ProfileResponse>('/api/profile', {
    method: 'PUT',
    body: { ...profile, ...changes },
  });
  return result.profile;
}

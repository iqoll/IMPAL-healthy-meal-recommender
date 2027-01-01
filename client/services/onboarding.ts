// services/onboarding.ts
// Menyimpan jawaban onboarding ke profil pengguna, lalu mengembalikan profil terbaru
// (termasuk target kalori otomatis yang dihitung server).
import { OnboardingForm, toProfileChanges } from '@/models/Onboarding';
import type { PersonalDetailsJSON } from '@/models/PersonalDetails';
import { apiRequest } from '@/services/api';

interface ProfileResponse {
  profile: PersonalDetailsJSON;
}

export async function saveOnboarding(form: OnboardingForm): Promise<PersonalDetailsJSON> {
  const { profile } = await apiRequest<ProfileResponse>('/api/profile');
  const changes = toProfileChanges(form);
  if (Object.keys(changes).length === 0) return profile; // Semua langkah dilewati

  // PUT mengganti seluruh profil, jadi data yang sudah ada ikut dikirim
  const result = await apiRequest<ProfileResponse>('/api/profile', {
    method: 'PUT',
    body: { ...profile, ...changes },
  });
  return result.profile;
}

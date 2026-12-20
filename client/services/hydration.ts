// services/hydration.ts
// Catatan minum air untuk halaman Health (server: routes/hydration.ts).
import { apiRequest } from '@/services/api';
import { toDateKey } from '@/utils/date';

export interface Hydration {
  consumedMl: number;
  targetMl: number; // 35 ml x berat badan (atau 2000 ml jika berat belum diisi)
}

export async function fetchHydration(date: Date): Promise<Hydration> {
  const { hydration } = await apiRequest<{ hydration: Hydration }>(`/api/hydration?date=${toDateKey(date)}`);
  return hydration;
}

export async function addWater(date: Date, amountMl: number): Promise<Hydration> {
  const { hydration } = await apiRequest<{ hydration: Hydration }>('/api/hydration', {
    method: 'POST',
    body: { date: toDateKey(date), amountMl },
  });
  return hydration;
}

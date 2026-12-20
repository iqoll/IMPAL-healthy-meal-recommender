// services/weight.ts
// Riwayat berat badan untuk Update Weight di Home (server: routes/weight.ts).
import { apiRequest } from '@/services/api';
import WeightEntry from '@/models/WeightEntry';

export interface WeightData {
  currentKg: number | null;          // berat di profil (sama dengan Personal Details)
  byDate: Map<string, number>;       // "YYYY-MM-DD" -> kg
}

export async function fetchWeights(): Promise<WeightData> {
  const { currentKg, entries } = await apiRequest<{
    currentKg: number | null;
    entries: { date: string; weightKg: number }[];
  }>('/api/weight');
  return { currentKg, byDate: new Map(entries.map((e) => [e.date, e.weightKg])) };
}

// Mengembalikan berat profil terbaru (berubah jika tanggal ini adalah catatan paling baru)
export async function saveWeight(entry: WeightEntry): Promise<number | null> {
  const { currentKg } = await apiRequest<{ currentKg: number | null }>(`/api/weight/${entry.dateKey}`, {
    method: 'PUT',
    body: { weightKg: entry.weightKg },
  });
  return currentKg;
}

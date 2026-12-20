// routes/preferences.ts
// Food Preferences pengguna yang sedang login (pop up di Profile).
//   GET /api/preferences -> { status, preferences: { diets, cuisines, dislikedIngredients, allergens } }
//   PUT /api/preferences -> body = preferences, balasan sama dengan GET
// Data ini dipakai chat AI untuk rekomendasi menu (Sistem_AI.loadKonteksData).

import { Router, Request, Response } from 'express';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { FoodPreferencesJSON, PILIHAN_DIET, PILIHAN_MASAKAN, Preferensi } from '../models/Preferensi';

const router = Router();
router.use(wajibLogin);

const MAKS_ITEM = 20;      // per daftar teks
const MAKS_PANJANG = 50;   // per bahan
const PEMISAH = /[,;\n]/;  // dipakai sebagai pemisah di database, jadi tidak boleh ada di dalam satu bahan

const KOSONG: FoodPreferencesJSON = { diets: [], cuisines: [], dislikedIngredients: [], allergens: [] };

const daftarTeks = (v: unknown): string[] | null =>
  Array.isArray(v) && v.every((x) => typeof x === 'string') ? v.map((x) => x.trim()).filter(Boolean) : null;

function validasi(body: any): { data: FoodPreferencesJSON } | { pesan: string } {
  const diets = daftarTeks(body?.diets);
  const cuisines = daftarTeks(body?.cuisines);
  const disliked = daftarTeks(body?.dislikedIngredients);
  const allergens = daftarTeks(body?.allergens);

  if (!diets || !diets.every((d) => PILIHAN_DIET.includes(d))) return { pesan: 'Pilihan diet tidak valid.' };
  if (!cuisines || !cuisines.every((c) => PILIHAN_MASAKAN.includes(c))) return { pesan: 'Pilihan masakan tidak valid.' };

  const cekBahan = (list: string[] | null, nama: string): string | null => {
    if (!list) return `Daftar ${nama} tidak valid.`;
    if (list.length > MAKS_ITEM) return `${nama} maksimal ${MAKS_ITEM} bahan.`;
    if (list.some((x) => x.length > MAKS_PANJANG || PEMISAH.test(x))) {
      return `Setiap bahan di ${nama} maksimal ${MAKS_PANJANG} karakter (pisahkan dengan koma).`;
    }
    return null;
  };
  const salah = cekBahan(disliked, 'Disliked Ingredients') ?? cekBahan(allergens, 'Allergens');
  if (salah) return { pesan: salah };

  return { data: { diets, cuisines, dislikedIngredients: disliked!, allergens: allergens! } };
}

router.get('/', async (_req: Request, res: Response) => {
  const pref = await Preferensi.getPreferences(ambilUserId(res));
  return res.json({ status: 'success', preferences: pref ? pref.toFoodPreferencesJSON() : KOSONG });
});

router.put('/', async (req: Request, res: Response) => {
  const hasil = validasi(req.body);
  if ('pesan' in hasil) return res.status(400).json({ status: 'error', message: hasil.pesan });

  const pref = await Preferensi.simpan(ambilUserId(res), hasil.data);
  return res.json({ status: 'success', preferences: pref.toFoodPreferencesJSON() });
});

export default router;

// Christine Mako 103042310118

import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';

// Pilihan chip di pop up Food Preferences (sama dengan FOOD_OPTIONS di client/models/FoodPreferences.ts)
export const PILIHAN_DIET = ['Mediterranean', 'Keto', 'Paleo', 'Vegan', 'Low-carb', 'Gluten-free', 'Raw', 'Lactose-free'];
export const PILIHAN_MASAKAN = ['Indonesian', 'French', 'Japanese', 'Thai', 'Mexican', 'Indian', 'Greek', 'Korean'];

// Bentuk data yang dipakai API /api/preferences (nama field sama dengan client)
export interface FoodPreferencesJSON {
  diets: string[];
  cuisines: string[];
  dislikedIngredients: string[];
  allergens: string[];
}

export interface PreferensiData {
  allergies: string[];
  dietRestrictions: string[];
  foodPreferences: string[];
}

export interface PreferensiJSON extends PreferensiData {
  userId: string;
  dislikedIngredients?: string[];
}

export class Preferensi implements PreferensiData {
  userId: string;
  allergies: string[];
  dietRestrictions: string[];
  foodPreferences: string[];     // kolom masakan_favorit (Cuisines)
  dislikedIngredients: string[]; // kolom bahan_tidak_disukai

  constructor(
    userId: string,
    allergies: string[] = [],
    dietRestrictions: string[] = [],
    foodPreferences: string[] = [],
    dislikedIngredients: string[] = []
  ) {
    if (!userId || !userId.trim()) {
      throw new Error('userId wajib diisi');
    }
    this.userId = userId;
    this.allergies = Preferensi.normalisasi(allergies);
    this.dietRestrictions = Preferensi.normalisasi(dietRestrictions);
    this.foodPreferences = Preferensi.normalisasi(foodPreferences);
    this.dislikedIngredients = Preferensi.normalisasi(dislikedIngredients);
  }

  // + addPreferences(): Preferensi
  // Menambahkan item baru ke daftar yang sudah ada (duplikat diabaikan)
  addPreferences(data: Partial<PreferensiData> = {}): Preferensi {
    this.allergies = Preferensi.normalisasi([
      ...this.allergies,
      ...(data.allergies ?? []),
    ]);
    this.dietRestrictions = Preferensi.normalisasi([
      ...this.dietRestrictions,
      ...(data.dietRestrictions ?? []),
    ]);
    this.foodPreferences = Preferensi.normalisasi([
      ...this.foodPreferences,
      ...(data.foodPreferences ?? []),
    ]);
    return this;
  }

  // + updatePreferences(): Preferensi
  // Mengganti isi daftar (hanya field yang dikirim yang diubah)
  updatePreferences(data: Partial<PreferensiData> = {}): Preferensi {
    if (data.allergies) {
      this.allergies = Preferensi.normalisasi(data.allergies);
    }
    if (data.dietRestrictions) {
      this.dietRestrictions = Preferensi.normalisasi(data.dietRestrictions);
    }
    if (data.foodPreferences) {
      this.foodPreferences = Preferensi.normalisasi(data.foodPreferences);
    }
    return this;
  }

  // + getPreferences(): Preferensi
  getPreferences(): Preferensi {
    return this;
  }

  // Ambil preferensi pengguna dari tabel `preferensi` (null jika belum diisi).
  // Kolom teks di database berisi daftar yang dipisah koma, mis. "Udang, Kacang tanah".
  static async getPreferences(userId: number): Promise<Preferensi | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT jenis_diet, masakan_favorit, alergi, bahan_tidak_disukai FROM preferensi WHERE id_pengguna = ? LIMIT 1',
      [userId]
    );
    if (rows.length === 0) return null;

    const r = rows[0];
    return new Preferensi(
      String(userId),
      Preferensi.pecahDaftar(r.alergi),
      Preferensi.pecahDaftar(r.jenis_diet),
      Preferensi.pecahDaftar(r.masakan_favorit),
      Preferensi.pecahDaftar(r.bahan_tidak_disukai)
    );
  }

  // Simpan isi pop up Food Preferences (1 baris per pengguna, ditimpa jika sudah ada).
  // Daftar kosong disimpan sebagai NULL.
  static async simpan(userId: number, data: FoodPreferencesJSON): Promise<Preferensi> {
    const pref = new Preferensi(String(userId), data.allergens, data.diets, data.cuisines, data.dislikedIngredients);
    const teks = (list: string[]) => (list.length > 0 ? list.join(', ') : null);
    await pool.query(
      `INSERT INTO preferensi (id_pengguna, jenis_diet, masakan_favorit, alergi, bahan_tidak_disukai)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE jenis_diet = VALUES(jenis_diet), masakan_favorit = VALUES(masakan_favorit),
         alergi = VALUES(alergi), bahan_tidak_disukai = VALUES(bahan_tidak_disukai)`,
      [
        userId,
        teks(pref.dietRestrictions),
        teks(pref.foodPreferences),
        teks(pref.allergies),
        teks(pref.dislikedIngredients),
      ]
    );
    return pref;
  }

  // Untuk pop up Food Preferences: Diets & Cuisines hanya yang ada di pilihan chip
  // (data lama di luar pilihan, mis. "Tinggi protein", tidak ditampilkan)
  toFoodPreferencesJSON(): FoodPreferencesJSON {
    return {
      diets: this.dietRestrictions.filter((d) => PILIHAN_DIET.includes(d)),
      cuisines: this.foodPreferences.filter((c) => PILIHAN_MASAKAN.includes(c)),
      dislikedIngredients: [...this.dislikedIngredients],
      allergens: [...this.allergies],
    };
  }

  // Helper: hapus satu item dari salah satu daftar
  removeItem(kategori: keyof PreferensiData, item: string): Preferensi {
    this[kategori] = this[kategori].filter(
      (x) => x.toLowerCase() !== item.trim().toLowerCase()
    );
    return this;
  }

  // Helper: ubah ke objek polos untuk response API / disimpan ke database
  toJSON(): PreferensiJSON {
    return {
      userId: this.userId,
      allergies: [...this.allergies],
      dietRestrictions: [...this.dietRestrictions],
      foodPreferences: [...this.foodPreferences],
      dislikedIngredients: [...this.dislikedIngredients],
    };
  }

  // Helper: buat instance dari data mentah (mis. body request / row database)
  static fromJSON(json: Partial<PreferensiJSON> & { userId: string }): Preferensi {
    return new Preferensi(
      json.userId,
      json.allergies ?? [],
      json.dietRestrictions ?? [],
      json.foodPreferences ?? [],
      json.dislikedIngredients ?? []
    );
  }

  // "a, b; c" -> ["a", "b", "c"] (juga dipisah per baris)
  private static pecahDaftar(teks: unknown): string[] {
    if (typeof teks !== 'string') return [];
    return teks.split(/[,;\n]/);
  }

  // Trim, buang string kosong, dan hapus duplikat (tidak peka huruf besar/kecil)
  private static normalisasi(list: string[]): string[] {
    const terlihat = new Set<string>();
    const hasil: string[] = [];
    for (const item of list) {
      const bersih = String(item).trim();
      const kunci = bersih.toLowerCase();
      if (bersih && !terlihat.has(kunci)) {
        terlihat.add(kunci);
        hasil.push(bersih);
      }
    }
    return hasil;
  }
}

export default Preferensi;
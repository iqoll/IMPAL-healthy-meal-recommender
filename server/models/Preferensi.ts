// Christine Mako 103042310118

import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';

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
  foodPreferences: string[];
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
      'SELECT jenis_diet, alergi, bahan_tidak_disukai FROM preferensi WHERE id_pengguna = ? LIMIT 1',
      [userId]
    );
    if (rows.length === 0) return null;

    const r = rows[0];
    return new Preferensi(
      String(userId),
      Preferensi.pecahDaftar(r.alergi),
      Preferensi.pecahDaftar(r.jenis_diet),
      [],
      Preferensi.pecahDaftar(r.bahan_tidak_disukai)
    );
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
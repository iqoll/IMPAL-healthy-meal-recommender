// Tipe data untuk halaman Meals

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// Asal makanan: dicatat sendiri atau dari rekomendasi chat AI
export type MealSource = 'manual' | 'ai';

export interface MealEntry {
  id: string;
  date: string;     // YYYY-MM-DD
  name: string;
  calories: number; // Kcal
  protein: number;  // gram
  carbs: number;    // gram
  fats: number;     // gram
  type: MealType;
}

// Data makanan yang belum tersimpan (id & tanggal ditentukan saat disimpan)
export type MealInput = Omit<MealEntry, 'id' | 'date'>;

export interface MacroNutrient {
  label: string;
  current: number; // gram
  target: number;  // gram
}

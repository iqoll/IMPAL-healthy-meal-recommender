// Tipe data untuk halaman Meals (juga dipakai Calendar & Home)

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// Satu makanan yang dicatat pada suatu tanggal (gizi sudah dikali porsi)
export interface MealEntry {
  id: string;
  menuId: string;
  name: string;
  type: MealType;
  portion: number;
  calories: number; // Kcal
  protein: number;  // gram
  carbs: number;    // gram
  fats: number;     // gram
}

// Target gizi harian (dari Personal Details; isDefault = belum diisi, pakai 2000 kcal)
export interface DailyGoal {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  isDefault: boolean;
}

export interface MacroNutrient {
  label: string;
  current: number; // gram
  target: number;  // gram
}

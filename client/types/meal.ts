// Tipe data untuk halaman Meals (juga dipakai Calendar & Home)

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// Gizi satu porsi makanan
export interface PortionNutrition {
  calories: number; // Kcal
  protein: number;  // gram
  carbs: number;    // gram
  fats: number;     // gram
}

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
  perPortion: PortionNutrition; // dipakai form edit
}

// Isian form edit makanan (gizi per porsi)
export interface MealEdit extends PortionNutrition {
  name: string;
  type: MealType;
  portion: number;
}

// Asal makanan: dicatat sendiri atau dari rekomendasi chat AI
export type MealSource = 'manual' | 'ai';

// Target gizi harian. source:
//   manual  = diisi pengguna (Personal Details atau pop up Edit Calories & Nutrients)
//   auto    = dihitung server dari profil (berat, tinggi, usia, gender, Activity Level)
//   default = profil belum lengkap, pakai 2000 kcal (isDefault = true)
export type DailyGoalSource = 'manual' | 'auto' | 'default';

export interface DailyGoal {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  isDefault: boolean;
  source: DailyGoalSource;
}

export interface MacroNutrient {
  label: string;
  current: number; // gram
  target: number;  // gram
}

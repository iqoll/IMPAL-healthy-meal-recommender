// Tipe data untuk halaman Meals

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealEntry {
  id: string;
  name: string;
  calories: number; // Kcal
  type: MealType;
}

export interface MacroNutrient {
  label: string;
  current: number; // gram
  target: number;  // gram
}

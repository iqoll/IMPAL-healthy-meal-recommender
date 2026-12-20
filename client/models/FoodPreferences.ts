// Preferensi makanan pengguna (pop up Food Preferences di Profile).
//   - Diets & Cuisines : dipilih dari chip (boleh lebih dari satu)
//   - Disliked Ingredients & Allergens : diketik bebas, dipisah koma ("Udang, Kacang tanah")

export type PreferenceCategory = 'diets' | 'cuisines';
export type PreferenceTextField = 'dislikedIngredients' | 'allergens';

export interface FoodPreferencesData {
  diets: string[];
  cuisines: string[];
  dislikedIngredients: string[];
  allergens: string[];
}

export const FOOD_OPTIONS: Record<PreferenceCategory, string[]> = {
  diets: ['Mediterranean', 'Keto', 'Paleo', 'Vegan', 'Low-carb', 'Gluten-free', 'Raw', 'Lactose-free'],
  cuisines: ['Indonesian', 'French', 'Japanese', 'Thai', 'Mexican', 'Indian', 'Greek', 'Korean'],
};

export class FoodPreferences {
  private constructor(private readonly data: FoodPreferencesData) {}

  static empty(): FoodPreferences {
    return FoodPreferences.from(null);
  }

  static from(data?: Partial<FoodPreferencesData> | null): FoodPreferences {
    return new FoodPreferences({
      diets: [...(data?.diets ?? [])],
      cuisines: [...(data?.cuisines ?? [])],
      dislikedIngredients: FoodPreferences.cleanList(data?.dislikedIngredients ?? []),
      allergens: FoodPreferences.cleanList(data?.allergens ?? []),
    });
  }

  // "Udang, kacang tanah,, udang " -> ["Udang", "kacang tanah"] (trim, buang kosong & duplikat)
  static parseList(text: string): string[] {
    return FoodPreferences.cleanList(text.split(','));
  }

  private static cleanList(items: string[]): string[] {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const item of items) {
      const value = item.trim();
      const key = value.toLowerCase();
      if (value && !seen.has(key)) {
        seen.add(key);
        result.push(value);
      }
    }
    return result;
  }

  isSelected(category: PreferenceCategory, value: string): boolean {
    return this.data[category].includes(value);
  }

  // Immutable: return instance baru supaya React mendeteksi perubahan state
  toggle(category: PreferenceCategory, value: string): FoodPreferences {
    const current = this.data[category];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    return new FoodPreferences({ ...this.data, [category]: next });
  }

  // Isi kotak teks: daftar digabung lagi dengan koma
  textOf(field: PreferenceTextField): string {
    return this.data[field].join(', ');
  }

  withText(field: PreferenceTextField, text: string): FoodPreferences {
    return new FoodPreferences({ ...this.data, [field]: FoodPreferences.parseList(text) });
  }

  toJSON(): FoodPreferencesData {
    return {
      diets: [...this.data.diets],
      cuisines: [...this.data.cuisines],
      dislikedIngredients: [...this.data.dislikedIngredients],
      allergens: [...this.data.allergens],
    };
  }
}
export default FoodPreferences;

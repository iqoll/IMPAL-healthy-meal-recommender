export type PreferenceCategory = 'diets' | 'cuisines' | 'ingredients';

export interface FoodPreferencesData {
  diets: string[];
  cuisines: string[];
  ingredients: string[];
}

export const FOOD_OPTIONS: Record<PreferenceCategory, string[]> = {
  diets: ['Mediterranean', 'Keto', 'Paleo', 'Vegan', 'Low-carb', 'Gluten-free', 'Raw', 'Lactose-free'],
  cuisines: ['Indonesian', 'French', 'Japanese', 'Thai', 'Mexican', 'Indian', 'Greek', 'Korean'],
  ingredients: ['Egg', 'Rice', 'Spinach'],
};

export class FoodPreferences {
  private constructor(private readonly data: FoodPreferencesData) {}

  static empty(): FoodPreferences {
    return new FoodPreferences({ diets: [], cuisines: [], ingredients: [] });
  }

  static from(data?: Partial<FoodPreferencesData> | null): FoodPreferences {
    return new FoodPreferences({
      diets: [...(data?.diets ?? [])],
      cuisines: [...(data?.cuisines ?? [])],
      ingredients: [...(data?.ingredients ?? [])],
    });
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

  toJSON(): FoodPreferencesData {
    return {
      diets: [...this.data.diets],
      cuisines: [...this.data.cuisines],
      ingredients: [...this.data.ingredients],
    };
  }
}
export default FoodPreferences;
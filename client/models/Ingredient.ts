// models/Ingredient.ts
// Model OOP untuk bahan makanan milik pengguna (fitur Ingredients).
// Aturan data (format tampilan, validasi, konversi form <-> model, urutan) ada di sini.

export const INGREDIENT_CATEGORIES = [
  'Meat', 'Veggies', 'Grains', 'Dairy', 'Fats',
  'Nuts', 'Fruits', 'Herbs & Spices', 'Seafood',
  'Condiments & Sauces', 'Sweets & Desserts',
  'Beverages', 'Other',
] as const;
export type IngredientCategory = (typeof INGREDIENT_CATEGORIES)[number];

export const INGREDIENT_UNITS = ['g', 'kg', 'pcs'] as const;
export type IngredientUnit = (typeof INGREDIENT_UNITS)[number];

export const INGREDIENT_SORTS = ['Newest', 'Name A-Z', 'Expiring soon'] as const;
export type IngredientSort = (typeof INGREDIENT_SORTS)[number];

// Mengikuti kolom bahan_makanan.nama_bahan (varchar 100) & jumlah (decimal 8,2)
export const MAX_NAME_LENGTH = 100;
const MAX_QUANTITY = 100000;

export interface IngredientData {
  id: string;
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: IngredientUnit;
  addedAt: Date;
  expiryDate: Date | null;
}

// Representasi data saat diisi di form
export interface IngredientFormData {
  name: string;
  category: IngredientCategory | null;
  quantity: string;
  unit: IngredientUnit;
  expiryDate: Date | null;
}

export type IngredientErrors = Partial<Record<keyof IngredientFormData, string>>;

export type IngredientValidation =
  | { ingredient: Ingredient; errors: null }
  | { ingredient: null; errors: IngredientErrors };

export default class Ingredient {
  private readonly data: Readonly<IngredientData>;

  constructor(data: IngredientData) {
    this.data = { ...data };
  }

  // ---------- Getter ----------
  get id(): string { return this.data.id; }
  get name(): string { return this.data.name; }
  get category(): IngredientCategory { return this.data.category; }
  get quantity(): number { return this.data.quantity; }
  get unit(): IngredientUnit { return this.data.unit; }
  get addedAt(): Date { return this.data.addedAt; }
  get expiryDate(): Date | null { return this.data.expiryDate; }

  // ---------- Format tampilan ----------
  get quantityLabel(): string { return `${this.quantity} ${this.unit}`; }

  // Contoh: "Added 25 Nov"
  get addedLabel(): string {
    return `Added ${this.addedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
  }

  // ---------- Konversi ----------
  static emptyForm(): IngredientFormData {
    return { name: '', category: null, quantity: '', unit: 'g', expiryDate: null };
  }

  toForm(): IngredientFormData {
    return {
      name: this.name,
      category: this.category,
      quantity: String(this.quantity),
      unit: this.unit,
      expiryDate: this.expiryDate,
    };
  }

  // Validasi form lalu bangun Ingredient. Saat edit, kirim `current` agar id & tanggal ditambahkan tetap sama.
  static fromForm(form: IngredientFormData, current?: Ingredient | null): IngredientValidation {
    const errors: IngredientErrors = {};

    const name = form.name.trim();
    const quantityText = form.quantity.trim().replace(',', '.');
    const quantity = quantityText === '' ? NaN : Math.round(Number(quantityText) * 100) / 100;

    if (!name) errors.name = 'Ingredient name is required';
    if (!form.category) errors.category = 'Choose a category';
    if (!(quantity > 0 && quantity <= MAX_QUANTITY)) errors.quantity = `Must be 0.01–${MAX_QUANTITY}`;

    if (!form.category || Object.keys(errors).length > 0) {
      return { ingredient: null, errors };
    }

    return {
      ingredient: new Ingredient({
        id: current?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        category: form.category,
        quantity,
        unit: form.unit,
        addedAt: current?.addedAt ?? new Date(),
        expiryDate: form.expiryDate,
      }),
      errors: null,
    };
  }

  // ---------- Urutan daftar ----------
  static sort(list: Ingredient[], by: IngredientSort): Ingredient[] {
    const time = (date: Date | null) => date?.getTime() ?? Infinity; // Tanpa tanggal kedaluwarsa: paling akhir
    return [...list].sort((a, b) => {
      if (by === 'Name A-Z') return a.name.localeCompare(b.name);
      if (by === 'Expiring soon' && time(a.expiryDate) !== time(b.expiryDate)) {
        return time(a.expiryDate) < time(b.expiryDate) ? -1 : 1;
      }
      return b.addedAt.getTime() - a.addedAt.getTime();
    });
  }
}

// Data contoh, nanti diganti dari API
const daysFromNow = (days: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
};

export const SAMPLE_INGREDIENTS: Ingredient[] = [
  new Ingredient({ id: 's1', name: 'Dada Ayam', category: 'Meat', quantity: 500, unit: 'g', addedAt: daysFromNow(0), expiryDate: daysFromNow(2) }),
  new Ingredient({ id: 's2', name: 'Bayam', category: 'Veggies', quantity: 300, unit: 'g', addedAt: daysFromNow(-3), expiryDate: daysFromNow(1) }),
  new Ingredient({ id: 's3', name: 'Telur Ayam', category: 'Other', quantity: 1000, unit: 'g', addedAt: daysFromNow(-3), expiryDate: null }),
  new Ingredient({ id: 's4', name: 'Roti Gandum', category: 'Grains', quantity: 500, unit: 'g', addedAt: daysFromNow(-3), expiryDate: daysFromNow(5) }),
];

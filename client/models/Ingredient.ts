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

// Data lama di database bisa belum punya kategori, atau memakai satuan lain (mis. "ikat").
// Data itu tetap ditampilkan; saat diedit, pengguna diminta memilih kategori & satuan yang tersedia.
export interface IngredientData {
  id: string;
  name: string;
  category: IngredientCategory | null;
  quantity: number;
  unit: string;
  addedAt: Date;
  expiryDate: Date | null;
}

// Bentuk data dari backend (GET /api/ingredients)
export interface IngredientJSON {
  id: string;
  name: string;
  category: string | null;
  quantity: number;
  unit: string;
  addedAt: string;            // ISO
  expiryDate: string | null;  // YYYY-MM-DD
}

// Bentuk data yang dikirim ke backend (POST / PUT)
export interface IngredientPayload {
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: IngredientUnit;
  expiryDate: string | null;  // YYYY-MM-DD
}

// Representasi data saat diisi di form
export interface IngredientFormData {
  name: string;
  category: IngredientCategory | null;
  quantity: string;
  unit: IngredientUnit | null;
  expiryDate: Date | null;
}

const isCategory = (value: unknown): value is IngredientCategory =>
  INGREDIENT_CATEGORIES.includes(value as IngredientCategory);
const isUnit = (value: unknown): value is IngredientUnit => INGREDIENT_UNITS.includes(value as IngredientUnit);

const pad = (n: number) => String(n).padStart(2, '0');
// Tanggal tanpa jam dikirim sebagai YYYY-MM-DD menurut waktu lokal, agar tidak bergeser karena zona waktu
const toDateKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const fromDateKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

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
  get category(): IngredientCategory | null { return this.data.category; }
  get quantity(): number { return this.data.quantity; }
  get unit(): string { return this.data.unit; }
  get addedAt(): Date { return this.data.addedAt; }
  get expiryDate(): Date | null { return this.data.expiryDate; }

  // ---------- Format tampilan ----------
  get quantityLabel(): string { return `${this.quantity} ${this.unit}`.trim(); }
  get categoryLabel(): string { return this.category ?? 'No category'; }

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
      unit: isUnit(this.unit) ? this.unit : null,
      expiryDate: this.expiryDate,
    };
  }

  static fromJSON(json: IngredientJSON): Ingredient {
    return new Ingredient({
      id: String(json.id),
      name: json.name,
      category: isCategory(json.category) ? json.category : null,
      quantity: Number(json.quantity) || 0,
      unit: json.unit ?? '',
      addedAt: new Date(json.addedAt),
      expiryDate: json.expiryDate ? fromDateKey(json.expiryDate) : null,
    });
  }

  // Hanya dipanggil untuk data yang sudah lolos fromForm (kategori & satuan pasti valid)
  toPayload(): IngredientPayload {
    return {
      name: this.name,
      category: this.category as IngredientCategory,
      quantity: this.quantity,
      unit: this.unit as IngredientUnit,
      expiryDate: this.expiryDate ? toDateKey(this.expiryDate) : null,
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
    if (!form.unit) errors.unit = 'Choose a unit';

    if (!form.category || !form.unit || Object.keys(errors).length > 0) {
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

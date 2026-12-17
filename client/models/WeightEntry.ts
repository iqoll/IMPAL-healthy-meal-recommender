export interface WeightEntryProps {
  date: Date;
  weightKg: number;
}

/**
 * Model satu catatan berat badan (1 tanggal = 1 berat).
 * Semua aturan validasi ada di sini, bukan di komponen UI.
 */
export default class WeightEntry {
  static readonly MIN_KG = 30;
  static readonly MAX_KG = 200;
  static readonly STEP_KG = 0.1;

  readonly date: Date;
  readonly weightKg: number;

  constructor({ date, weightKg }: WeightEntryProps) {
    this.date = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    this.weightKg = WeightEntry.normalize(weightKg);
  }

  /** Clamp ke range valid dan bulatkan ke 1 desimal. */
  static normalize(value: number): number {
    const clamped = Math.min(WeightEntry.MAX_KG, Math.max(WeightEntry.MIN_KG, value));
    return Math.round(clamped * 10) / 10;
  }

  /** Format tanggal lokal YYYY-MM-DD (aman untuk dikirim ke API). */
  get dateKey(): string {
    const m = String(this.date.getMonth() + 1).padStart(2, '0');
    const d = String(this.date.getDate()).padStart(2, '0');
    return `${this.date.getFullYear()}-${m}-${d}`;
  }

  get formatted(): string {
    return this.weightKg.toFixed(1);
  }

  withWeight(weightKg: number): WeightEntry {
    return new WeightEntry({ date: this.date, weightKg });
  }

  withDate(date: Date): WeightEntry {
    return new WeightEntry({ date, weightKg: this.weightKg });
  }
}
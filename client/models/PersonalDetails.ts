// models/PersonalDetails.ts
// Model OOP untuk data "Personal Details".
// Semua aturan data (format tampilan, validasi, konversi form <-> model) ada di sini,
// jadi UI cukup memanggil method-nya dan tidak perlu tahu aturan bisnisnya.

export interface PersonalDetailsData {
  fullName: string;
  email: string;
  phoneNumber: string;
  caloriesGoal: number; // kcal
  weightKg: number;     // kg
  heightCm: number;     // cm
}

// Representasi data saat diedit di TextInput (semuanya string).
export type PersonalDetailsForm = {
  [K in keyof PersonalDetailsData]: string;
};

export type FieldErrors = Partial<Record<keyof PersonalDetailsForm, string>>;

export type ValidationResult =
  | { details: PersonalDetails; errors: null }
  | { details: null; errors: FieldErrors };

export default class PersonalDetails {
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  private static readonly PHONE_REGEX = /^\+?[0-9 ()-]{8,18}$/;

  private readonly data: Readonly<PersonalDetailsData>;

  constructor(data: PersonalDetailsData) {
    this.data = { ...data };
  }

  // ---------- Getter ----------
  get fullName(): string { return this.data.fullName; }
  get email(): string { return this.data.email; }
  get phoneNumber(): string { return this.data.phoneNumber; }
  get caloriesGoal(): number { return this.data.caloriesGoal; }
  get weightKg(): number { return this.data.weightKg; }
  get heightCm(): number { return this.data.heightCm; }

  // ---------- Format tampilan ----------
  get caloriesGoalLabel(): string { return `${this.caloriesGoal} kcal`; }
  get weightLabel(): string { return `${this.weightKg}kg`; }
  get heightLabel(): string { return `${this.heightCm}cm`; }

  // ---------- Immutable update ----------
  with(changes: Partial<PersonalDetailsData>): PersonalDetails {
    return new PersonalDetails({ ...this.data, ...changes });
  }

  // ---------- Konversi ----------
  toForm(): PersonalDetailsForm {
    return {
      fullName: this.fullName,
      email: this.email,
      phoneNumber: this.phoneNumber,
      caloriesGoal: String(this.caloriesGoal),
      weightKg: String(this.weightKg),
      heightCm: String(this.heightCm),
    };
  }

  toJSON(): PersonalDetailsData {
    return { ...this.data };
  }

  static fromJSON(json: PersonalDetailsData): PersonalDetails {
    return new PersonalDetails(json);
  }

  // Validasi form lalu bangun objek PersonalDetails baru kalau valid.
  static fromForm(form: PersonalDetailsForm): ValidationResult {
    const errors: FieldErrors = {};

    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const phoneNumber = form.phoneNumber.trim();
    const caloriesGoal = PersonalDetails.parseNumber(form.caloriesGoal);
    const weightKg = PersonalDetails.parseNumber(form.weightKg);
    const heightCm = PersonalDetails.parseNumber(form.heightCm);

    if (!fullName) errors.fullName = 'Full name is required';
    if (!PersonalDetails.EMAIL_REGEX.test(email)) errors.email = 'Invalid email address';
    if (!PersonalDetails.PHONE_REGEX.test(phoneNumber)) errors.phoneNumber = 'Invalid phone number';
    if (!PersonalDetails.inRange(caloriesGoal, 500, 10000)) errors.caloriesGoal = 'Must be 500–10000 kcal';
    if (!PersonalDetails.inRange(weightKg, 20, 300)) errors.weightKg = 'Must be 20–300 kg';
    if (!PersonalDetails.inRange(heightCm, 50, 250)) errors.heightCm = 'Must be 50–250 cm';

    if (Object.keys(errors).length > 0) {
      return { details: null, errors };
    }

    return {
      details: new PersonalDetails({
        fullName,
        email,
        phoneNumber,
        caloriesGoal: Math.round(caloriesGoal),
        weightKg,
        heightCm,
      }),
      errors: null,
    };
  }

  // ---------- Helper privat ----------
  private static parseNumber(text: string): number {
    const cleaned = text.trim().replace(',', '.');
    return cleaned === '' ? NaN : Number(cleaned);
  }

  private static inRange(value: number, min: number, max: number): boolean {
    return Number.isFinite(value) && value >= min && value <= max;
  }
}
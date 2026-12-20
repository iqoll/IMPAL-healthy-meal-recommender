// models/PersonalDetails.ts
// Model OOP untuk data "Personal Details".
// Semua aturan data (format tampilan, validasi, konversi form <-> model) ada di sini,
// jadi UI cukup memanggil method-nya dan tidak perlu tahu aturan bisnisnya.

// Nomor HP, target kalori, berat, dan tinggi boleh kosong (akun baru belum mengisinya)
export interface PersonalDetailsData {
  fullName: string;
  email: string;
  phoneNumber: string;          // '' = belum diisi
  caloriesGoal: number | null;  // kcal
  weightKg: number | null;      // kg
  heightCm: number | null;      // cm
}

// Bentuk data dari / ke backend (GET & PUT /api/profile)
export interface PersonalDetailsJSON extends Omit<PersonalDetailsData, 'phoneNumber'> {
  phoneNumber: string | null;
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
  get caloriesGoal(): number | null { return this.data.caloriesGoal; }
  get weightKg(): number | null { return this.data.weightKg; }
  get heightCm(): number | null { return this.data.heightCm; }

  // ---------- Format tampilan ----------
  private static readonly EMPTY_LABEL = '-';
  get phoneLabel(): string { return this.phoneNumber || PersonalDetails.EMPTY_LABEL; }
  get caloriesGoalLabel(): string { return this.caloriesGoal === null ? PersonalDetails.EMPTY_LABEL : `${this.caloriesGoal} kcal`; }
  get weightLabel(): string { return this.weightKg === null ? PersonalDetails.EMPTY_LABEL : `${this.weightKg}kg`; }
  get heightLabel(): string { return this.heightCm === null ? PersonalDetails.EMPTY_LABEL : `${this.heightCm}cm`; }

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
      caloriesGoal: this.caloriesGoal === null ? '' : String(this.caloriesGoal),
      weightKg: this.weightKg === null ? '' : String(this.weightKg),
      heightCm: this.heightCm === null ? '' : String(this.heightCm),
    };
  }

  toJSON(): PersonalDetailsJSON {
    return { ...this.data, phoneNumber: this.phoneNumber || null };
  }

  static fromJSON(json: PersonalDetailsJSON): PersonalDetails {
    return new PersonalDetails({ ...json, phoneNumber: json.phoneNumber ?? '' });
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
    // Kolom selain nama & email boleh dikosongkan
    if (phoneNumber && !PersonalDetails.PHONE_REGEX.test(phoneNumber)) errors.phoneNumber = 'Invalid phone number';
    if (!PersonalDetails.emptyOrInRange(caloriesGoal, 500, 10000)) errors.caloriesGoal = 'Must be 500–10000 kcal';
    if (!PersonalDetails.emptyOrInRange(weightKg, 20, 300)) errors.weightKg = 'Must be 20–300 kg';
    if (!PersonalDetails.emptyOrInRange(heightCm, 50, 250)) errors.heightCm = 'Must be 50–250 cm';

    if (Object.keys(errors).length > 0) {
      return { details: null, errors };
    }

    return {
      details: new PersonalDetails({
        fullName,
        email,
        phoneNumber,
        caloriesGoal: caloriesGoal === null ? null : Math.round(caloriesGoal),
        weightKg,
        heightCm,
      }),
      errors: null,
    };
  }

  // ---------- Helper privat ----------
  // '' -> null (kosong), teks bukan angka -> NaN (tidak valid)
  private static parseNumber(text: string): number | null {
    const cleaned = text.trim().replace(',', '.');
    return cleaned === '' ? null : Number(cleaned);
  }

  private static emptyOrInRange(value: number | null, min: number, max: number): boolean {
    return value === null || (Number.isFinite(value) && value >= min && value <= max);
  }
}
// models/PersonalDetails.ts
// Model OOP untuk data "Personal Details".
// Semua aturan data (format tampilan, validasi, konversi form <-> model) ada di sini,
// jadi UI cukup memanggil method-nya dan tidak perlu tahu aturan bisnisnya.

export type ActivityLevel = 'low' | 'medium' | 'high';
// Disimpan server sebagai 'Pria' / 'Wanita' (lihat server/routes/profile.ts)
export type Gender = 'male' | 'female';

// Kolom selain nama & email boleh kosong (akun baru belum mengisinya)
export interface PersonalDetailsData {
  fullName: string;
  email: string;
  phoneNumber: string;                  // '' = belum diisi
  age: number | null;                   // yrs
  gender: Gender | null;                // null = belum diisi
  caloriesGoal: number | null;          // kcal, diisi sendiri; null = pakai target otomatis
  caloriesGoalAuto: number | null;      // kcal, dihitung server dari profil (hanya dibaca)
  weightKg: number | null;              // kg
  heightCm: number | null;              // cm
  dietGoal: string;                     // '' = belum diisi
  activityLevel: ActivityLevel | null;  // null = belum diisi
}

// Bentuk data dari / ke backend (GET & PUT /api/profile). caloriesGoalAuto hanya dikirim server.
export interface PersonalDetailsJSON
  extends Omit<PersonalDetailsData, 'phoneNumber' | 'dietGoal' | 'caloriesGoalAuto'> {
  phoneNumber: string | null;
  dietGoal: string | null;
  caloriesGoalAuto?: number | null;
}

// Representasi data saat diedit di form (semuanya string). caloriesGoalAuto tidak bisa diedit.
export type PersonalDetailsForm = {
  [K in Exclude<keyof PersonalDetailsData, 'caloriesGoalAuto'>]: string;
};

export type FieldErrors = Partial<Record<keyof PersonalDetailsForm, string>>;

export type ValidationResult =
  | { details: PersonalDetails; errors: null }
  | { details: null; errors: FieldErrors };

export default class PersonalDetails {
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  private static readonly PHONE_REGEX = /^\+?[0-9 ()-]{8,18}$/;
  private static readonly VALID_ACTIVITY_LEVELS: readonly ActivityLevel[] = [
    'low',
    'medium',
    'high',
  ];
  private static readonly ACTIVITY_LABELS: Record<ActivityLevel, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  };
  private static readonly VALID_GENDERS: readonly Gender[] = ['male', 'female'];
  private static readonly GENDER_LABELS: Record<Gender, string> = {
    male: 'Male',
    female: 'Female',
  };

  private readonly data: Readonly<PersonalDetailsData>;

  constructor(data: PersonalDetailsData) {
    this.data = { ...data };
  }

  // ---------- Getter ----------
  get fullName(): string { return this.data.fullName; }
  get email(): string { return this.data.email; }
  get phoneNumber(): string { return this.data.phoneNumber; }
  get age(): number | null { return this.data.age; }
  get gender(): Gender | null { return this.data.gender; }
  get caloriesGoal(): number | null { return this.data.caloriesGoal; }
  get caloriesGoalAuto(): number | null { return this.data.caloriesGoalAuto; }
  get weightKg(): number | null { return this.data.weightKg; }
  get heightCm(): number | null { return this.data.heightCm; }
  get dietGoal(): string { return this.data.dietGoal; }
  get activityLevel(): ActivityLevel | null { return this.data.activityLevel; }

  // ---------- Format tampilan ----------
  private static readonly EMPTY_LABEL = '-';
  get phoneLabel(): string { return this.phoneNumber || PersonalDetails.EMPTY_LABEL; }
  get ageLabel(): string { return this.age === null ? PersonalDetails.EMPTY_LABEL : `${this.age} yrs`; }
  get genderLabel(): string {
    return this.gender === null
      ? PersonalDetails.EMPTY_LABEL
      : PersonalDetails.GENDER_LABELS[this.gender];
  }
  // Calories Goal kosong = target otomatis dari profil (jika profilnya sudah lengkap)
  get caloriesGoalLabel(): string {
    if (this.caloriesGoal !== null) return `${this.caloriesGoal} kcal`;
    if (this.caloriesGoalAuto !== null) return `${this.caloriesGoalAuto} kcal (auto)`;
    return PersonalDetails.EMPTY_LABEL;
  }
  get weightLabel(): string { return this.weightKg === null ? PersonalDetails.EMPTY_LABEL : `${this.weightKg}kg`; }
  get heightLabel(): string { return this.heightCm === null ? PersonalDetails.EMPTY_LABEL : `${this.heightCm}cm`; }
  get dietGoalLabel(): string { return this.dietGoal || PersonalDetails.EMPTY_LABEL; }
  get activityLevelLabel(): string {
    return this.activityLevel === null
      ? PersonalDetails.EMPTY_LABEL
      : PersonalDetails.ACTIVITY_LABELS[this.activityLevel];
  }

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
      age: this.age === null ? '' : String(this.age),
      gender: this.gender ?? '',
      caloriesGoal: this.caloriesGoal === null ? '' : String(this.caloriesGoal),
      weightKg: this.weightKg === null ? '' : String(this.weightKg),
      heightCm: this.heightCm === null ? '' : String(this.heightCm),
      dietGoal: this.dietGoal,
      activityLevel: this.activityLevel ?? '',
    };
  }

  toJSON(): PersonalDetailsJSON {
    const json: PersonalDetailsJSON = {
      ...this.data,
      phoneNumber: this.phoneNumber || null,
      dietGoal: this.dietGoal || null,
    };
    delete json.caloriesGoalAuto; // dihitung server, tidak dikirim
    return json;
  }

  static fromJSON(json: PersonalDetailsJSON): PersonalDetails {
    return new PersonalDetails({
      ...json,
      phoneNumber: json.phoneNumber ?? '',
      age: json.age ?? null,
      gender: json.gender ?? null,
      caloriesGoal: json.caloriesGoal ?? null,
      caloriesGoalAuto: json.caloriesGoalAuto ?? null,
      weightKg: json.weightKg ?? null,
      heightCm: json.heightCm ?? null,
      dietGoal: json.dietGoal ?? '',
      activityLevel: json.activityLevel ?? null,
    });
  }

  // Validasi form lalu bangun objek PersonalDetails baru kalau valid.
  static fromForm(form: PersonalDetailsForm): ValidationResult {
    const errors: FieldErrors = {};

    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const phoneNumber = form.phoneNumber.trim();
    const age = PersonalDetails.parseNumber(form.age);
    const caloriesGoal = PersonalDetails.parseNumber(form.caloriesGoal);
    const weightKg = PersonalDetails.parseNumber(form.weightKg);
    const heightCm = PersonalDetails.parseNumber(form.heightCm);
    const dietGoal = form.dietGoal.trim();
    const rawActivity = form.activityLevel.trim();
    const rawGender = form.gender.trim();

    if (!fullName) errors.fullName = 'Full name is required';
    if (!PersonalDetails.EMAIL_REGEX.test(email)) errors.email = 'Invalid email address';

    // Kolom selain nama & email boleh dikosongkan
    if (phoneNumber && !PersonalDetails.PHONE_REGEX.test(phoneNumber)) {
      errors.phoneNumber = 'Invalid phone number';
    }
    if (age !== null && (!Number.isInteger(age) || age < 10 || age > 120)) {
      errors.age = 'Must be 10–120 yrs';
    }
    if (!PersonalDetails.emptyOrInRange(caloriesGoal, 500, 10000)) {
      errors.caloriesGoal = 'Must be 500–10000 kcal';
    }
    if (!PersonalDetails.emptyOrInRange(weightKg, 20, 300)) {
      errors.weightKg = 'Must be 20–300 kg';
    }
    if (!PersonalDetails.emptyOrInRange(heightCm, 50, 250)) {
      errors.heightCm = 'Must be 50–250 cm';
    }
    // Sama dengan panjang kolom profil.tujuan di database
    if (dietGoal.length > 30) {
      errors.dietGoal = 'Max 30 characters';
    }

    const activityLevel = rawActivity === '' ? null : (rawActivity as ActivityLevel);
    if (
      activityLevel !== null &&
      !PersonalDetails.VALID_ACTIVITY_LEVELS.includes(activityLevel)
    ) {
      errors.activityLevel = 'Invalid activity level';
    }

    // Hanya 'male' / 'female' / kosong. Nilai lain tidak boleh lolos, karena server
    // menghitung BMR dengan rumus wanita untuk jenis kelamin apa pun selain pria.
    const gender = rawGender === '' ? null : (rawGender as Gender);
    if (gender !== null && !PersonalDetails.VALID_GENDERS.includes(gender)) {
      errors.gender = 'Invalid gender';
    }

    if (Object.keys(errors).length > 0) {
      return { details: null, errors };
    }

    return {
      details: new PersonalDetails({
        fullName,
        email,
        phoneNumber,
        age,
        gender,
        caloriesGoal: caloriesGoal === null ? null : Math.round(caloriesGoal),
        caloriesGoalAuto: null, // diisi lagi dari balasan server setelah disimpan
        weightKg,
        heightCm,
        dietGoal,
        activityLevel,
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
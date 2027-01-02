// models/Onboarding.ts
// Aturan data onboarding (layar yang tampil sekali setelah akun baru memverifikasi email).
// Semua isian boleh dilewati; yang dilewati tidak mengubah data di server.
import { FoodPreferences, FoodPreferencesData, PreferenceTextField } from '@/models/FoodPreferences';
import type { Gender, PersonalDetailsJSON } from '@/models/PersonalDetails';

// Teks inilah yang disimpan sebagai Diet Goal di Personal Details
export const GOALS = ['Lose Weight', 'Maintain Weight', 'Gain Weight', 'Build Muscle'] as const;
export type Goal = (typeof GOALS)[number];

// Isian form, semuanya masih berupa teks yang diketik pengguna
export interface BodyForm {
  birthday: string; // DD/MM/YYYY
  heightCm: string;
  weightKg: string;
}

// Diketik bebas, dipisah koma ("Udang, Kacang tanah")
export type FoodTexts = Record<PreferenceTextField, string>;

export interface OnboardingForm extends BodyForm, FoodTexts {
  goal: Goal | null;
  gender: Gender | null;
  food: FoodPreferences; // Hanya pilihan diets & cuisines
}

export type BodyErrors = Partial<Record<keyof BodyForm, string>>;
export type FoodTextErrors = Partial<FoodTexts>;

export const EMPTY_BODY: BodyForm = { birthday: '', heightCm: '', weightKg: '' };
export const EMPTY_FOOD_TEXTS: FoodTexts = { allergens: '', dislikedIngredients: '' };
export const EMPTY_FORM: OnboardingForm = {
  ...EMPTY_BODY,
  ...EMPTY_FOOD_TEXTS,
  goal: null,
  gender: null,
  food: FoodPreferences.empty(),
};

// Rentang sama dengan Personal Details (models/PersonalDetails.ts dan server/routes/profile.ts)
const AGE = { min: 10, max: 120 };
const HEIGHT = { min: 50, max: 250 };
const WEIGHT = { min: 20, max: 300 };

// Garis miring ditambahkan otomatis saat mengetik: "28051996" -> "28/05/1996"
export function formatBirthday(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

// Hanya tanggal yang benar-benar ada di kalender; selain itu null (mis. 31/02/2000)
export function parseBirthday(text: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  const exists = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return exists ? date : null;
}

// Usia dalam tahun penuh: baru bertambah saat ulang tahunnya tiba
export function ageFrom(birthday: Date, today: Date = new Date()): number {
  const hadBirthday =
    today.getMonth() > birthday.getMonth() ||
    (today.getMonth() === birthday.getMonth() && today.getDate() >= birthday.getDate());
  return today.getFullYear() - birthday.getFullYear() - (hadBirthday ? 0 : 1);
}

// Koma boleh dipakai sebagai desimal: "60,5" -> 60.5
const toNumber = (text: string) => (text.trim() === '' ? NaN : Number(text.trim().replace(',', '.')));
const inRange = (value: number, { min, max }: { min: number; max: number }) => value >= min && value <= max;

export function validateBody(form: BodyForm, today: Date = new Date()): BodyErrors {
  const errors: BodyErrors = {};

  const birthday = parseBirthday(form.birthday);
  if (!birthday) errors.birthday = 'Enter a valid date (DD/MM/YYYY)';
  else if (!inRange(ageFrom(birthday, today), AGE)) errors.birthday = `Age must be ${AGE.min}–${AGE.max} yrs`;

  if (!inRange(toNumber(form.heightCm), HEIGHT)) errors.heightCm = `Must be ${HEIGHT.min}–${HEIGHT.max} cm`;
  if (!inRange(toNumber(form.weightKg), WEIGHT)) errors.weightKg = `Must be ${WEIGHT.min}–${WEIGHT.max} kg`;

  return errors;
}

// Bagian profil yang diubah. Database menyimpan usia, bukan tanggal lahir.
export function toProfileChanges(form: OnboardingForm, today: Date = new Date()): Partial<PersonalDetailsJSON> {
  const changes: Partial<PersonalDetailsJSON> = {};
  const birthday = parseBirthday(form.birthday);
  if (birthday) changes.age = ageFrom(birthday, today);
  if (form.heightCm) changes.heightCm = toNumber(form.heightCm);
  if (form.weightKg) changes.weightKg = toNumber(form.weightKg);
  if (form.goal) changes.dietGoal = form.goal;
  if (form.gender) changes.gender = form.gender;
  return changes;
}

export function validateFoodTexts(form: FoodTexts): FoodTextErrors {
  const errors: FoodTextErrors = {};
  for (const key of ['allergens', 'dislikedIngredients'] as const) {
    const error = FoodPreferences.textError(form[key]);
    if (error) errors[key] = error;
  }
  return errors;
}

// Bagian Food Preferences yang diubah; daftar yang kosong tidak ikut dikirim
export function toFoodChanges(form: OnboardingForm): Partial<FoodPreferencesData> {
  const { diets, cuisines } = form.food.toJSON();
  const answers: FoodPreferencesData = {
    diets,
    cuisines,
    allergens: FoodPreferences.parseList(form.allergens),
    dislikedIngredients: FoodPreferences.parseList(form.dislikedIngredients),
  };
  return Object.fromEntries(Object.entries(answers).filter(([, items]) => items.length > 0));
}

export const hasAnswers = (form: OnboardingForm): boolean =>
  Object.keys(toProfileChanges(form)).length > 0 || Object.keys(toFoodChanges(form)).length > 0;

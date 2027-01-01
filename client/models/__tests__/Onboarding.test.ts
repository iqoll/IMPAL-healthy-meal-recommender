/// <reference types="jest" />
// Pengujian (unit test) untuk models/Onboarding.ts
import { ageFrom, EMPTY_FORM, formatBirthday, parseBirthday, toProfileChanges, validateBody } from '../Onboarding';

const HARI_INI = new Date(2027, 0, 1); // 1 Jan 2027
const valid = { birthday: '28/05/1996', heightCm: '178', weightKg: '60' };

describe('formatBirthday', () => {
  it.each([
    ['28', '28'],
    ['280', '28/0'],
    ['28051996', '28/05/1996'],
    ['28/05/19967', '28/05/1996'],
    ['28/', '28'], // menghapus tidak tertahan di garis miring
    ['ab', ''],
  ])('"%s" -> "%s"', (ketik, hasil) => expect(formatBirthday(ketik)).toBe(hasil));
});

describe('parseBirthday', () => {
  it('tanggal yang ada di kalender diterima, termasuk 29 Feb tahun kabisat', () => {
    expect(parseBirthday('28/05/1996')).toEqual(new Date(1996, 4, 28));
    expect(parseBirthday('29/02/2000')).toEqual(new Date(2000, 1, 29));
  });
  it.each(['31/02/2000', '29/02/2001', '00/01/2000', '01/13/2000', '1/1/2000', ''])('"%s" ditolak', (teks) =>
    expect(parseBirthday(teks)).toBeNull());
});

describe('ageFrom', () => {
  it('usia baru bertambah saat hari ulang tahun', () => {
    const lahir = new Date(1996, 4, 28);
    expect(ageFrom(lahir, new Date(2026, 4, 27))).toBe(29);
    expect(ageFrom(lahir, new Date(2026, 4, 28))).toBe(30);
  });
});

describe('validateBody', () => {
  it('isian benar: tidak ada error; koma boleh untuk desimal', () => {
    expect(validateBody(valid, HARI_INI)).toEqual({});
    expect(validateBody({ ...valid, weightKg: '60,5' }, HARI_INI)).toEqual({});
  });
  it('isian kosong: ketiganya error', () => {
    expect(Object.keys(validateBody(EMPTY_FORM, HARI_INI))).toEqual(['birthday', 'heightCm', 'weightKg']);
  });
  it('batas rentang usia, tinggi, dan berat', () => {
    expect(validateBody({ birthday: '01/01/2017', heightCm: '50', weightKg: '300' }, HARI_INI)).toEqual({});
    expect(Object.keys(validateBody({ birthday: '02/01/2017', heightCm: '49', weightKg: '301' }, HARI_INI)))
      .toEqual(['birthday', 'heightCm', 'weightKg']);
  });
  it('tanggal lahir di masa depan dan angka rusak ditolak', () => {
    expect(validateBody({ ...valid, birthday: '01/01/2030' }, HARI_INI).birthday).toBeDefined();
    expect(validateBody({ ...valid, heightCm: '1.7.8' }, HARI_INI).heightCm).toBeDefined();
  });
});

describe('toProfileChanges', () => {
  it('semua terisi: usia dihitung dari tanggal lahir', () => {
    expect(toProfileChanges({ ...valid, weightKg: '60,5', goal: 'Lose Weight', gender: 'male' }, HARI_INI))
      .toEqual({ age: 30, heightCm: 178, weightKg: 60.5, dietGoal: 'Lose Weight', gender: 'male' });
  });
  it('langkah yang dilewati tidak ikut dikirim', () => {
    expect(toProfileChanges(EMPTY_FORM, HARI_INI)).toEqual({});
    expect(toProfileChanges({ ...EMPTY_FORM, goal: 'Build Muscle' }, HARI_INI)).toEqual({ dietGoal: 'Build Muscle' });
  });
});

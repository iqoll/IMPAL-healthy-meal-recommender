/// <reference types="jest" />
// Pengujian kelas (unit test) untuk models/Ingredient.ts
// Setiap method diuji dengan data valid dan data yang seharusnya ditolak / ditangani khusus.
import Ingredient, {
  IngredientData,
  IngredientFormData,
  IngredientJSON,
} from '../Ingredient';

// Data contoh. Tanggal dibuat dengan new Date(tahun, bulan, tanggal) = waktu lokal.
const dataBayam = (): IngredientData => ({
  id: '7',
  name: 'Bayam',
  category: 'Veggies',
  quantity: 2,
  unit: 'kg',
  addedAt: new Date(2026, 10, 25, 9, 30),
  expiryDate: new Date(2026, 11, 25),
});

const formValid = (): IngredientFormData => ({
  name: '  Dada Ayam  ',
  category: 'Meat',
  quantity: '1,5',
  unit: 'kg',
  expiryDate: new Date(2026, 11, 24),
});

const bahan = (id: string, name: string, added: Date, expiry: Date | null) =>
  new Ingredient({ id, name, category: 'Other', quantity: 1, unit: 'pcs', addedAt: added, expiryDate: expiry });

describe('constructor & getter', () => {
  it('UT-01 data valid: semua getter mengembalikan nilai yang diberikan', () => {
    const data = dataBayam();
    const ing = new Ingredient(data);
    expect(ing.id).toBe('7');
    expect(ing.name).toBe('Bayam');
    expect(ing.category).toBe('Veggies');
    expect(ing.quantity).toBe(2);
    expect(ing.unit).toBe('kg');
    expect(ing.addedAt).toEqual(new Date(2026, 10, 25, 9, 30));
    expect(ing.expiryDate).toEqual(new Date(2026, 11, 25));
  });

  it('UT-02 objek data asli diubah setelah dibuat: isi Ingredient tidak ikut berubah', () => {
    const data = dataBayam();
    const ing = new Ingredient(data);
    data.name = 'Kangkung';
    data.quantity = 99;
    expect(ing.name).toBe('Bayam');
    expect(ing.quantity).toBe(2);
  });
});

describe('quantityLabel', () => {
  it('UT-03 jumlah 2 dan satuan kg -> "2 kg"', () => {
    expect(new Ingredient(dataBayam()).quantityLabel).toBe('2 kg');
  });

  it('UT-04 satuan kosong (data lama) -> tanpa spasi di akhir', () => {
    expect(new Ingredient({ ...dataBayam(), quantity: 5, unit: '' }).quantityLabel).toBe('5');
  });
});

describe('categoryLabel', () => {
  it('UT-05 kategori Veggies -> "Veggies"', () => {
    expect(new Ingredient(dataBayam()).categoryLabel).toBe('Veggies');
  });

  it('UT-06 kategori null (data lama) -> "No category"', () => {
    expect(new Ingredient({ ...dataBayam(), category: null }).categoryLabel).toBe('No category');
  });
});

describe('addedLabel', () => {
  it('UT-07 ditambahkan 25 Nov 2026 -> "Added 25 Nov"', () => {
    expect(new Ingredient(dataBayam()).addedLabel).toBe('Added 25 Nov');
  });
});

describe('emptyForm', () => {
  it('UT-08 form kosong berisi nilai bawaan', () => {
    expect(Ingredient.emptyForm()).toEqual({ name: '', category: null, quantity: '', unit: 'g', expiryDate: null });
  });

  it('UT-09 dua kali dipanggil -> objek terpisah (mengubah satu tidak mengubah yang lain)', () => {
    const a = Ingredient.emptyForm();
    a.name = 'diubah';
    expect(Ingredient.emptyForm().name).toBe('');
  });
});

describe('toForm', () => {
  it('UT-10 data valid -> isian form (jumlah menjadi teks)', () => {
    expect(new Ingredient({ ...dataBayam(), quantity: 2.5 }).toForm()).toEqual({
      name: 'Bayam',
      category: 'Veggies',
      quantity: '2.5',
      unit: 'kg',
      expiryDate: new Date(2026, 11, 25),
    });
  });

  it('UT-11 satuan lama "ikat" (tidak ada di pilihan) -> unit null agar pengguna memilih ulang', () => {
    expect(new Ingredient({ ...dataBayam(), unit: 'ikat' }).toForm().unit).toBeNull();
  });
});

describe('fromJSON', () => {
  const json: IngredientJSON = {
    id: '12',
    name: 'Tempe',
    category: 'Other',
    quantity: 3,
    unit: 'pcs',
    addedAt: '2026-12-20T02:00:00.000Z',
    expiryDate: '2026-12-25',
  };

  it('UT-12 JSON valid dari server -> Ingredient dengan tanggal lokal yang benar', () => {
    const ing = Ingredient.fromJSON(json);
    expect(ing.id).toBe('12');
    expect(ing.category).toBe('Other');
    expect(ing.quantity).toBe(3);
    expect(ing.addedAt.toISOString()).toBe('2026-12-20T02:00:00.000Z');
    // "2026-12-25" harus tetap tanggal 25 di zona waktu lokal, tidak bergeser
    const exp = ing.expiryDate!;
    expect([exp.getFullYear(), exp.getMonth(), exp.getDate()]).toEqual([2026, 11, 25]);
  });

  it('UT-13 kategori tidak dikenal -> null', () => {
    expect(Ingredient.fromJSON({ ...json, category: 'Snack Aneh' }).category).toBeNull();
  });

  it('UT-14 jumlah bukan angka -> 0', () => {
    expect(Ingredient.fromJSON({ ...json, quantity: 'abc' as unknown as number }).quantity).toBe(0);
  });

  it('UT-15 satuan null dan tanpa tanggal kedaluwarsa -> unit "" dan expiryDate null', () => {
    const ing = Ingredient.fromJSON({ ...json, unit: null as unknown as string, expiryDate: null });
    expect(ing.unit).toBe('');
    expect(ing.expiryDate).toBeNull();
  });
});

describe('toPayload', () => {
  it('UT-16 data valid -> payload dengan tanggal "YYYY-MM-DD" waktu lokal', () => {
    expect(new Ingredient(dataBayam()).toPayload()).toEqual({
      name: 'Bayam',
      category: 'Veggies',
      quantity: 2,
      unit: 'kg',
      expiryDate: '2026-12-25',
    });
  });

  it('UT-17 tanggal 1 Januari (bulan & hari satu digit) -> "2027-01-01"', () => {
    expect(new Ingredient({ ...dataBayam(), expiryDate: new Date(2027, 0, 1) }).toPayload().expiryDate).toBe('2027-01-01');
  });

  it('UT-18 tanpa tanggal kedaluwarsa -> expiryDate null', () => {
    expect(new Ingredient({ ...dataBayam(), expiryDate: null }).toPayload().expiryDate).toBeNull();
  });
});

describe('fromForm (validasi form)', () => {
  it('UT-19 form valid (bahan baru) -> Ingredient: nama dirapikan, "1,5" menjadi 1.5, id & tanggal dibuat', () => {
    const sebelum = Date.now();
    const hasil = Ingredient.fromForm(formValid());
    expect(hasil.errors).toBeNull();
    const ing = hasil.ingredient!;
    expect(ing.name).toBe('Dada Ayam');
    expect(ing.quantity).toBe(1.5);
    expect(ing.unit).toBe('kg');
    expect(ing.category).toBe('Meat');
    expect(ing.id).toMatch(/^\d+-[a-z0-9]+$/);
    expect(ing.addedAt.getTime()).toBeGreaterThanOrEqual(sebelum);
  });

  it('UT-20 jumlah dibulatkan 2 desimal: "2.456" -> 2.46', () => {
    expect(Ingredient.fromForm({ ...formValid(), quantity: '2.456' }).ingredient!.quantity).toBe(2.46);
  });

  it('UT-21 batas jumlah: "0.01" dan "100000" diterima', () => {
    expect(Ingredient.fromForm({ ...formValid(), quantity: '0.01' }).errors).toBeNull();
    expect(Ingredient.fromForm({ ...formValid(), quantity: '100000' }).errors).toBeNull();
  });

  it('UT-22 mode edit -> id dan tanggal ditambahkan tetap milik data lama', () => {
    const lama = new Ingredient(dataBayam());
    const ing = Ingredient.fromForm({ ...formValid(), name: 'Bayam Merah' }, lama).ingredient!;
    expect(ing.id).toBe('7');
    expect(ing.addedAt).toEqual(lama.addedAt);
    expect(ing.name).toBe('Bayam Merah');
  });

  it('UT-23 nama kosong / hanya spasi -> ditolak "Ingredient name is required"', () => {
    for (const name of ['', '   ']) {
      const hasil = Ingredient.fromForm({ ...formValid(), name });
      expect(hasil.ingredient).toBeNull();
      expect(hasil.errors).toEqual({ name: 'Ingredient name is required' });
    }
  });

  it('UT-24 kategori belum dipilih -> ditolak "Choose a category"', () => {
    const hasil = Ingredient.fromForm({ ...formValid(), category: null });
    expect(hasil.ingredient).toBeNull();
    expect(hasil.errors).toEqual({ category: 'Choose a category' });
  });

  it.each(['', '0', '-1', '0.001', '100001', 'abc', '1,2,3'])(
    'UT-25 jumlah tidak valid "%s" -> ditolak "Must be 0.01–100000"',
    (quantity) => {
      const hasil = Ingredient.fromForm({ ...formValid(), quantity });
      expect(hasil.ingredient).toBeNull();
      expect(hasil.errors).toEqual({ quantity: 'Must be 0.01–100000' });
    },
  );

  it('UT-26 satuan belum dipilih -> ditolak "Choose a unit"', () => {
    const hasil = Ingredient.fromForm({ ...formValid(), unit: null });
    expect(hasil.ingredient).toBeNull();
    expect(hasil.errors).toEqual({ unit: 'Choose a unit' });
  });

  it('UT-27 form kosong -> semua kesalahan dilaporkan sekaligus', () => {
    const hasil = Ingredient.fromForm({ ...Ingredient.emptyForm(), unit: null });
    expect(hasil.ingredient).toBeNull();
    expect(hasil.errors).toEqual({
      name: 'Ingredient name is required',
      category: 'Choose a category',
      quantity: 'Must be 0.01–100000',
      unit: 'Choose a unit',
    });
  });
});

describe('sort', () => {
  const daftar = [
    bahan('1', 'Tomat', new Date(2026, 11, 1), new Date(2026, 11, 30)),
    bahan('2', 'Bayam', new Date(2026, 11, 3), new Date(2026, 11, 22)),
    bahan('3', 'Garam', new Date(2026, 11, 2), null),
    bahan('4', 'Apel', new Date(2026, 11, 4), new Date(2026, 11, 30)),
  ];
  const nama = (list: Ingredient[]) => list.map((i) => i.name);

  it('UT-28 "Newest" -> yang terakhir ditambahkan di atas', () => {
    expect(nama(Ingredient.sort(daftar, 'Newest'))).toEqual(['Apel', 'Bayam', 'Garam', 'Tomat']);
  });

  it('UT-29 "Name A-Z" -> urut abjad', () => {
    expect(nama(Ingredient.sort(daftar, 'Name A-Z'))).toEqual(['Apel', 'Bayam', 'Garam', 'Tomat']);
  });

  it('UT-30 "Expiring soon" -> kedaluwarsa paling dekat di atas; tanggal sama -> terbaru dulu; tanpa tanggal paling bawah', () => {
    expect(nama(Ingredient.sort(daftar, 'Expiring soon'))).toEqual(['Bayam', 'Apel', 'Tomat', 'Garam']);
  });

  it('UT-31 daftar asli tidak ikut berubah urutannya', () => {
    Ingredient.sort(daftar, 'Name A-Z');
    expect(nama(daftar)).toEqual(['Tomat', 'Bayam', 'Garam', 'Apel']);
  });

  it('UT-32 daftar kosong -> daftar kosong', () => {
    expect(Ingredient.sort([], 'Expiring soon')).toEqual([]);
  });
});

# Pengujian Kelas (Unit Test): kelas `Ingredient`

Padanan pengujian kelas JUnit/PHPUnit pada template DUPL, untuk proyek MASEH (TypeScript/React Native) memakai **Jest**. Dijalankan pada 21 Desember 2026 sekitar pukul 07.10 WIB.

## 1. Yang diuji

| | |
|---|---|
| File | [client/models/Ingredient.ts](../client/models/Ingredient.ts) |
| Class | `Ingredient` (default export) |
| File tes | [client/models/\_\_tests\_\_/Ingredient.test.ts](../client/models/__tests__/Ingredient.test.ts) |
| Output terminal | [unit-test-output.txt](unit-test-output.txt) |

**Alasan memilih kelas ini:**
- `Ingredient` adalah model OOP untuk fitur bahan makanan (DUPL-09). Semua aturan datanya ada di kelas ini:
  - validasi form
  - konversi form ↔ model ↔ JSON server
  - format tampilan
  - pengurutan daftar
- Isinya logika murni tanpa tampilan dan tanpa akses jaringan, sehingga setiap method bisa diuji langsung dengan data valid maupun data salah.
- Method `fromForm` adalah fungsi model paling rumit di client (cyclomatic complexity 12).

**Method yang diuji (semuanya):** `constructor` beserta getter `id`, `name`, `category`, `quantity`, `unit`, `addedAt`, dan `expiryDate`, lalu `quantityLabel`, `categoryLabel`, `addedLabel`, `emptyForm`, `toForm`, `fromJSON`, `toPayload`, `fromForm`, dan `sort`.

## 2. Setup Jest (sebelumnya proyek belum punya framework tes)

Paket dipasang dengan `npx expo install jest-expo jest @types/jest` di folder `client`, sesuai aturan `client/AGENTS.md`. Perubahan pada [client/package.json](../client/package.json):

```diff
   "devDependencies": {
+    "@types/jest": "30.0.0",
     "@types/react": "~19.3.0",
     "eslint": "^9.0.0",
     "eslint-config-expo": "~58.0.4",
+    "jest": "~30.5.2",
+    "jest-expo": "~58.0.17",
     "typescript": "~6.0.3"
   },
   "scripts": {
     ...
-    "lint": "expo lint"
+    "lint": "expo lint",
+    "test": "jest"
+  },
+  "jest": {
+    "preset": "jest-expo/node",
+    "reporters": [
+      "default"
+    ]
   },
```

| Perubahan | Alasan |
|---|---|
| `jest`, `jest-expo`, `@types/jest` di `devDependencies` | Jest sebagai test runner. `jest-expo` adalah preset resmi Expo yang mengubah TypeScript lewat `babel-preset-expo` (sudah dipakai aplikasi). `@types/jest` memberi tipe untuk `describe`/`it`/`expect`. Ketiganya hanya untuk pengembangan dan tidak ikut ke aplikasi. |
| Script `"test": "jest"` | Tes dijalankan dengan `npm test`. |
| `"preset": "jest-expo/node"` | Preset bawaan `jest-expo` (lingkungan iOS) gagal dimuat di proyek ini: `Cannot find module 'expo-modules-core'`, karena paket itu terpasang di dalam `node_modules/expo/node_modules`, bukan di tingkat atas. Varian `jest-expo/node` menjalankan tes di lingkungan Node tanpa mock modul native, dan itu cukup untuk kelas logika seperti `Ingredient`. |
| `"reporters": ["default"]` | Tanpa ini, terminal hanya menampilkan ringkasan jumlah tes, tanpa daftar per tes. |

Perubahan lain:
- `client/package-lock.json` bertambah 542 entri paket untuk Jest. Tidak ada paket aplikasi yang berubah versi atau hilang (sudah dicek, misalnya `expo` 58.0.22 dan `react-native` 0.88.1 tetap).
- File tes diawali `/// <reference types="jest" />`, karena TypeScript 6 tidak lagi memuat `@types/*` secara otomatis. Dengan begitu `npx tsc --noEmit` tidak perlu mengubah `tsconfig.json`.

Kode aplikasi (`Ingredient.ts` dan file lain) **tidak diubah**.

**Cara menjalankan:**

```
cd client
npm test
```

## 3. Kasus uji dan hasil

Kolom Pengamatan adalah hasil dari menjalankan `npm test -- --verbose` (lihat [unit-test-output.txt](unit-test-output.txt)). UT-25 berisi 7 data salah yang dijalankan sebagai 7 kasus terpisah (`it.each`), sehingga totalnya 38 kasus.

| No | Class/Modul | Method/Fungsi | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|---|
| UT-01 | Ingredient | constructor + getter | `{ id:'7', name:'Bayam', category:'Veggies', quantity:2, unit:'kg', addedAt:25 Nov 2026 09.30, expiryDate:25 Des 2026 }` | Setiap getter mengembalikan nilai yang sama | Ketujuh getter mengembalikan nilai yang diberikan | Diterima |
| UT-02 | Ingredient | constructor | Objek data asli diubah setelah `new Ingredient(data)` (`name='Kangkung'`, `quantity=99`) | Isi objek Ingredient tidak ikut berubah | `name` tetap "Bayam", `quantity` tetap 2 | Diterima |
| UT-03 | Ingredient | quantityLabel | quantity 2, unit "kg" | `"2 kg"` | `"2 kg"` | Diterima |
| UT-04 | Ingredient | quantityLabel | quantity 5, unit "" (data lama tanpa satuan) | `"5"` tanpa spasi di akhir | `"5"` | Diterima |
| UT-05 | Ingredient | categoryLabel | category "Veggies" | `"Veggies"` | `"Veggies"` | Diterima |
| UT-06 | Ingredient | categoryLabel | category `null` (data lama) | `"No category"` | `"No category"` | Diterima |
| UT-07 | Ingredient | addedLabel | addedAt 25 Nov 2026 | `"Added 25 Nov"` | `"Added 25 Nov"` | Diterima |
| UT-08 | Ingredient | emptyForm | (tanpa masukan) | `{ name:'', category:null, quantity:'', unit:'g', expiryDate:null }` | Sama persis | Diterima |
| UT-09 | Ingredient | emptyForm | Hasil pertama diubah (`name='diubah'`), lalu dipanggil lagi | Hasil kedua tetap kosong (objek terpisah) | `name` hasil kedua `''` | Diterima |
| UT-10 | Ingredient | toForm | Bayam 2.5 kg, Veggies | `{ name:'Bayam', category:'Veggies', quantity:'2.5', unit:'kg', expiryDate:25 Des 2026 }` | Sama persis | Diterima |
| UT-11 | Ingredient | toForm | unit "ikat" (tidak ada di pilihan g/kg/pcs) | `unit: null`, agar pengguna memilih ulang | `null` | Diterima |
| UT-12 | Ingredient | fromJSON | `{ id:'12', name:'Tempe', category:'Other', quantity:3, unit:'pcs', addedAt:'2026-12-20T02:00:00.000Z', expiryDate:'2026-12-25' }` | Objek Ingredient; `expiryDate` tetap tanggal 25 Des di zona waktu lokal | id "12", Other, 3, addedAt sama; expiryDate = 2026-12-25 lokal | Diterima |
| UT-13 | Ingredient | fromJSON | category "Snack Aneh" | `category: null` | `null` | Diterima |
| UT-14 | Ingredient | fromJSON | quantity "abc" | `quantity: 0` | `0` | Diterima |
| UT-15 | Ingredient | fromJSON | unit `null`, expiryDate `null` | unit `''`, expiryDate `null` | `''` dan `null` | Diterima |
| UT-16 | Ingredient | toPayload | Bayam 2 kg, kedaluwarsa 25 Des 2026 | `{ name:'Bayam', category:'Veggies', quantity:2, unit:'kg', expiryDate:'2026-12-25' }` | Sama persis | Diterima |
| UT-17 | Ingredient | toPayload | expiryDate 1 Jan 2027 | `'2027-01-01'` (bulan & hari dua digit) | `'2027-01-01'` | Diterima |
| UT-18 | Ingredient | toPayload | expiryDate `null` | `expiryDate: null` | `null` | Diterima |
| UT-19 | Ingredient | fromForm | name "  Dada Ayam  ", Meat, quantity "1,5", kg, 24 Des 2026 (bahan baru) | Lolos; nama dirapikan, jumlah 1.5, id dan tanggal ditambahkan dibuat otomatis | errors `null`; "Dada Ayam", 1.5, kg, Meat; id berpola `angka-acak`; addedAt = saat tes | Diterima |
| UT-20 | Ingredient | fromForm | quantity "2.456" | Dibulatkan 2 desimal: 2.46 | 2.46 | Diterima |
| UT-21 | Ingredient | fromForm | quantity "0.01" dan "100000" (batas bawah dan atas) | Keduanya lolos | errors `null` untuk keduanya | Diterima |
| UT-22 | Ingredient | fromForm | Form dengan nama "Bayam Merah" + data lama Bayam (id "7") (mode edit) | id dan addedAt tetap milik data lama | id "7", addedAt 25 Nov 2026, nama "Bayam Merah" | Diterima |
| UT-23 | Ingredient | fromForm | name "" dan "   " | Ditolak: `{ name: 'Ingredient name is required' }` | Keduanya ditolak dengan pesan itu | Diterima |
| UT-24 | Ingredient | fromForm | category `null` | Ditolak: `{ category: 'Choose a category' }` | Ditolak dengan pesan itu | Diterima |
| UT-25 | Ingredient | fromForm | quantity "", "0", "-1", "0.001", "100001", "abc", "1,2,3" (7 kasus) | Ditolak: `{ quantity: 'Must be 0.01–100000' }` | Ketujuhnya ditolak dengan pesan itu | Diterima |
| UT-26 | Ingredient | fromForm | unit `null` | Ditolak: `{ unit: 'Choose a unit' }` | Ditolak dengan pesan itu | Diterima |
| UT-27 | Ingredient | fromForm | Form kosong (`emptyForm()` dengan unit `null`) | Ditolak dengan 4 pesan sekaligus (name, category, quantity, unit) | Keempat pesan muncul bersamaan | Diterima |
| UT-28 | Ingredient | sort | 4 bahan (Tomat, Bayam, Garam, Apel; ditambahkan 1–4 Des), urutan "Newest" | Apel, Bayam, Garam, Tomat (terbaru di atas) | Apel, Bayam, Garam, Tomat | Diterima |
| UT-29 | Ingredient | sort | Daftar yang sama, "Name A-Z" | Apel, Bayam, Garam, Tomat | Apel, Bayam, Garam, Tomat | Diterima |
| UT-30 | Ingredient | sort | Daftar yang sama, "Expiring soon" (Bayam 22 Des; Tomat & Apel 30 Des; Garam tanpa tanggal) | Bayam, Apel, Tomat, Garam (tanggal sama: terbaru dulu; tanpa tanggal paling bawah) | Bayam, Apel, Tomat, Garam | Diterima |
| UT-31 | Ingredient | sort | Daftar diurutkan "Name A-Z", lalu daftar asli dicek | Daftar asli tetap Tomat, Bayam, Garam, Apel | Tidak berubah | Diterima |
| UT-32 | Ingredient | sort | Daftar kosong `[]` | `[]` | `[]` | Diterima |

## 4. Ringkasan hasil

| | Jumlah |
|---|---|
| Test suite | 1 (lolos) |
| Kasus uji | 38 (UT-01 sampai UT-32; UT-25 berisi 7 kasus) |
| Passed | **38** |
| Failed | **0** |
| Waktu jalan | 1,3 detik |

Tidak ada tes yang gagal, jadi tidak ada temuan bug baru dari pengujian kelas ini.

Pemeriksaan lain setelah file tes ditambahkan:
- `npx tsc --noEmit`: tidak ada error baru. Yang tersisa hanya error lama di `components/FloatingTabBar.tsx` (5) dan `app/(tabs)/_layout.tsx` (1).
- `npx expo lint`: tidak ada masalah di file tes. Yang tersisa hanya 2 error dan 7 warning lama di file lain.

## 5. Kode tes lengkap

`client/models/__tests__/Ingredient.test.ts`:

```ts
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
```

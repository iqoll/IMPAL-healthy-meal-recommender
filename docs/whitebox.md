# Pengujian White Box: `validasiLog()` di `server/routes/meals.ts`

Pengujian unit white box (basis path testing) untuk satu fungsi paling rumit di proyek MASEH. Dijalankan pada 21 Desember 2026 sekitar pukul 07.00 WIB terhadap kode `main` (`00bc9e3`).

## 1. Fungsi yang dipilih dan alasannya

**Fungsi:** `validasiLog(body)` di [server/routes/meals.ts](../server/routes/meals.ts) baris 146–181.

**Tugas fungsi:** memeriksa isi request `POST /api/meals/log` (mencatat makanan ke Daily Meals). Fungsi ini menerima dua bentuk data:
- Memilih menu tersimpan dari "My meals", lewat `menuId`.
- Membuat makanan baru, lewat `menu`, baik yang diisi manual maupun dari rekomendasi Chat AI (`source: "ai"`).

Hasilnya `{ data }` jika lolos validasi, atau `{ pesan }` jika ditolak. Pesan itu dikirim ke aplikasi sebagai HTTP 400.

**Cara memilih.** Cyclomatic complexity setiap fungsi di `client/` dan `server/` dihitung dengan skrip berbasis TypeScript Compiler API. Aturannya: 1 + jumlah `if`, `?:`, `&&`, `||`, `??`, `case`, perulangan, dan `catch`. Optional chaining `?.` tidak dihitung.

File dengan total kompleksitas terbesar:

| File | Total CC | Jumlah fungsi | CC fungsi terbesar |
|---|---|---|---|
| **server/routes/meals.ts** | **90** | 21 | **15 (`validasiLog`)** |
| client/app/(tabs)/meals.tsx | 63 | 33 | 12 |
| client/components/UpdateWeightSheet.tsx | 54 | 27 | 5 |
| server/models/Sistem_AI.ts | 53 | 14 | 15 |
| client/app/(tabs)/index.tsx | 48 | 25 | 10 |

Fungsi dengan CC tertinggi di seluruh proyek bernilai 15, dan ada enam fungsi yang seri:
- `IngredientForm` dan `RegisterForm`: komponen tampilan. Nilainya besar karena banyak `&&` untuk menampilkan elemen secara bersyarat.
- Callback `POST /api/chat`.
- `buatPromptKonteks`: menyusun teks prompt AI.
- `mintaJawabanJSON`: memanggil layanan OpenRouter.
- `validasiLog`.

`validasiLog` dipilih karena:
1. Ia fungsi paling rumit di **file paling rumit** (`meals.ts`).
2. Percabangannya berupa **logika keputusan**, bukan sekadar tampilan bersyarat.
3. Ia menjadi pintu masuk semua pencatatan makanan, baik manual, dari My meals, maupun dari Chat AI.
4. Setiap jalurnya bisa dipicu dengan data uji yang jelas, tanpa bergantung pada jawaban AI yang berubah-ubah (berbeda dengan `mintaJawabanJSON` dan callback chat).

## 2. Kode dan nomor node

Nomor di kiri adalah nomor baris di file. Komentar `// Nx` menunjukkan node flowgraph. Satu baris bisa berisi lebih dari satu node bila kondisinya majemuk.

```ts
146  function validasiLog(body: any): { data: DataLog } | { pesan: string } {
147    if (!tanggalValid(body?.date)) return { pesan: 'Tanggal tidak valid.' };                       // N1 (kondisi), N2 (return)
148    if (!WAKTU_MAKAN.includes(body?.mealType)) return { pesan: 'Waktu makan tidak valid.' };       // N3 (kondisi), N4 (return)
149
150    const porsi = body?.portion === undefined ? 1 : angka(body.portion, 0.1, 20);                  // N5 (kondisi ?:), N6 (= 1), N7 (= angka(...))
151    if (porsi === null) return { pesan: 'Porsi harus 0.1–20.' };                                   // N8 (kondisi), N9 (return)
152
153    const dasar = { tanggal: body.date as string, waktu: body.mealType as WaktuMakan, porsi: bulat2(porsi) };  // N10
154
155    const adaMenuId = body?.menuId !== undefined && body?.menuId !== null;                         // N10 (kondisi kiri &&), N11 (operand kanan)
156    const adaMenuBaru = body?.menu !== undefined && body?.menu !== null;                           // N12 (kondisi kiri &&), N13 (operand kanan)
157    if (adaMenuId === adaMenuBaru) return { pesan: 'Pilih salah satu: menu tersimpan atau makanan baru.' };  // N14 (kondisi), N15 (return)
158
159    if (adaMenuId) {                                                                               // N16 (kondisi)
160      const idMenu = Number(body.menuId);                                                          // N17
161      if (!Number.isInteger(idMenu) || idMenu <= 0) return { pesan: 'Menu tidak ditemukan.' };     // N17 (kondisi kiri ||), N18 (kondisi kanan ||), N19 (return)
162      return { data: { ...dasar, idMenu, menuBaru: null } };                                       // N20
163    }
164
165    const sumber = body.source ?? 'manual';                                                        // N21 (kondisi ??), N22 (= 'manual')
166    if (sumber !== 'manual' && sumber !== 'ai') return { pesan: 'Sumber makanan tidak valid.' };   // N23 (kondisi kiri &&), N24 (kondisi kanan &&), N25 (return)
167    const hasil = validasiMenu(body.menu);                                                         // N26
168    if ('pesan' in hasil) return hasil;                                                            // N26 (kondisi), N27 (return)
169
170    return {                                                                                       // N28
171      data: {
172        ...dasar,
173        idMenu: null,
174        menuBaru: {
175          ...hasil.menu,
176          simpan: body.saveToMyMeals === true,
177          kategori: KATEGORI_MENU[sumber as keyof typeof KATEGORI_MENU],
178        },
179      },
180    };
181  }                                                                                                // N29 (keluar)
```

**Daftar node:**

| Node | Baris | Isi | Predikat? |
|---|---|---|---|
| 1 | 147 | `!tanggalValid(body?.date)` | Ya |
| 2 | 147 | `return 'Tanggal tidak valid.'` | |
| 3 | 148 | `!WAKTU_MAKAN.includes(body?.mealType)` | Ya |
| 4 | 148 | `return 'Waktu makan tidak valid.'` | |
| 5 | 150 | `body?.portion === undefined ?` | Ya |
| 6 | 150 | `porsi = 1` | |
| 7 | 150 | `porsi = angka(body.portion, 0.1, 20)` | |
| 8 | 151 | `porsi === null` | Ya |
| 9 | 151 | `return 'Porsi harus 0.1–20.'` | |
| 10 | 153, 155 | `dasar = …`; `body?.menuId !== undefined` | Ya |
| 11 | 155 | `body?.menuId !== null` (nilai `adaMenuId`) | |
| 12 | 156 | `body?.menu !== undefined` | Ya |
| 13 | 156 | `body?.menu !== null` (nilai `adaMenuBaru`) | |
| 14 | 157 | `adaMenuId === adaMenuBaru` | Ya |
| 15 | 157 | `return 'Pilih salah satu: …'` | |
| 16 | 159 | `adaMenuId` | Ya |
| 17 | 160–161 | `idMenu = Number(body.menuId)`; `!Number.isInteger(idMenu)` | Ya |
| 18 | 161 | `idMenu <= 0` | Ya |
| 19 | 161 | `return 'Menu tidak ditemukan.'` | |
| 20 | 162 | `return { data: { …, idMenu } }` | |
| 21 | 165 | `body.source` bernilai `null`/`undefined`? (`??`) | Ya |
| 22 | 165 | `sumber = 'manual'` | |
| 23 | 166 | `sumber !== 'manual'` | Ya |
| 24 | 166 | `sumber !== 'ai'` | Ya |
| 25 | 166 | `return 'Sumber makanan tidak valid.'` | |
| 26 | 167–168 | `hasil = validasiMenu(body.menu)`; `'pesan' in hasil` | Ya |
| 27 | 168 | `return hasil` (pesan dari `validasiMenu`) | |
| 28 | 170–180 | `return { data: { …, menuBaru } }` | |
| 29 | 181 | keluar dari fungsi | |

**Cara memecah kondisi majemuk:**
- `if (A || B)` di baris 161 dan `if (A && B)` di baris 166 menjadi **dua** node predikat masing-masing, karena operand kanan hanya dievaluasi bila operand kiri tidak langsung menentukan hasil (*short-circuit*).
- `x = A && B` di baris 155 dan 156 tidak bercabang setelah operand kanan. Hanya `A` yang menjadi predikat, sedangkan `B` adalah node biasa yang nilainya disimpan ke variabel. Percabangan berdasarkan nilai variabel itu terjadi di node 14 dan 16.
- Operator `?:` (baris 150) dan `??` (baris 165) masing-masing satu predikat.
- Fungsi yang dipanggil (`tanggalValid`, `angka`, `validasiMenu`) dianggap satu node.

## 3. Flowgraph

Belah ketupat adalah node predikat dan lingkaran adalah node biasa. T berarti kondisi bernilai benar, F berarti salah.

```mermaid
flowchart TD
    N1{"1"} -->|T| N2(("2"))
    N1 -->|F| N3{"3"}
    N2 --> N29(("29"))
    N3 -->|T| N4(("4"))
    N3 -->|F| N5{"5"}
    N4 --> N29
    N5 -->|T| N6(("6"))
    N5 -->|F| N7(("7"))
    N6 --> N8{"8"}
    N7 --> N8
    N8 -->|T| N9(("9"))
    N8 -->|F| N10{"10"}
    N9 --> N29
    N10 -->|T| N11(("11"))
    N10 -->|F| N12{"12"}
    N11 --> N12
    N12 -->|T| N13(("13"))
    N12 -->|F| N14{"14"}
    N13 --> N14
    N14 -->|T| N15(("15"))
    N14 -->|F| N16{"16"}
    N15 --> N29
    N16 -->|T| N17{"17"}
    N16 -->|F| N21{"21"}
    N17 -->|T| N19(("19"))
    N17 -->|F| N18{"18"}
    N18 -->|T| N19
    N18 -->|F| N20(("20"))
    N19 --> N29
    N20 --> N29
    N21 -->|T| N22(("22"))
    N21 -->|F| N23{"23"}
    N22 --> N23
    N23 -->|T| N24{"24"}
    N23 -->|F| N26{"26"}
    N24 -->|T| N25(("25"))
    N24 -->|F| N26
    N25 --> N29
    N26 -->|T| N27(("27"))
    N26 -->|F| N28(("28"))
    N27 --> N29
    N28 --> N29
```

## 4. Cyclomatic complexity

**Jumlah node (N) = 29** (node 1 sampai 29).

**Jumlah edge (E) = 42:**

| Asal | Edge | Jumlah |
|---|---|---|
| 14 node predikat (1, 3, 5, 8, 10, 12, 14, 16, 17, 18, 21, 23, 24, 26) | 2 edge keluar per node | 28 |
| 14 node biasa selain node keluar (2, 4, 6, 7, 9, 11, 13, 15, 19, 20, 22, 25, 27, 28) | 1 edge keluar per node | 14 |
| Node 29 (keluar) | 0 | 0 |
| **Total** | | **42** |

**Cara 1: V(G) = E − N + 2**

V(G) = 42 − 29 + 2 = **15**

**Cara 2: V(G) = P + 1**

Node predikat: 1, 3, 5, 8, 10, 12, 14, 16, 17, 18, 21, 23, 24, 26, jadi P = 14.

V(G) = 14 + 1 = **15**

**Cara 3: jumlah region**

Region dihitung pada flowgraph yang digambar planar, dengan semua node `return` diletakkan di sisi kanan jalur utama dan menuju node 29. Ada 14 region tertutup dan 1 region luar:

| Region | Dibatasi oleh node | Muncul karena keputusan di node |
|---|---|---|
| R1 | 1 – 2 – 29 – 4 – 3 – 1 | 1 |
| R2 | 3 – 4 – 29 – 9 – 8 – 7 – 5 – 3 | 3 |
| R3 | 5 – 6 – 8 – 7 – 5 | 5 |
| R4 | 8 – 9 – 29 – 15 – 14 – 12 – 10 – 8 | 8 |
| R5 | 10 – 11 – 12 – 10 | 10 |
| R6 | 12 – 13 – 14 – 12 | 12 |
| R7 | 14 – 15 – 29 – 19 – 17 – 16 – 14 | 14 |
| R8 | 17 – 18 – 19 – 17 | 17 |
| R9 | 18 – 19 – 29 – 20 – 18 | 18 |
| R10 | 16 – 17 – 18 – 20 – 29 – 25 – 24 – 23 – 21 – 16 | 16 |
| R11 | 21 – 22 – 23 – 21 | 21 |
| R12 | 23 – 24 – 26 – 23 | 23 |
| R13 | 24 – 25 – 29 – 27 – 26 – 24 | 24 |
| R14 | 26 – 27 – 29 – 28 – 26 | 26 |
| R15 | region luar (di luar seluruh graf) | – |

Pemeriksaan: setiap edge membatasi tepat dua region. Jumlah keliling semua region adalah 84 = 2 × 42 edge.

V(G) = jumlah region = **15**

**Kesimpulan:** ketiga cara memberi **V(G) = 15**, sama dengan hasil skrip pengukur di bagian 1. Artinya ada 15 jalur independen yang harus diuji.

## 5. Independent path

Path 1 adalah jalur dasar, yaitu pencatatan makanan baru yang normal. Setiap path berikutnya membalik satu atau dua keputusan sehingga memuat edge atau region yang belum dilalui path sebelumnya.

| Path | Urutan node |
|---|---|
| Path 1 | 1 – 3 – 5 – 6 – 8 – 10 – 12 – 13 – 14 – 16 – 21 – 22 – 23 – 26 – 28 – 29 |
| Path 2 | 1 – 2 – 29 |
| Path 3 | 1 – 3 – 4 – 29 |
| Path 4 | 1 – 3 – 5 – 7 – 8 – 10 – 12 – 13 – 14 – 16 – 21 – 22 – 23 – 26 – 28 – 29 |
| Path 5 | 1 – 3 – 5 – 7 – 8 – 9 – 29 |
| Path 6 | 1 – 3 – 5 – 6 – 8 – 10 – 11 – 12 – 13 – 14 – 16 – 21 – 22 – 23 – 26 – 28 – 29 |
| Path 7 | 1 – 3 – 5 – 6 – 8 – 10 – 12 – 14 – 15 – 29 |
| Path 8 | 1 – 3 – 5 – 6 – 8 – 10 – 11 – 12 – 14 – 16 – 17 – 18 – 20 – 29 |
| Path 9 | 1 – 3 – 5 – 6 – 8 – 10 – 11 – 12 – 14 – 16 – 17 – 19 – 29 |
| Path 10 | 1 – 3 – 5 – 6 – 8 – 10 – 11 – 12 – 14 – 16 – 17 – 18 – 19 – 29 |
| Path 11 | 1 – 3 – 5 – 6 – 8 – 10 – 12 – 13 – 14 – 16 – 21 – 23 – 26 – 28 – 29 |
| Path 12 | 1 – 3 – 5 – 6 – 8 – 10 – 12 – 13 – 14 – 16 – 21 – 23 – 24 – 26 – 28 – 29 |
| Path 13 | 1 – 3 – 5 – 6 – 8 – 10 – 12 – 13 – 14 – 16 – 21 – 23 – 24 – 25 – 29 |
| Path 14 | 1 – 3 – 5 – 6 – 8 – 10 – 12 – 13 – 14 – 16 – 21 – 22 – 23 – 26 – 27 – 29 |
| Path 15 | 1 – 3 – 5 – 6 – 8 – 10 – 11 – 12 – 13 – 14 – 16 – 17 – 18 – 20 – 29 |

## 6. Data uji, hasil yang diharapkan, dan hasil aktual

**Cara menjalankan.** `validasiLog` tidak diekspor dari file route, sehingga setiap path dijalankan lewat endpoint yang memanggilnya: `POST /api/meals/log` di baris 263–266.
- Jika fungsi mengembalikan `{ pesan }`, route langsung membalas HTTP 400 dengan pesan yang sama.
- Jika fungsi mengembalikan `{ data }`, route menyimpan catatan ke database lalu membalas HTTP 201. Isi data yang lolos validasi (porsi, waktu makan, menu, kategori) bisa dilihat dari respons dan dari tabel `log_kalender`/`menu_makanan`.

**Lingkungan:**
- Server Express lokal (port 5055) yang terhubung ke salinan database `maseh_db`.
- Akun sementara `tes-wb-1@example.com`.
- Setiap request membawa token login dan tanggal `2026-12-21`.
- Request dikirim oleh skrip Node.js (`fetch`). Kolom Hasil Aktual adalah salinan langsung keluarannya.

| Path | Data uji (body JSON) | Hasil yang diharapkan | Hasil aktual | Kesimpulan |
|---|---|---|---|---|
| 1 | `{"date":"2026-12-21","mealType":"lunch","menu":{"name":"WB Path 1","calories":200},"saveToMyMeals":true}` | Lolos: makanan baru, porsi 1 (portion kosong), kategori "Manual" → 201 | 201; id_menu 44, lunch, portion 1, calories 200, kategori Manual, savedMeal.id 44 | Diterima |
| 2 | `{"date":"2026-02-30","mealType":"lunch","menu":{…}}` | Ditolak "Tanggal tidak valid." → 400 | 400 "Tanggal tidak valid." | Diterima |
| 3 | `{"date":"2026-12-21","mealType":"brunch","menu":{…}}` | Ditolak "Waktu makan tidak valid." → 400 | 400 "Waktu makan tidak valid." | Diterima |
| 4 | `{…,"mealType":"lunch","portion":2,"menu":{"name":"WB Path 4","calories":200}}` | Lolos: porsi 2 → 201, kalori catatan 400 | 201; id_menu 45, lunch, portion 2, calories 400, kategori Manual | Diterima |
| 5 | `{…,"portion":0,"menu":{…}}` | Ditolak "Porsi harus 0.1–20." → 400 | 400 "Porsi harus 0.1–20." | Diterima |
| 6 | `{…,"mealType":"lunch","menuId":null,"menu":{"name":"WB Path 6","calories":200}}` | Lolos: `menuId: null` dianggap tidak ada, jadi makanan baru → 201 | 201; id_menu 46, lunch, portion 1, calories 200, kategori Manual | Diterima |
| 7 | `{"date":"2026-12-21","mealType":"lunch"}` (tanpa menuId dan menu) | Ditolak "Pilih salah satu: menu tersimpan atau makanan baru." → 400 | 400 "Pilih salah satu: menu tersimpan atau makanan baru." | Diterima |
| 8 | `{…,"mealType":"dinner","menuId":44}` | Lolos: menu dari My meals id 44 → 201 | 201; id_menu 44, dinner, portion 1, calories 200, kategori Manual | Diterima |
| 9 | `{…,"mealType":"dinner","menuId":1.5}` | Ditolak "Menu tidak ditemukan." (bukan bilangan bulat) → 400 | 400 "Menu tidak ditemukan." | Diterima |
| 10 | `{…,"mealType":"dinner","menuId":-3}` | Ditolak "Menu tidak ditemukan." (≤ 0) → 400 | 400 "Menu tidak ditemukan." | Diterima |
| 11 | `{…,"mealType":"snack","menu":{"name":"WB Path 11","calories":200},"source":"manual"}` | Lolos, kategori "Manual" → 201 | 201; id_menu 47, snack, portion 1, calories 200, kategori Manual | Diterima |
| 12 | `{…,"mealType":"snack","menu":{"name":"WB Path 12","calories":200},"source":"ai"}` | Lolos, kategori "Rekomendasi AI" → 201 | 201; id_menu 48, snack, portion 1, calories 200, kategori Rekomendasi AI | Diterima |
| 13 | `{…,"menu":{…},"source":"x"}` | Ditolak "Sumber makanan tidak valid." → 400 | 400 "Sumber makanan tidak valid." | Diterima |
| 14 | `{…,"menu":{"name":"WB Path 14","calories":9999}}` | Ditolak oleh `validasiMenu`: "Kalori harus 0–5000 kcal per porsi." → 400 | 400 "Kalori harus 0–5000 kcal per porsi." | Diterima |
| 15 | `{…,"mealType":"dinner","menuId":44,"menu":null}` | Lolos: `menu: null` dianggap tidak ada, jadi menu dari My meals id 44 → 201 | 201; id_menu 44, dinner, portion 1, calories 200, kategori Manual | Diterima |

`{…}` berarti `"date":"2026-12-21"` dan, bila tidak disebut lain, `"mealType":"lunch"`, `"menu":{"name":"WB Path n","calories":200}`.

**Ringkasan:** 15 dari 15 jalur independen dieksekusi dan semuanya memberi hasil sesuai harapan. Setiap node dan edge pada flowgraph sudah dilalui minimal sekali. Akun dan data uji sementara dihapus setelah pengujian.

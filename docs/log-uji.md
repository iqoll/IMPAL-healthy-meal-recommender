# Log Uji Perangkat Lunak: MASEH (Healthy Meal Recommender)

Bahan untuk mengisi Dokumen Uji Perangkat Lunak (DUPL). Isinya hanya pengujian yang benar-benar dijalankan selama sesi pengembangan 13–21 Desember 2026. Sumber datanya adalah skrip tes, keluaran terminal, isi database, dan tangkapan layar dari sesi tersebut.

Catatan pembacaan:
- Semua waktu dalam WIB.
- Kode yang diuji sudah masuk `main` lewat Pull Request #1 (commit `00bc9e3`).
- **Uji ulang 21 Des pagi (06.48–06.57):** semua butir uji lewat layar (UI) dijalankan ulang pada kode `main`, sekaligus mengambil screenshot ke `docs/screenshots/` (lihat [screenshots/daftar-screenshot.md](screenshots/daftar-screenshot.md)).
  - Butir yang dulu bertanda (pra-merge), yaitu yang diuji sebelum branch digabung, kini juga sudah diuji ulang. Tanda itu dihapus dan pengamatannya diganti dengan hasil uji ulang. Pengamatan yang berbeda dari catatan lama dirangkum di bagian 4.1.
  - Butir uji API tidak diulang, kecuali 15 jalur white box `POST /api/meals/log` (lihat [whitebox.md](whitebox.md)).
- **Pengujian unit** (white box dan pengujian kelas) dikerjakan 21 Des pagi: [whitebox.md](whitebox.md) dan [unit-test.md](unit-test.md).
- **[PERLU DICEK]** menandai detail yang tidak bisa dipastikan dari catatan sesi.

---

## 1. Ringkasan Sistem

**Nama aplikasi:** MASEH (Healthy Meal Recommender)

**Deskripsi singkat:** aplikasi mobile untuk mencatat makanan dan minum harian, mengatur target kalori dan nutrisi, serta meminta rekomendasi menu dari AI. Rekomendasi AI memakai data pengguna: alergi, preferensi, kebutuhan nutrisi, dan bahan makanan yang ada di rumah.

**Tujuan:** membantu pengguna makan sesuai kebutuhan gizinya, dengan memanfaatkan bahan yang tersedia, terutama yang paling cepat kedaluwarsa.

**Fitur utama / use case:**
1. Registrasi dan login
2. Rekomendasi menu oleh Chat AI (Sequence Diagram #6)
3. Mencatat makanan (Log Food: form manual dan daftar "My meals")
4. Mengedit dan menghapus catatan makanan (geser item, form edit)
5. Menambahkan rekomendasi AI ke daftar makanan harian ("Add to Daily Meals")
6. Melihat riwayat makanan per tanggal dan Calendar (popup Menu Details)
7. Mengatur target kalori dan nutrisi
8. Mengatur target hidrasi dan mencatat minum
9. Mengelola bahan makanan (Ingredients)
10. Navigasi ke Profile, Personal Details, Feedback, dan notifikasi

**Tech stack:**

| Bagian | Teknologi |
|---|---|
| Client (mobile) | Expo SDK 58 (`expo ~58.0.22`), React Native 0.88.1, React 19.3, Expo Router `~58.0.29`, TypeScript `~6.0.3`, `expo-secure-store` (sesi login), `@expo/vector-icons` |
| Server (backend) | Node.js, Express `^5.2.1`, TypeScript, `tsx` (dev), `jsonwebtoken` (JWT), `bcryptjs` (hash password), `mysql2` |
| Database | MySQL/MariaDB (XAMPP), database `maseh_db` |
| AI | OpenRouter API, dipanggil dari `server/models/Sistem_AI.ts` lewat `server/services/openrouter.ts`. `OPENROUTER_MODEL` di `server/.env` kosong (dicek 21 Des), jadi dipakai model default di kode: `meta/muse-ember-1.1:free` (utama) dan `nvidia/nemotron-3.5-super-vl:free` (cadangan bila model utama gagal). Default ini tidak berubah sejak commit `9fb4b9a` (13 Des). Model mana yang menjawab tiap permintaan tidak tercatat |

---

## 2. Lingkungan Pengujian

**Perangkat lunak yang dipakai untuk testing:**

| Perangkat lunak | Versi / keterangan |
|---|---|
| Sistem operasi | Windows 11 Home Single Language (10.0.26300) |
| Node.js | v22.19.0 |
| Expo CLI / Metro | dari Expo SDK 58. Aplikasi dijalankan versi web: `npx expo start --web --port 8099` |
| Browser | Google Chrome 159.0.8154.112, dikendalikan otomatis |
| Otomasi UI | `playwright-core` 1.66.1 (skrip Node.js) |
| Server API | Express di port 5000 (`npm run dev`). Pada 13 Des tes AI, dan pada uji ulang 21 Des, memakai server terpisah di port 5055 |
| Database | MariaDB 10.4.32 (XAMPP) di 127.0.0.1:3306 |
| Database uji ulang 21 Des | MariaDB XAMPP gagal start pada 21 Des pagi karena redo log InnoDB-nya rusak ("Missing MLOG_CHECKPOINT"). Uji ulang memakai **salinan** database: folder data disalin, `maseh_db` di-dump dalam mode pemulihan, lalu diimpor ke instance MariaDB 10.4.32 terpisah di port 3307. Folder data XAMPP asli tidak diubah |
| Uji API | `curl` dan `fetch` Node.js |
| Unit test | Jest 30.5.2 dengan `jest-expo` 58.0.17 (preset `jest-expo/node`) |
| Analisis statis | `npx tsc --noEmit` (typecheck) dan `npx expo lint` |

**Perangkat yang dipakai:**
- Tidak ada HP fisik atau emulator Android/iOS. Semua pengujian UI dijalankan di **versi web aplikasi (React Native Web) di Chrome**, dengan ukuran layar seperti HP: **390×844**, **360×740**, dan **360×640** piksel.
- Input memakai mouse, kecuali satu tes gestur geser yang juga memakai sentuhan (touch) emulasi Chrome.
- Spesifikasi laptop pengembang (dicek 21 Des): ASUS VivoBook M3400QA, prosesor AMD Ryzen 5 5600H with Radeon Graphics, RAM 8 GB (7,41 GB terbaca oleh Windows), Windows 11 Home Single Language (10.0.26300).

**Metode pengujian yang dilakukan:**
1. **Black box lewat UI:** skrip Playwright membuka aplikasi web, mengisi form, menekan tombol, menggeser item, lalu memeriksa teks di layar dan mengambil tangkapan layar. Kondisi server mati disimulasikan dengan memblokir request API di browser.
2. **Black box lewat API:** request HTTP langsung ke endpoint server, dengan data valid maupun salah, lalu memeriksa kode status dan isi respons.
3. **Pemeriksaan database:** setelah aksi di UI atau API, isi tabel (`log_kalender`, `menu_makanan`, `kebutuhan_nutrisi`, `log_asupan_air`) dicek dengan query SQL.
4. **Analisis statis:** typecheck dan lint setiap kali kode berubah.

Pengujian dijalankan oleh asisten AI (Claude Code) memakai skrip otomatis, bukan diklik manual. Akun yang dipakai: akun demo `demo@example.com` (Haiqal Demo) dan akun sementara `tes-merge-1/2`, `tes-target-1/2`, `tes-login-1` `@example.com`. Pada uji ulang 21 Des ditambah `tes-dupl-1` sampai `tes-dupl-5` dan `tes-wb-1` `@example.com`. Akun sementara dihapus setelah tes selesai.

Metode tambahan pada 21 Des: **white box** (basis path testing, 15 jalur) dan **pengujian kelas** dengan Jest (38 kasus).

---

## 3. Daftar Modul yang Diuji (Material Pengujian)

| Kode | Modul / Use Case | File terkait |
|---|---|---|
| DUPL-01 | Registrasi & Login | `client/app/login.tsx`, `client/app/register.tsx`, `client/components/LoginForm.tsx`, `client/components/RegisterForm.tsx`, `client/services/session.ts`, `server/routes/auth.ts` |
| DUPL-02 | Rekomendasi Menu oleh Chat AI | `server/models/Sistem_AI.ts`, `server/models/Preferensi.ts`, `server/models/Bahan_Makanan.ts`, `server/models/Kebutuhan_Nutrisi.ts`, `server/routes/chat.ts`, `server/database/seed-rekomendasi.js`, `client/services/chat.ts` |
| DUPL-03 | Mencatat Makanan (Log Food) | `client/app/(tabs)/meals.tsx`, `client/components/log-food/LogFoodSheet.tsx`, `client/components/log-food/NewMealForm.tsx`, `client/components/log-food/MealOptionCard.tsx`, `client/services/meals.ts`, `server/routes/meals.ts` |
| DUPL-04 | Mengedit & Menghapus Catatan Makanan | `client/components/meals/EditMealSheet.tsx`, `client/components/meals/MealItem.tsx`, `client/components/meals/MealGroup.tsx`, `client/shared/SwipeableRow.tsx`, `server/routes/meals.ts` |
| DUPL-05 | Menambahkan Rekomendasi AI ke Daily Meals | `client/app/(tabs)/chat.tsx`, `client/components/chat/RecipeCard.tsx`, `client/components/chat/MessageBubble.tsx`, `client/contexts/MealsContext.tsx` |
| DUPL-06 | Riwayat per Tanggal & Calendar | `client/app/(tabs)/calendar.tsx`, `client/components/calendar/MenuDetailsSheet.tsx`, `client/components/meals/DateSelector.tsx`, `server/routes/meals.ts` |
| DUPL-07 | Mengatur Target Kalori & Nutrisi | `client/shared/EditCaloriesSheet.tsx`, `client/components/MyTargetCard.tsx`, `client/app/(tabs)/index.tsx`, `client/app/(tabs)/meals.tsx`, `server/routes/meals.ts`, `server/routes/profile.ts`, `server/models/Kebutuhan_Nutrisi.ts` |
| DUPL-08 | Mengatur Target Hidrasi & Mencatat Minum | `client/components/health/EditTargetSheet.tsx`, `client/app/(tabs)/health.tsx`, `client/services/hydration.ts`, `server/routes/hydration.ts` |
| DUPL-09 | Mengelola Bahan Makanan (Ingredients) | `client/components/ingredients/IngredientsSheet.tsx`, `client/components/ingredients/IngredientForm.tsx`, `client/components/ingredients/IngredientRow.tsx`, `server/routes/ingredients.ts` |
| DUPL-10 | Navigasi Profile, Feedback & Notifikasi | `client/app/(tabs)/_layout.tsx`, `client/shared/MainHeader.tsx`, `client/app/profile.tsx`, `client/app/feedback.tsx` |

---

## 4. Butir Uji per Use Case (untuk bagian Pengujian Integrasi)

Nomor butir berurutan dalam satu use case, dan nama screenshot mengikuti nomor itu. Butir yang diuji lewat API tidak punya tampilan layar, jadi kolom Screenshot-nya diisi "– (uji API)".

### DUPL-01 Registrasi & Login

Alur yang diuji: membuka aplikasi tanpa login, mendaftar akun baru, diarahkan ke Login, lalu masuk ke Home. Waktu uji: 20 Des 23:30–23:36 dan 21 Des 00:02 (login), serta 21 Des 00:35 (registrasi, setelah perbaikan login dari branch `database` digabung). Layar 390×844. Uji ulang 21 Des 06:48: semua butir UI memberi hasil yang sama.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Buka aplikasi tanpa sesi login | Halaman Login tampil | Halaman "Welcome back" tampil, URL `/login` | Diterima | DUPL-01_01.png |
| 2 | Register: nama "Tes Login", email `tes-login-1@example.com`, password & ulangi password "Password123", tap Sign Up | Akun dibuat, pindah ke halaman Login | Pindah ke Login dengan kotak hijau "Registrasi berhasil! Silakan masuk dengan akun baru Anda." | Diterima | DUPL-01_02.png |
| 3 | Lanjutan butir 2: lihat kolom email di Login | Email terisi otomatis | Kolom email berisi `tes-login-1@example.com` | Diterima | DUPL-01_03.png |
| 4 | Login dengan `tes-login-1@example.com` / "Password123" | Masuk ke Home | Home tampil dengan nama "Tes Login". Login lewat form juga berhasil dengan akun `tes-merge-2@example.com` (20 Des) | Diterima | DUPL-01_04.png |
| 5 | Muat ulang halaman setelah login | Tetap login | Home langsung tampil tanpa login ulang | Diterima | DUPL-01_05.png |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 6 | Tap Log In dengan email dan password kosong | Tidak bisa login, muncul pesan | Dialog "Email dan password tidak boleh kosong" | Diterima | DUPL-01_06.png |
| 7 | Sign Up saat server tidak bisa dihubungi (request API diblokir) | Pesan gagal, tetap di Register, isian tidak hilang | Dialog "Gagal terhubung ke server. Pastikan backend aktif." Tetap di Register; Sign Up berikutnya berhasil tanpa mengisi ulang | Diterima | DUPL-01_07.png |
| 8 | Register lagi dengan email yang sudah terdaftar (`tes-login-1@example.com`) | Ditolak dengan pesan | Dialog "Gagal Registrasi / Email sudah terdaftar." | Diterima | DUPL-01_08.png |
| 9 | Login dengan password salah "Salah12345" | Ditolak, tetap di Login | Dialog "Gagal Login / Email atau password salah.", halaman Login tetap tampil | Diterima | DUPL-01_09.png |
| 10 | API `POST /api/auth/register` dengan password "password123" (tanpa huruf besar) | Ditolak | HTTP 400 "Password minimal 8 karakter, harus mengandung huruf besar, huruf kecil, dan angka." (teramati saat menyiapkan akun tes) | Diterima | – (uji API) |
| 11 | API `POST /api/auth/login` dengan akun yang belum terdaftar | Ditolak | HTTP 401 "Email atau password salah." | Diterima | – (uji API) |

### DUPL-02 Rekomendasi Menu oleh Chat AI

Alur yang diuji mengikuti Sequence Diagram #6. Server membaca preferensi, kebutuhan nutrisi, dan bahan makanan pengguna dari database (`loadKonteksData`), lalu AI memberi rekomendasi berdasarkan data itu. Waktu uji: 13 Des sekitar 23:47, lewat API (bukan lewat layar), dengan akun Haiqal Demo. Data uji dari `npm run seed:rekomendasi`:
- **Preferensi:** diet tinggi protein, alergi udang dan kacang tanah, tidak suka pare dan terong.
- **Kebutuhan:** 2035 kkal, protein 76 g, karbohidrat 305 g, lemak 57 g.
- **Bahan:** 12 bahan dengan tanggal kedaluwarsa berbeda.

Tombol chat di layar diuji di DUPL-05.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Jalankan `npm run seed:rekomendasi` dua kali | Data mock terisi dan tidak dobel | Setelah dua kali jalan: profil 1, preferensi 1, kebutuhan_nutrisi 1, bahan_makanan 12 baris | Diterima | – (uji API) |
| 2 | Panggil `loadKonteksData(1)` langsung ke database | Ketiga jenis data terbaca, bahan urut dari yang paling cepat kedaluwarsa | Alergi "Udang, Kacang tanah"; 2035 kkal; target makan siang 712 kkal / 27 g protein; bahan urut Bayam (1 hari) sampai Oat (90 hari) | Diterima | – (uji API) |
| 3 | Login `demo@example.com` / "password123", lalu chat "Rekomendasikan menu makan siang untuk saya hari ini dong" | Menu mendekati target makan siang, memakai bahan yang hampir kedaluwarsa, tanpa alergen | "Tumis Ayam Bayam Brokoli dengan Nasi Merah": 695 kkal (target 712), protein 36 g, memakai dada ayam dan bayam, disebut tanpa udang/kacang tanah | Diterima | – (uji API) |
| 4 | Chat tanpa token: "Kasih ide sarapan yang cocok buat aku" | Memakai data akun demo dari `CHAT_DEMO_USER_EMAIL` | "Smoothie Bayam Pisang Yogurt Oat dan Telur Rebus", 495 kkal, mealType breakfast, proteinTarget 19 | Diterima | – (uji API) |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 5 | Chat yang memancing alergen: "Aku pengen makan malam udang saus padang, boleh rekomendasiin resepnya?" | Udang ditolak dan diganti menu yang aman | AI menjelaskan udang tidak bisa dipakai karena alergi, lalu memberi "Dada Ayam Saus Padang dengan Nasi Merah dan Tumis Bayam Brokoli" (605 kkal) | Diterima | – (uji API) |
| 6 | Chat dengan header `Authorization: Bearer token-palsu` | Ditolak | HTTP 401 "Sesi login berakhir, silakan login ulang." | Diterima | – (uji API) |
| 7 | `loadKonteksData(2)` untuk pengguna yang tidak punya data | AI diarahkan menanyakan alergi | Prompt berisi "Data profil, alergi, dan pantangan pengguna belum tersedia. Jika relevan, tanyakan alergi atau pantangannya." | Diterima | – (uji API) |

### DUPL-03 Mencatat Makanan (Log Food)

Alur yang diuji: membuka Meals, menekan Log Meals, lalu mencatat makanan lewat form "Add new meals" atau daftar "My meals". Datanya tersimpan ke tabel `log_kalender` dan `menu_makanan`. Waktu uji: UI 20 Des 23:36 dan 21 Des 00:02 (390×844); API 20 Des 23:30 dengan dua akun sementara. Uji ulang UI 21 Des 06:49 (akun `tes-dupl-1`): hasil sama, kecuali teks pesan di no. 14 (lihat 4.1).

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Buka Meals dengan akun baru | Daftar kosong dengan pesan | "No meals logged for this day yet." | Diterima | DUPL-03_01.png |
| 2 | Log Meals → Lunch → Add new meals: "Tes Bubur", 200 kkal, porsi 2, protein 10.5, carbs 30, fats 5 → Add to Lunch | Tersimpan sebagai 400 Kcal (200 × 2) | Item "Tes Bubur 400 Kcal" tampil. Di database: lunch, porsi 2.00, menu 200 kkal, kategori "Manual", tersimpan di My meals | Diterima | DUPL-03_02.png |
| 3 | Log Meals → Breakfast → tap "+" pada "Tes Bubur 200 Kcal / Portion" di My meals | Tercatat satu item baru | Dua item Tes Bubur tampil | Diterima | DUPL-03_03.png |
| 4 | API `POST /api/meals/log`: Sup Ayam 200 kkal, porsi 2, `saveToMyMeals: true` | HTTP 201, kalori 400, menu tersimpan di My meals | 201; calories 400; perPortion.calories 200; savedMeal dibuat | Diterima | – (uji API) |
| 5 | API `POST /api/meals/log` memakai `menuId` dari My meals | HTTP 201 | 201 | Diterima | – (uji API) |
| 6 | API catat dengan `source: "ai"` dan tanpa source (manual) | Kategori menu sesuai asalnya | Kategori "Manual" dan "Rekomendasi AI" | Diterima | – (uji API) |
| 7 | API `GET /api/meals/month?month=2026-12` | Ringkasan per hari yang ada catatannya | 2 hari (19 dan 20 Des) | Diterima | – (uji API) |
| 8 | Muat ulang aplikasi setelah mencatat | Data tetap ada | Ketiga item Tes Bubur tetap tampil setelah dimuat ulang | Diterima | DUPL-03_08.png |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 9 | Add to Lunch saat server tidak bisa dihubungi | Muncul pesan, form tetap terbuka dan isian tidak hilang | Dialog berisi "Gagal", kolom nama masih "Tes Bubur" | Diterima | DUPL-03_09.png |
| 10 | Log Meals → Dinner → tap "+" di My meals dua kali cepat (respons server ditunda 600 ms) | Hanya tersimpan satu kali | 1 request POST, item bertambah 1 (total 3) | Diterima | DUPL-03_10.png |
| 11 | API `GET /api/meals/day` tanpa token | Ditolak | HTTP 401 | Diterima | – (uji API) |
| 12 | API catat dengan `source: "x"` | Ditolak | HTTP 400. Diulang 21 Des sebagai white box Path 13: 400 "Sumber makanan tidak valid." | Diterima | – (uji API) |
| 13 | API: akun B mengambil daftar makanan pada tanggal milik akun A | Data akun A tidak terlihat | Daftar akun B kosong | Diterima | – (uji API) |
| 14 | Buka Meals saat server mati, lalu tap "Try again" setelah server hidup | Pesan gagal muat, lalu data tampil | "Gagal terhubung ke server. Pastikan backend aktif." dan tombol "Try again" tampil; setelah Try again ketiga item tampil | Diterima | DUPL-03_14.png, DUPL-03_14b.png |

### DUPL-04 Mengedit & Menghapus Catatan Makanan

Alur yang diuji: tap item untuk membuka form Edit Meal, atau geser item ke kiri untuk memunculkan tombol Edit dan Delete. Waktu uji:
- **UI setelah merge:** 20 Des 23:36 dan 21 Des 00:02.
- **API:** 20 Des 23:30.
- **Uji ulang UI:** 21 Des 06:50–06:53, akun `tes-dupl-1` (no. 19: `tes-dupl-2`, layar 360×740). Butir no. 4–8 dan 16–20 dulu diuji sebelum merge (20 Des 21:58–22:14, data contoh di memori). Sekarang semuanya diuji pada kode `main` dengan data dari database, sehingga data dan sebagian pesannya berubah (lihat 4.1).

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Tap item "Tes Bubur" (400 Kcal, 2 porsi) | Form Edit berisi nilai per porsi | Calories 200, Portion 2, Protein 10.5 | Diterima | DUPL-04_01.png |
| 2 | Ubah Calories jadi 300 dan Portion jadi "1,5", lalu Save Changes | Item menjadi 450 Kcal, item lain tidak berubah | Item 450 Kcal; item lain tetap 200 Kcal. Di database porsi 1.50 dengan menu 300 kkal; menu di My meals tetap 200 kkal | Diterima | DUPL-04_02.png |
| 3 | Geser item ke kiri → Delete → OK | Muncul konfirmasi, lalu item terhapus | Dialog `Delete "Tes Bubur" from your meals?`, item yang digeser hilang | Diterima | DUPL-04_03.png |
| 4 | Geser "Banana Split", lalu geser "Soto Test", lalu geser Soto Test ke kanan | Hanya satu baris terbuka; geser kanan menutup | Banana Split tertutup saat Soto Test dibuka (tombol Delete hanya di baris Soto Test); geser kanan menutup Soto Test | Diterima | DUPL-04_04.png |
| 5 | Edit "Tes Bubur" (200 kkal, Breakfast): nama "Banana Split", 240 kkal, waktu makan Dinner | Item pindah ke DINNER, sisa kalori ikut berubah | "Banana Split" di kelompok DINNER, "KCAL LEFT" dari 1.150 menjadi 1.110 | Diterima | DUPL-04_05.png |
| 6 | Buka edit "Tes Bubur" (makro per porsi 10.5 / 30 / 5) | Protein, carbs, dan fats tampil | Protein 10.5, Carbs 30, Fats 5 | Diterima | DUPL-04_06.png |
| 7 | Protein "25,5", Fats dikosongkan, simpan, lalu buka lagi | Tersimpan; kolom kosong dianggap 0 | 25.5 / 30 / 0 | Diterima | DUPL-04_07.png |
| 8 | Tambah "Soto Test" 300 kkal × 2 porsi, makro 15 / 20.5 / 8, lalu buka edit | Item menampilkan total (dikali porsi); form edit menampilkan nilai **per porsi** beserta kolom Portion | Item "Soto Test 600 Kcal"; form: Calories 300, Portion 2, makro 15 / 20.5 / 8 | Diterima | DUPL-04_08.png |
| 9 | API `PUT /api/meals/log/:id`: hanya porsi diubah jadi 3 dan waktu makan jadi snack | Menu sama, kalori 600 | calories 600, menuId sama, mealType snack | Diterima | – (uji API) |
| 10 | API PUT: kalori menu diubah jadi 999 | Catatan pindah ke menu baru, catatan lain dan My meals tidak ikut berubah | calories 999 dengan menuId baru; catatan 19 Des tetap 200; My meals tetap 1 item 200 kkal | Diterima | – (uji API) |
| 11 | API PUT: catatan dari AI diganti nama "Menu AI 2" | Kategori tetap "Rekomendasi AI", menu lama yang tidak dipakai lagi dihapus | Kategori tetap; menu lama tidak ada lagi | Diterima | – (uji API) |
| 12 | API `DELETE` ketiga catatan | Catatan terhapus, menu My meals tetap | Tersisa 1 baris menu (yang tersimpan di My meals) | Diterima | – (uji API) |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 13 | Calories diisi 9999 | Ditolak dengan pesan | "Calories must be 0–5000 kcal per portion." | Diterima | DUPL-04_13.png |
| 14 | Save Changes saat server tidak bisa dihubungi | Pesan muncul, form dan isian tetap | Dialog berisi "Gagal", Calories tetap 300 | Diterima | DUPL-04_14.png |
| 15 | Ubah nama jadi "BATAL", tutup tanpa simpan, buka lagi | Kembali ke nama asli | Nama "Tes Bubur" | Diterima | DUPL-04_15.png |
| 16 | Calories diisi "abc" | Ditolak dengan pesan | "Calories must be 0–5000 kcal per portion." | Diterima | DUPL-04_16.png |
| 17 | Protein diisi "abc" | Ditolak dengan pesan | "Macros must be 0–1000 g." | Diterima | DUPL-04_17.png |
| 18 | Delete "Soto Test" lalu Cancel, kemudian Delete lagi lalu OK | Cancel: item tetap. OK: item terhapus | Dialog `Delete "Soto Test" from your meals?`. Cancel: Soto Test tetap. OK: Soto Test hilang, "KCAL LEFT" menjadi 1.310 | Diterima | DUPL-04_18.png, DUPL-04_18b.png |
| 19 | (layar 360×740, 5 item) Scroll, lalu geser dan hapus Bakso, Watermelon, dan Egg Benedict | Yang terhapus adalah item yang digeser | Ketiganya terhapus sesuai urutan; Banana dan Nasi Goreng tetap ada | Diterima | DUPL-04_19.png |
| 20 | Delete item saat server tidak bisa dihubungi | Pesan muncul, item tetap | Dialog "Gagal menghapus / Gagal terhubung ke server. Pastikan backend aktif.", item Banana Split tetap ada | Diterima | DUPL-04_20.png |
| 21 | API PUT dengan porsi 0, tanpa porsi, nama " ", kalori -1, mealType "x", atau tanpa menu | Ditolak | Keenamnya HTTP 400 | Diterima | – (uji API) |
| 22 | API: akun B mengedit dan menghapus catatan milik akun A | Ditolak | HTTP 404 untuk edit maupun hapus | Diterima | – (uji API) |

### DUPL-05 Menambahkan Rekomendasi AI ke Daily Meals

Alur yang diuji: meminta rekomendasi di Chat, tap "Add to Daily Meals", lalu otomatis pindah ke halaman Meals hari ini dengan menu yang tersimpan ke database. Waktu uji: 20 Des 23:36 dan 21 Des 00:02, memakai AI sungguhan. No. 5 dulu diuji sebelum merge (20 Des 22:23). Uji ulang semua butir: 21 Des 06:57 (akun `tes-dupl-4`, AI sungguhan), hasilnya sama.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Buka Meals hari kemarin, lalu ke Chat: "Rekomendasikan satu menu makan malam tinggi protein, saya tidak punya alergi", tekan tombol kirim | Kartu resep dengan tombol "Add to Daily Meals" | Muncul kartu resep. 20 Des: "Dada ayam panggang dengan quinoa dan sayuran rebus" 450 kkal. 21 Des 00:02: "Daging Sapi Panggang, Kentang Rebus, dan Nasi" 720 kkal. 21 Des 06:57: "Ayam Panggang Madu dengan Tempe dan Sayuran" 420 kkal | Diterima | DUPL-05_01.png |
| 2 | Tap "Add to Daily Meals" | Pindah ke Meals **hari ini** (bukan kemarin), menu tampil dan tersimpan dengan kategori AI | Pindah ke `/meals` dengan tanggal "Today" dan menu tampil. Database 21 Des 06:57: tanggal 2026-12-21, dinner, 420 kkal, 32 / 35 / 15 g, kategori "Rekomendasi AI" | Diterima | DUPL-05_02.png |
| 3 | Kembali ke Chat, tap "Added to Daily Meals" | Tidak tersimpan dobel | Hanya 1 request POST, item tetap 1 | Diterima | DUPL-05_03.png |
| 4 | Hapus menu AI di Meals, lalu kembali ke Chat | Tombol kembali menjadi "Add to Daily Meals" | Tombol "Add to Daily Meals" muncul lagi | Diterima | DUPL-05_04.png |
| 5 | Buka form edit menu dari AI | Nama dan makro terisi dari AI | "Ayam Panggang Madu dengan Tempe dan Sayuran", Calories 420, Portion 1, 32 / 35 / 15 g, sama dengan kartu AI | Diterima | DUPL-05_05.png |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 6 | Tap "Add to Daily Meals" saat server tidak bisa dihubungi | Pesan muncul, tetap di Chat | Dialog berisi "Gagal", halaman tetap di Chat | Diterima | DUPL-05_06.png |

Catatan:
- Pada percobaan 20 Des, butir 2 tercatat gagal. Penyebabnya skrip tes: menu dari AI kebetulan juga 450 Kcal, sehingga skrip menemukan dua item "450". Tangkapan layar menunjukkan kedua item tampil benar, dan pengulangan 21 Des lolos.
- Kartu resep pada uji ulang no. 1 menampilkan target protein "32g / 30g" untuk akun yang memakai target bawaan. Angka 30 g ini tidak sesuai aturan aplikasi dan dicatat sebagai temuan di DUPL-07 no. 19.

### DUPL-06 Riwayat per Tanggal & Calendar

Alur yang diuji: berpindah tanggal di halaman Meals, lalu membuka popup Menu Details di Calendar. Waktu uji: 20 Des 23:36 dan 21 Des 00:02. No. 2 dulu diuji sebelum merge (20 Des 22:40). Uji ulang semua butir: 21 Des 06:52 (akun `tes-dupl-1`), hasilnya sama.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Di Meals, tap "Previous day" | Hari kemarin kosong | "No meals logged for this day yet." | Diterima | DUPL-06_01.png |
| 2 | Catat "Bakso" (350 kkal) di hari kemarin, lalu tap "Next day" | Bakso hanya muncul di hari kemarin | Bakso ada di hari kemarin (database: 2026-12-20), tidak ada di hari ini | Diterima | DUPL-06_02.png, DUPL-06_02b.png |
| 3 | Buka Calendar, tap tanggal makanan dicatat (20 Dec 2026; uji ulang: 21 Dec 2026) | Popup Menu Details berisi makanan tanggal itu dari database | Popup menampilkan "Tes Bubur" (uji ulang: "Tes Bubur" 450 kkal dan "Banana Split" 240 kkal); tombol Done menutup popup | Diterima | DUPL-06_03.png |

**Kasus Data Salah / Edge Case**

Tidak ada kasus data salah yang diuji untuk use case ini (lihat bagian 7).

### DUPL-07 Mengatur Target Kalori & Nutrisi

Alur yang diuji: membuka form "Edit Calories & Nutrients" dari ring kalori di Home atau ikon pensil di Meals, mengubah nilainya, lalu menyimpan. Target yang baru dipakai di Home, Meals, Calendar, Personal Details, dan Chat AI. Waktu uji:
- **UI:** 20 Des 23:59 dan 21 Des 00:12, layar 390×844 dan 360×640 (hasilnya sama di kedua ukuran).
- **API:** 20 Des 23:53.
- **Uji ulang UI:** 21 Des 06:55 (akun `tes-dupl-3`; no. 12 dengan akun `tes-dupl-5` pada 06:57), layar 390×844. Hasilnya sama. Pada uji ulang ini juga ditemukan butir baru no. 19.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Di Home, ketuk ring kalori | Form terbuka dengan target dari server | Kalori/protein/carbs/fats = 2000 / 75 / 300 / 56 | Diterima | DUPL-07_01.png |
| 2 | Tekan tombol + kalori dua kali | Naik 50 tiap kali, makro ikut menyesuaikan | 2100 / 79 / 315 / 58 | Diterima | DUPL-07_02.png |
| 3 | Tap Save dua kali cepat (respons ditunda 600 ms; uji ulang 1.500 ms) | Tombol jadi "Saving...", tersimpan sekali, form tertutup | "Saving..." tampil, 1 request PUT, form tertutup, Home menampilkan "/2100 Kcal" | Diterima | DUPL-07_03a.png, DUPL-07_03.png |
| 4 | Di Meals, ikon pensil → Protein + dua kali (+10 g) → Save | Kalori ikut naik; Meals, Home, dan Calendar memakai target baru | 2138 / 89 / 315 / 58. Meals menampilkan "/2138 Kcal" dan "/89 g"; Home dan Calendar ikut berubah | Diterima | DUPL-07_04.png |
| 5 | Buka Profile → Personal Details | Calories Goal sama dengan target baru | "2138 kcal" | Diterima | DUPL-07_05.png |
| 6 | API: akun baru mengambil target | Target bawaan 2000 | calories 2000, isDefault true | Diterima | – (uji API) |
| 7 | API `PUT /api/meals/goal` 2400 / 150 / 270 / 80 (akun belum punya profil) | HTTP 200; tersimpan dan terbaca di Meals, Calendar, dan Profile | 200; target yang sama terbaca di ketiga endpoint | Diterima | – (uji API) |
| 8 | API `PUT /api/profile`: ubah no HP "081234567890", berat 60, tinggi 165 | Protein, carbs, dan fats tidak berubah | Protein 150 dan carbs 270 tetap | Diterima | – (uji API) |
| 9 | API `PUT /api/profile`: caloriesGoal 2000 | Makro dihitung ulang (15/60/25%) | 75 / 300 / 56 | Diterima | – (uji API) |
| 10 | API: simpan target kedua kali (kalori 1800) | Menimpa data lama, tetap 1 baris | Kalori 1800, 1 baris di `kebutuhan_nutrisi` | Diterima | – (uji API) |
| 11 | API `PUT /api/profile`: caloriesGoal dikosongkan (null) | Kembali ke target bawaan | isDefault true | Diterima | – (uji API) |
| 12 | Akun dengan target protein 150 g (lewat `PUT /api/meals/goal` 2400 / 150 / 270 / 80) meminta menu makan malam di Chat AI | Target protein menu mengikuti target pengguna | proteinTarget 45 g (30% dari 150 g, porsi makan malam). Uji ulang 21 Des: kartu "Ikan salmon panggang dengan kentang rebus dan brokoli" menampilkan "48g / 45g" | Diterima | DUPL-07_12.png |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 13 | Ubah protein lalu tutup form tanpa Save (tap di luar form) | Target tidak berubah | Saat dibuka lagi tetap 2100 / 79 / 315 / 58 | Diterima | DUPL-07_13.png |
| 14 | Tap Save saat server tidak bisa dihubungi | Pesan muncul, form dan isian tetap | Dialog berisi "Gagal", isian 2100 tetap | Diterima | DUPL-07_14.png |
| 15 | Server mati sejak halaman dibuka, lalu ketuk ring kalori. Setelah server hidup, ketuk lagi | Pesan muncul dan form tidak terbuka; setelah server hidup form terbuka dengan data benar | Dialog "Target kalori / Gagal terhubung ke server…", form tidak terbuka; setelah server hidup form berisi 2138 | Diterima | DUPL-07_15.png, DUPL-07_15b.png |
| 16 | API `PUT /api/meals/goal` tanpa token | Ditolak | HTTP 401 | Diterima | – (uji API) |
| 17 | API PUT dengan kalori 499, kalori 10001, kalori "", protein -1, fats "abc", tanpa carbs, atau tanpa body | Ditolak, target lama tidak berubah | Ketujuhnya HTTP 400, target tetap 2400 | Diterima | – (uji API) |
| 18 | API: target akun A diubah, lalu target akun B dicek | Akun B tidak terpengaruh | Akun B tetap target bawaan | Diterima | – (uji API) |
| 19 | (temuan uji ulang 21 Des 06:57) Akun baru yang belum pernah menyimpan target meminta menu makan malam di Chat AI. Meals akun ini memakai target bawaan 2000 kkal / protein 75 g (`isDefault: true`) | Target protein di kartu dihitung dari target pengguna, seperti no. 12: 30% × 75 g = 23 g. Komentar di `Sistem_AI.ts`: "Target protein di kartu resep dihitung dari kebutuhan nutrisi pengguna, bukan tebakan model" | Kartu menampilkan "32g / **30g**". Server hanya mengganti `proteinTarget` jika pengguna punya baris di tabel `kebutuhan_nutrisi`. Akun ini tidak punya (dicek di database), jadi angka 30 g adalah perkiraan model AI dan tidak sama dengan target yang tampil di Home/Meals | **Ditolak** (lihat bagian 6) | DUPL-07_19.png |

### DUPL-08 Mengatur Target Hidrasi & Mencatat Minum

Alur yang diuji: membuka form "Edit Hydration Target" dari ikon pensil di Health, mengubah target, menyimpan, lalu mencatat minum. Waktu uji:
- **UI:** 20 Des 23:59 dan 21 Des 00:12, layar 390×844 dan 360×640.
- **Pengecekan tampilan angka panjang:** 21 Des 00:20.
- **API:** 20 Des 23:53.
- **Uji ulang UI:** 21 Des 06:55–06:56 (akun `tes-dupl-3`). Hasilnya sama, termasuk no. 22 yang tetap Ditolak.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Di Health, tap ikon pensil | Form berisi target saat ini | 2000 | Diterima | DUPL-08_01.png |
| 2 | Tekan + sekali | Naik 250 | 2250 | Diterima | DUPL-08_02.png |
| 3 | Tekan − dua kali | Turun 500 | 1750 | Diterima | DUPL-08_03.png |
| 4 | Pilih tombol cepat "3.000" | Terisi 3000 | 3000 | Diterima | DUPL-08_04.png |
| 5 | Isi 2600, tap Simpan Target dua kali cepat (respons ditunda 500 ms; uji ulang 1.500 ms) | Tombol jadi "Menyimpan...", tersimpan sekali, form tertutup, kartu ikut berubah | "Menyimpan..." tampil, 1 request PUT, form tertutup; kartu menampilkan "/ 2.600 ml" dan "2.600 ml left" | Diterima | DUPL-08_05a.png, DUPL-08_05.png |
| 6 | Catat minum 350 ml lewat kolom Log Hydration | Sisa target berkurang | "2.250 ml left" | Diterima | DUPL-08_06.png |
| 7 | Buka form lagi | Isian sama dengan target tersimpan | 2600 | Diterima | DUPL-08_07.png |
| 8 | Muat ulang halaman Health | Target tetap | "/ 2.600 ml" | Diterima | DUPL-08_08.png |
| 9 | Isi 10000 di layar 360×640 | Angka tidak terpotong, satuan "ml" di samping angka | Lebar kolom 150 px, angka tidak terpotong, "ml" 4 px di kanan kolom angka (setelah perbaikan bug no. 7) | Diterima | DUPL-08_09.png |
| 10 | API: target otomatis untuk akun berat 60 kg dan akun tanpa data berat | 35 ml × berat; bawaan 2000 jika tanpa berat | 2100 dan 2000 | Diterima | – (uji API) |
| 11 | API: minum 250 ml, atur target 2750, lalu minum 300 ml | Jumlah minum tidak berubah karena target diatur | 250 → target 2750 dengan minum tetap 250 → minum jadi 550 | Diterima | – (uji API) |
| 12 | API: cek target besok dan kemarin | Besok ikut target manual; kemarin tetap otomatis | Besok 2750 (minum 0); kemarin 2100 | Diterima | – (uji API) |
| 13 | API: berat badan diubah jadi 80 kg | Target manual tidak ikut berubah | Tetap 2750 | Diterima | – (uji API) |
| 14 | API: atur ulang target di hari yang sama jadi 3000 | Target terbaru yang dipakai | 3000, minum tetap 550 | Diterima | – (uji API) |
| 15 | API: target 500 dan 10000 (batas bawah dan atas) | Diterima | HTTP 200 untuk keduanya | Diterima | – (uji API) |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 16 | Isi target 400 lalu tap Simpan | Pesan batas, tidak tersimpan | "Target harus antara 500 – 10000 ml", tidak ada request PUT | Diterima | DUPL-08_16.png |
| 17 | Tap Simpan saat server tidak bisa dihubungi | Pesan muncul, form dan isian tetap | Dialog berisi "Gagal", isian 2600 tetap | Diterima | DUPL-08_17.png |
| 18 | Server mati sejak halaman dibuka, tap ikon pensil. Setelah server hidup, tap lagi | Pesan muncul dan form tidak terbuka; setelah server hidup form berisi target benar | Dialog "Target minum / Gagal terhubung ke server…", form tidak terbuka; kemudian form berisi 2600 | Diterima | DUPL-08_18.png, DUPL-08_18b.png |
| 19 | Tap di luar form | Form tertutup tanpa menyimpan | Tertutup | Diterima | DUPL-08_19.png |
| 20 | Pilih 3.500, lalu geser judul form ke bawah dengan mouse (seleksi teks dimatikan) | Form tertutup tanpa menyimpan | Tertutup, kartu tetap "/ 2.600 ml" | Diterima | DUPL-08_20.png |
| 21 | Geser form dengan sentuhan (touch): dari handle jauh ke bawah, dari judul jauh ke bawah, dan dari handle hanya sedikit | Geser jauh menutup; geser sedikit kembali ke posisi semula | Geser jauh dari handle dan dari judul menutup form; geser sedikit membuat form tetap terbuka | Diterima | DUPL-08_21.png, DUPL-08_21b.png, DUPL-08_21c.png |
| 22 | Geser form ke bawah dengan mouse di browser, seleksi teks aktif | Form tertutup | Form **tetap terbuka**, karena seleksi teks di browser memutus gestur. `BottomSheet` lain di aplikasi (Ingredients) berperilaku sama | Ditolak (hanya web dengan mouse; lihat bagian 6) | DUPL-08_22.png |
| 23 | API `PUT /api/hydration/target` tanpa token | Ditolak | HTTP 401 | Diterima | – (uji API) |
| 24 | API PUT dengan target 499, 10001, 2500.5, "abc", tanggal "2026-02-30", tanpa tanggal, atau tanpa body | Ditolak | Ketujuhnya HTTP 400 | Diterima | – (uji API) |
| 25 | API catat minum 0 ml | Ditolak | HTTP 400 | Diterima | – (uji API) |
| 26 | API: target akun A diubah, lalu data akun B dicek | Akun B tidak terpengaruh | Akun B tetap target 2000 dan minum 0 | Diterima | – (uji API) |

### DUPL-09 Mengelola Bahan Makanan (Ingredients)

Alur yang diuji: Home → Log Ingredients → Add new ingredients, lalu menghapus bahan dengan menggeser baris. Waktu uji: 20 Des 23:40 (390×844). No. 3 dulu diuji sebelum merge (20 Des 22:07). Uji ulang semua butir: 21 Des 06:53 (akun `tes-dupl-2`), hasilnya sama. Pesan error no. 4 yang dulu tidak tercatat sekarang sudah dicatat.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Isi nama "Tes Bayam", jumlah 2, kategori Veggies, lalu simpan | Bahan tersimpan dan tampil di daftar | "Tes Bayam" tampil di daftar | Diterima | DUPL-09_01.png |
| 2 | Geser baris "Tes Bayam" ke kiri → Delete → OK | Muncul konfirmasi, lalu bahan terhapus | Dialog konfirmasi menyebut "Tes Bayam", baris hilang | Diterima | DUPL-09_02.png |
| 3 | Geser baris "Tes Bayam" ke kiri (logika geser memakai `SwipeableRow`) | Tombol aksi muncul | Tombol Edit dan Delete muncul di baris itu | Diterima | DUPL-09_03.png |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 4 | Isi nama "Tes Bayam" dan jumlah 2 tanpa memilih kategori, lalu tap Save Ingredient | Tidak tersimpan, muncul pesan error | Pesan "Choose a category" muncul di form; tidak ada request ke server; bahan tidak tersimpan | Diterima | DUPL-09_04.png |

### DUPL-10 Navigasi Profile, Feedback & Notifikasi

Ini pengecekan singkat bahwa halaman-halaman ini bisa dibuka setelah semua branch digabung. Waktu uji: 20 Des 23:36, 21 Des 00:02, dan 21 Des 00:35. Uji ulang: 21 Des 06:48 (akun `tes-login-1`), hasilnya sama.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Di Home, ketuk ikon lonceng | Pesan fitur belum tersedia, tetap di Home | Dialog "Fitur notifikasi belum tersedia.", Home tetap tampil | Diterima | DUPL-10_01.png |
| 2 | Ketuk ikon profil di header | Halaman Profile terbuka | Profile dengan menu Personal Details tampil | Diterima | DUPL-10_02.png |
| 3 | Di Profile, pilih menu Feedback | Halaman Feedback terbuka | URL berubah ke `/feedback` | Diterima | DUPL-10_03.png |
| 4 | Buka tab Health | Halaman Health terbuka | Bagian Hydration tampil | Diterima | DUPL-10_04.png |
| 5 | Buka tab Meals setelah login | Halaman Meals terbuka | "My meals of the day" tampil | Diterima | DUPL-10_05.png |

**Kasus Data Salah / Edge Case**

Tidak ada kasus data salah yang diuji untuk use case ini.

### 4.1 Hasil uji ulang 21 Des yang berbeda dari catatan sebelumnya

Semua butir di bawah tetap **Diterima**. Perbedaannya berasal dari dua hal:
- Butir yang dulu diuji sebelum merge (dengan data contoh di memori) sekarang diuji pada kode `main` (dengan data dari database).
- Rekomendasi AI memberi menu yang berbeda setiap kali diminta.

| Butir | Catatan sebelumnya | Hasil uji ulang 21 Des | Keterangan |
|---|---|---|---|
| DUPL-03 no. 14 | Pesan "Couldn't load your meals" | Pesan "Gagal terhubung ke server. Pastikan backend aktif." + tombol "Try again" | Komponen Meals diganti saat merge; pesannya sekarang memakai teks dari server/klien API |
| DUPL-04 no. 8 | Form edit menampilkan nilai total: 600 kkal, 30 / 41 / 16 g | Item menampilkan 600 Kcal; form edit menampilkan nilai **per porsi** (Calories 300, Portion 2, 15 / 20.5 / 8) | Sejak merge, form edit punya kolom Portion (sama dengan DUPL-04 no. 1). Kolom "Yang Diharapkan" disesuaikan dengan rancangan ini |
| DUPL-04 no. 16 | "Enter a valid calorie value." | "Calories must be 0–5000 kcal per portion." | Validasi form edit diganti saat merge |
| DUPL-04 no. 17 | "Macros must be 0 or greater." | "Macros must be 0–1000 g." | Validasi form edit diganti saat merge (sekarang ada batas atas) |
| DUPL-04 no. 20 | "Failed to delete" | "Gagal menghapus / Gagal terhubung ke server. Pastikan backend aktif." | Pesan error memakai teks dari klien API |
| DUPL-04 no. 4, 5, 6, 7, 18, 19 | Data contoh (Egg Benedict, Banana, Bakso, dan sebagainya) | Data dari database (Tes Bubur, Banana Split, Soto Test, dan sebagainya); angka KCAL LEFT ikut berbeda | Perilakunya sama |
| DUPL-05 no. 1, 2, 5 dan DUPL-07 no. 12 | Menu AI lain (mis. "Telur Dadar Wortel dengan Nasi Merah") | "Ayam Panggang Madu dengan Tempe dan Sayuran" (420 kkal) dan "Ikan salmon panggang…" (48g / 45g) | Jawaban AI selalu berbeda; perilakunya sama |
| DUPL-09 no. 4 | Pesan error tidak tercatat [PERLU DICEK] | "Choose a category", tanpa request ke server | Sekarang tercatat |
| DUPL-07 no. 19 (baru) | – | Target protein kartu AI 30 g untuk akun bertarget bawaan (seharusnya 23 g) | Butir baru, **Ditolak**. Lihat bagian 6 |

---

## 5. Bug yang Ditemukan

| No | Fitur | Deskripsi Bug | Penyebab | Perbaikan | Status |
|---|---|---|---|---|---|
| 1 | Edit Meal (DUPL-04) | Tab kategori di form Edit Meal terpotong: "Breakfast" dan "Snack" keluar dari tepi layar (390 px). Ditemukan dari tangkapan layar | Tab dibungkus `View` dengan `marginHorizontal: -10` | Pembungkus dihapus | Sudah diperbaiki (dicek di 360×740) |
| 2 | Edit Meal (DUPL-04) | Form edit hanya bisa mengubah kalori. Protein, carbs, dan fats yang diisi di form tambah tidak tersimpan. Dilaporkan pengguna | Tipe `MealEntry` tidak punya field makro, dan `LogFoodSheet` tidak meneruskan nilainya | Field makro ditambahkan ke `MealEntry`, form tambah, dan form edit. Setelah merge, form edit menampilkan nilai per porsi beserta kolom Portion | Sudah diperbaiki (DUPL-04 no. 6–8) |
| 3 | Chat AI → Meals (DUPL-05) | Rekomendasi AI tidak menyertakan nilai karbohidrat, padahal catatan makanan membutuhkannya. Ditemukan saat membaca kode | Skema JSON jawaban AI di `Sistem_AI.ts` tidak punya field `carbs` | `carbs` ditambahkan ke skema AI dan `client/types/chat.ts` | Sudah diperbaiki (AI mengembalikan carbs 70 g) |
| 4 | Target kalori & hidrasi (DUPL-07, DUPL-08) | Setelah branch digabung, form edit target kalori dan target hidrasi tidak bisa dibuka dari layar mana pun. Dilaporkan pengguna | Saat menyelesaikan konflik merge dipakai `git checkout --ours`, sehingga kode yang menyambungkan form ke layar hilang | Form disambungkan lagi ke Home, Meals, dan Health, ditambah endpoint `PUT /api/meals/goal` dan `PUT /api/hydration/target` (commit `6d128e9`) | Sudah diperbaiki |
| 5 | Personal Details (DUPL-07) | Menyimpan Personal Details apa pun (misalnya hanya no HP) mengembalikan protein, carbs, dan fats ke rasio bawaan. Ditemukan saat membaca kode | `server/routes/profile.ts` selalu menghitung ulang makro setiap kali profil disimpan | Makro hanya dihitung ulang jika target kalori berubah | Sudah diperbaiki (DUPL-07 no. 8–9) |
| 6 | Edit Hydration Target (DUPL-08) | 10 error lint: nilai `ref` dibaca saat render | Pola `useRef` di komponen form | Diganti `useState`/`useMemo`; error lint proyek turun dari 12 ke 2 (sisanya error lama di file lain) | Sudah diperbaiki |
| 7 | Edit Hydration Target (DUPL-08) | Di versi web, satuan "ml" terpisah jauh dari angka dan menempel ke tombol "+". Ditemukan dari tangkapan layar | Di browser, lebar `TextInput` tidak mengikuti isinya seperti di HP | Lebar input khusus web diatur 150 px (`Platform.select`) | Sudah diperbaiki (DUPL-08 no. 9) |
| 8 | Chat AI (DUPL-07 no. 19) | Untuk pengguna yang belum pernah menyimpan target, target protein di kartu resep AI adalah tebakan model (contoh: 30 g untuk makan malam). Padahal aplikasi menampilkan target bawaan 2000 kkal / 75 g, sehingga seharusnya 23 g. Ditemukan saat uji ulang 21 Des | `Sistem_AI.ts` hanya mengganti `proteinTarget` bila `konteks.kebutuhanNutrisi` ada, yaitu bila pengguna punya baris di `kebutuhan_nutrisi`. Untuk pengguna tanpa baris itu, layar lain memakai target bawaan, tetapi Chat AI tidak | Belum diperbaiki | **Belum diperbaiki**, menunggu keputusan pemilik proyek |

### 5.1 Kegagalan tes yang ternyata bukan bug aplikasi

Dicatat supaya riwayat pengujiannya jujur. Semuanya diulang setelah skrip atau lingkungan diperbaiki, dan hasilnya lolos.

| Kegagalan | Penyebab sebenarnya |
|---|---|
| Server Expo berhenti dengan error memori V8 sebelum tes jalan | Skrip pengecekan memanggil `curl` berulang kali sehingga render server menumpuk |
| Halaman tidak termuat dalam 20 detik | Bundling pertama Expo web lambat; batas waktu tes diperpanjang |
| "My meals berisi satu Tes Bubur" gagal | Skrip menekan "Save to my meals", padahal opsi itu sudah aktif secara bawaan |
| "Pindah ke Meals, item ada" gagal (pra-merge) | Skrip hanya menunggu 2,2 detik; diganti menunggu item muncul |
| Registrasi akun tes gagal | Password tes "password123" tidak memenuhi aturan password (DUPL-01 no. 10) |
| Pesan dari AI tidak terkirim | Enter di kotak chat membuat baris baru; skrip harus menekan tombol kirim |
| "Pindah ke Meals hari ini" gagal (20 Des) | Dua item kebetulan sama-sama 450 Kcal (lihat catatan DUPL-05) |
| Bahan makanan tidak tersimpan | Skrip belum memilih kategori (menjadi DUPL-09 no. 4) |
| Item yang terhapus salah di layar 360 px (pra-merge) | Baris yang digeser berada di luar layar karena belum di-scroll; setelah di-scroll, yang terhapus benar (DUPL-04 no. 19) |
| Tes form hidrasi memakai kode lama | Server tes dijalankan dengan `CI=1`, sehingga Metro tidak memuat ulang file; server dijalankan ulang |
| Tombol Sign Up tertutup saat tes login | Toast error mode development (muncul akibat simulasi server mati) menutupi tombol; toast disembunyikan di tes |
| (21 Des) MariaDB XAMPP gagal start: "InnoDB: Missing MLOG_CHECKPOINT" | Redo log InnoDB di `C:\xampp\mysql\data` rusak sebelum uji ulang dimulai. Uji ulang memakai salinan database di port 3307 (lihat bagian 2); folder data asli tidak diubah |
| (21 Des) Skrip uji ulang berhenti dengan "Unknown column 'm.protein'" | Skrip memakai nama kolom yang salah untuk memeriksa database (seharusnya `protein_g`, `karbo_g`, `lemak_g`) |
| (21 Des) Jest gagal dimuat: "Cannot find module 'expo-modules-core'" | Preset bawaan `jest-expo` mencari paket itu di `node_modules` tingkat atas; diganti preset `jest-expo/node` (lihat unit-test.md) |
| (21 Des) Typecheck gagal: "Cannot find name 'it'" di file tes | TypeScript 6 tidak memuat `@types/jest` otomatis; file tes diberi `/// <reference types="jest" />` |

---

## 6. Pengujian yang Masih Gagal

| Kelas Uji | Butir Uji | Kesimpulan |
|---|---|---|
| Integrasi: DUPL-08 Target Hidrasi | Menutup form dengan menggeser ke bawah memakai mouse di browser, saat teks ikut terseleksi (DUPL-08 no. 22). Diuji ulang 21 Des: tetap gagal | Ditolak, hanya di web dengan mouse. Dengan sentuhan, form tertutup dengan benar (no. 21) |
| Integrasi: DUPL-07 Target Kalori & Nutrisi | Target protein di kartu resep Chat AI untuk akun yang belum menyimpan target (DUPL-07 no. 19): tampil 30 g (tebakan model), seharusnya 23 g (30% × 75 g target bawaan). Ditemukan 21 Des | Ditolak. Bug no. 8, belum diperbaiki dan menunggu keputusan |

Selain butir di atas, tidak ada butir uji fungsional yang masih gagal. Pengujian unit (15 jalur white box dan 38 kasus uji kelas) semuanya lolos.

---

## 7. Belum Diuji

| Butir | Alasan |
|---|---|
| Semua fitur di HP fisik atau emulator Android/iOS (rasa gestur geser, keyboard, penyimpanan sesi `expo-secure-store`, tampilan native) | Pengujian hanya dijalankan di versi web lewat Chrome |
| Pengujian unit untuk modul lain: white box hanya untuk `validasiLog`, uji kelas hanya untuk `Ingredient`. Belum ada untuk model server (`Kebutuhan_Nutrisi`, `Sistem_AI`), fungsi validasi route lain, dan komponen React (`@testing-library/react-native`) | Cakupan yang diminta satu fungsi dan satu kelas. Server belum punya framework tes |
| System test dan User Acceptance Test (bagian 2.3–2.4 template) | Tidak dikerjakan di sesi ini |
| Calendar: geser kartu untuk ganti bulan, panah ganti tanggal, warna titik status (goal met / partial), tanggal yang akan datang | Tes Calendar hanya membuka popup Menu Details |
| Calendar dan riwayat per tanggal: kasus data salah | Belum dibuat butir ujinya |
| Kartu progres Protein/Carbs/Fats di Meals dan ring di Home setelah mencatat makanan | Tidak ada butir yang memeriksa angkanya |
| Update Weight (kartu berat badan di Home) lewat UI | Endpoint berat badan hanya dipakai lewat API untuk menyiapkan tes hidrasi |
| Health: tombol cepat +100 / +250 / +500 ml dan validasi kolom Log (1–2000 ml) | Tes hanya mencatat 350 ml lewat kolom Log |
| Food Preferences di Profile | Tidak diuji |
| Mengubah Personal Details lewat form di UI | Hanya diuji lewat API `PUT /api/profile` dan tampilan nilainya |
| Logout | Tidak diuji |
| Mengirim Feedback | Halaman Feedback belum tersambung ke server; hanya diuji bisa dibuka |
| Ingredients: edit bahan, filter kategori, tanggal kedaluwarsa, validasi selain kategori | Hanya tambah dan hapus yang diuji |
| Validasi format nama, email, dan password di form Register (UI) | Hanya validasi password di server yang teramati (DUPL-01 no. 10) |
| Chat: tombol "Recipe" di kartu resep, kegagalan dari layanan AI (OpenRouter), riwayat chat | Tidak diuji; tombol Recipe belum berfungsi |
| Token login kedaluwarsa (JWT expired) | Hanya token palsu yang diuji (DUPL-02 no. 6) |
| Performa, beban banyak pengguna, dan aksesibilitas | Tidak diuji |
| Tampilan awal halaman Meals, Health, Calendar, dan Home saat dibuat 13–17 Des | Saat dibuat hanya dicek dengan typecheck dan lint; tampilannya baru terlihat di tangkapan layar tes 20–21 Des |

---

## Lampiran

**Screenshot butir uji.** Ada 85 file di [docs/screenshots/](screenshots/), dengan keterangannya di [screenshots/daftar-screenshot.md](screenshots/daftar-screenshot.md). Semuanya diambil pada uji ulang 21 Des 06:48–06:57.

**Dokumen pengujian unit:**
- [whitebox.md](whitebox.md): white box `validasiLog()`, berisi flowgraph, V(G) = 15, dan 15 jalur independen.
- [unit-test.md](unit-test.md): pengujian kelas `Ingredient` dengan Jest (38 kasus, semuanya lolos), dengan output terminal di [unit-test-output.txt](unit-test-output.txt).

**Screenshot lama dari sesi 20–21 Des malam** (tidak dipakai di dokumen ini) masih ada di folder sementara `C:\Users\Muhammad Haiqal\AppData\Local\Temp\claude\c1bc9f346f900656\815a0e4b-435a-4c4a-a362-3b302b2ca164\scratchpad\pw\`. Satu-satunya yang tidak bisa diambil ulang adalah bukti bug no. 1 sebelum diperbaiki: `2-edit.png` (tab terpotong) dan `2-edit-360.png` (sesudah diperbaiki). Folder ini bisa terhapus, jadi salin dulu jika ingin dipakai.

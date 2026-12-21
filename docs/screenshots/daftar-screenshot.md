# Daftar Screenshot Pengujian MASEH

Semua screenshot diambil pada 21 Desember 2026 pukul 06.48–06.57 WIB, dengan cara berikut:
- Butir uji dijalankan ulang secara otomatis di versi web aplikasi (Chrome, Playwright).
- Kode yang diuji adalah `main` (`00bc9e3`).
- Ukuran layar 390×844 piksel, kecuali jika disebut lain.
- Setiap screenshot diambil **setelah** aksi, saat hasilnya terlihat di layar.

Detail butir uji ada di [../log-uji.md](../log-uji.md).

**Tentang kotak dialog.** Di versi web, pesan aplikasi muncul sebagai dialog bawaan browser (`alert`/`confirm`), dan dialog seperti itu tidak ikut tertangkap screenshot. Untuk butir yang hasilnya berupa dialog, skrip uji menangkap teks dialog persis seperti yang muncul, lalu menggambarnya ulang sebagai kotak di tengah layar sebelum screenshot diambil. Kotak itu diberi label kecil "[dialog browser, digambar ulang oleh skrip uji]". Kolom Keterangan menandai screenshot jenis ini dengan **(dialog digambar ulang)**.

**Nama dengan akhiran huruf** (misalnya `_14b`) adalah screenshot tambahan untuk butir yang sama, yaitu langkah kedua dari butir itu.

| Nama File | Butir Uji | Keterangan |
|---|---|---|
| DUPL-01_01.png | DUPL-01 no. 1 | Aplikasi dibuka tanpa sesi login: halaman Login "Welcome back" tampil |
| DUPL-01_02.png | DUPL-01 no. 2 | Setelah Sign Up berhasil: kembali ke Login dengan kotak hijau "Registrasi berhasil! Silakan masuk dengan akun baru Anda." |
| DUPL-01_03.png | DUPL-01 no. 3 | Kolom email di Login sudah terisi `tes-login-1@example.com` (kolom sedang difokuskan) |
| DUPL-01_04.png | DUPL-01 no. 4 | Login berhasil: Home dengan sapaan nama "Tes Login" |
| DUPL-01_05.png | DUPL-01 no. 5 | Setelah halaman dimuat ulang: Home tetap tampil tanpa login ulang |
| DUPL-01_06.png | DUPL-01 no. 6 | Log In dengan isian kosong: "Peringatan / Email dan password tidak boleh kosong" **(dialog digambar ulang)** |
| DUPL-01_07.png | DUPL-01 no. 7 | Sign Up saat server mati: "Error / Gagal terhubung ke server. Pastikan backend aktif.", form Register dan isiannya tetap **(dialog digambar ulang)** |
| DUPL-01_08.png | DUPL-01 no. 8 | Register dengan email yang sudah terdaftar: "Gagal Registrasi / Email sudah terdaftar." **(dialog digambar ulang)** |
| DUPL-01_09.png | DUPL-01 no. 9 | Login dengan password salah: "Gagal Login / Email atau password salah.", tetap di Login **(dialog digambar ulang)** |
| DUPL-03_01.png | DUPL-03 no. 1 | Meals akun baru: "No meals logged for this day yet." |
| DUPL-03_02.png | DUPL-03 no. 2 | "Tes Bubur" 200 kkal × 2 porsi tersimpan sebagai item 400 Kcal di LUNCH |
| DUPL-03_03.png | DUPL-03 no. 3 | Setelah "+" pada "Tes Bubur" di My meals (Breakfast): dua item Tes Bubur |
| DUPL-03_08.png | DUPL-03 no. 8 | Setelah halaman dimuat ulang: ketiga item Tes Bubur tetap ada |
| DUPL-03_09.png | DUPL-03 no. 9 | Add to Lunch saat server mati: "Gagal menyimpan / Gagal terhubung ke server…", form dan isian tetap **(dialog digambar ulang)** |
| DUPL-03_10.png | DUPL-03 no. 10 | "+" ditekan dua kali cepat (Dinner): hanya bertambah satu item (total 3) |
| DUPL-03_14.png | DUPL-03 no. 14 | Meals dibuka saat server mati: pesan "Gagal terhubung ke server. Pastikan backend aktif." dan tombol "Try again" |
| DUPL-03_14b.png | DUPL-03 no. 14 | Setelah server hidup dan "Try again" ditekan: data tampil lagi |
| DUPL-04_01.png | DUPL-04 no. 1 | Form Edit Meal untuk item 400 Kcal: Calories 200, Portion 2 (nilai per porsi) |
| DUPL-04_02.png | DUPL-04 no. 2 | Setelah Calories 300 dan Portion "1,5" disimpan: item menjadi 450 Kcal, item lain tetap 200 Kcal |
| DUPL-04_03.png | DUPL-04 no. 3 | Setelah geser kiri → Delete → OK: item Tes Bubur 200 Kcal di DINNER hilang |
| DUPL-04_04.png | DUPL-04 no. 4 | Banana Split digeser lalu Soto Test digeser: hanya baris Soto Test yang menampilkan tombol Edit/Delete |
| DUPL-04_05.png | DUPL-04 no. 5 | Item diubah menjadi "Banana Split" 240 kkal, waktu makan Dinner: pindah ke kelompok DINNER, KCAL LEFT 1.110 |
| DUPL-04_06.png | DUPL-04 no. 6 | Form edit menampilkan Protein 10.5, Carbs 30, Fats 5 |
| DUPL-04_07.png | DUPL-04 no. 7 | Form dibuka lagi setelah Protein "25,5" dan Fats kosong disimpan: 25.5 / 30 / 0 |
| DUPL-04_08.png | DUPL-04 no. 8 | Form edit "Soto Test" (item 600 Kcal): Calories 300, Portion 2, makro 15 / 20.5 / 8 |
| DUPL-04_13.png | DUPL-04 no. 13 | Calories 9999: pesan "Calories must be 0–5000 kcal per portion." |
| DUPL-04_14.png | DUPL-04 no. 14 | Save Changes saat server mati: "Gagal menyimpan / Gagal terhubung ke server…", Calories tetap 300 **(dialog digambar ulang)** |
| DUPL-04_15.png | DUPL-04 no. 15 | Nama diubah "BATAL", form ditutup tanpa simpan, lalu dibuka lagi: nama tetap "Tes Bubur" |
| DUPL-04_16.png | DUPL-04 no. 16 | Calories "abc": pesan "Calories must be 0–5000 kcal per portion." |
| DUPL-04_17.png | DUPL-04 no. 17 | Protein "abc": pesan "Macros must be 0–1000 g." |
| DUPL-04_18.png | DUPL-04 no. 18 | Delete "Soto Test" lalu Cancel: item tetap. Kotak berisi teks konfirmasi `Delete "Soto Test" from your meals?` dan pilihan skrip (Cancel) **(dialog digambar ulang)** |
| DUPL-04_18b.png | DUPL-04 no. 18 | Delete lagi lalu OK: Soto Test hilang, KCAL LEFT 1.310 |
| DUPL-04_19.png | DUPL-04 no. 19 | Layar 360×740, setelah Bakso, Watermelon, dan Egg Benedict dihapus berurutan: tersisa Banana dan Nasi Goreng |
| DUPL-04_20.png | DUPL-04 no. 20 | Delete saat server mati: "Gagal menghapus / Gagal terhubung ke server…", item Banana Split tetap **(dialog digambar ulang)** |
| DUPL-05_01.png | DUPL-05 no. 1 | Chat AI: kartu resep "Ayam Panggang Madu dengan Tempe dan Sayuran" 420 kkal dengan tombol "Add to Daily Meals" |
| DUPL-05_02.png | DUPL-05 no. 2 | Setelah "Add to Daily Meals": pindah ke Meals hari ini (Today), menu AI tampil di DINNER |
| DUPL-05_03.png | DUPL-05 no. 3 | Setelah "Added to Daily Meals" ditekan lagi: tetap satu item menu AI |
| DUPL-05_04.png | DUPL-05 no. 4 | Setelah menu AI dihapus di Meals, kembali ke Chat: tombol kembali "Add to Daily Meals" |
| DUPL-05_05.png | DUPL-05 no. 5 | Form edit menu AI: nama dan makro sama dengan rekomendasi AI (420 kkal, 32 / 35 / 15 g) |
| DUPL-05_06.png | DUPL-05 no. 6 | "Add to Daily Meals" saat server mati: "Gagal menyimpan / Gagal terhubung ke server…", tetap di Chat **(dialog digambar ulang)** |
| DUPL-06_01.png | DUPL-06 no. 1 | Meals hari kemarin (Previous day): "No meals logged for this day yet." |
| DUPL-06_02.png | DUPL-06 no. 2 | Setelah Next day: hari ini tanpa "Bakso" |
| DUPL-06_02b.png | DUPL-06 no. 2 | Hari kemarin setelah "Bakso" 350 kkal dicatat |
| DUPL-06_03.png | DUPL-06 no. 3 | Calendar → 21 Dec 2026: popup Menu Details berisi Tes Bubur dan Banana Split |
| DUPL-07_01.png | DUPL-07 no. 1 | Form "Edit Calories & Nutrients" dari ring kalori Home: 2000 / 75 / 300 / 56 |
| DUPL-07_02.png | DUPL-07 no. 2 | Setelah + kalori dua kali: 2100 / 79 / 315 / 58 |
| DUPL-07_03a.png | DUPL-07 no. 3 | Saat Save ditekan dua kali cepat: tombol berubah "Saving..." |
| DUPL-07_03.png | DUPL-07 no. 3 | Setelah tersimpan: form tertutup, Home menampilkan "/2100 Kcal" |
| DUPL-07_04.png | DUPL-07 no. 4 | Meals setelah Protein +10 g disimpan: "/2138 Kcal" dan Protein "/89 g" |
| DUPL-07_05.png | DUPL-07 no. 5 | Personal Details: Calories Goal 2138 kcal |
| DUPL-07_12.png | DUPL-07 no. 12 | Akun dengan target protein 150 g: kartu resep makan malam "48g / 45g" |
| DUPL-07_13.png | DUPL-07 no. 13 | Form dibuka lagi setelah protein diubah lalu ditutup tanpa Save: tetap 2100 / 79 / 315 / 58 |
| DUPL-07_14.png | DUPL-07 no. 14 | Save saat server mati: "Gagal menyimpan / Gagal terhubung ke server…", isian 2100 tetap **(dialog digambar ulang)** |
| DUPL-07_15.png | DUPL-07 no. 15 | Server mati sejak halaman dibuka, ring kalori diketuk: "Target kalori / Gagal terhubung ke server…", form tidak terbuka **(dialog digambar ulang)** |
| DUPL-07_15b.png | DUPL-07 no. 15 | Setelah server hidup: form terbuka dengan 2138 / 89 / 315 / 58 |
| DUPL-07_19.png | DUPL-07 no. 19 | Salinan DUPL-05_01.png (gambar yang sama). Akun dengan target bawaan (protein 75 g) mendapat kartu "32g / 30g", bukan 23 g. Butir ini **Ditolak** |
| DUPL-08_01.png | DUPL-08 no. 1 | Form "Edit Hydration Target": 2000 |
| DUPL-08_02.png | DUPL-08 no. 2 | Setelah + sekali: 2250 |
| DUPL-08_03.png | DUPL-08 no. 3 | Setelah − dua kali: 1750 |
| DUPL-08_04.png | DUPL-08 no. 4 | Setelah tombol cepat "3.000": 3000 |
| DUPL-08_05a.png | DUPL-08 no. 5 | Saat Simpan Target ditekan dua kali cepat: tombol berubah "Menyimpan..." |
| DUPL-08_05.png | DUPL-08 no. 5 | Setelah tersimpan: kartu "/ 2.600 ml" dan "2.600 ml left" |
| DUPL-08_06.png | DUPL-08 no. 6 | Setelah minum 350 ml dicatat: "2.250 ml left" |
| DUPL-08_07.png | DUPL-08 no. 7 | Form dibuka lagi: 2600 |
| DUPL-08_08.png | DUPL-08 no. 8 | Health dimuat ulang: target tetap "/ 2.600 ml" |
| DUPL-08_09.png | DUPL-08 no. 9 | Layar 360×640, isian 10000: angka tidak terpotong, "ml" di samping angka |
| DUPL-08_16.png | DUPL-08 no. 16 | Target 400: pesan "Target harus antara 500 – 10000 ml" |
| DUPL-08_17.png | DUPL-08 no. 17 | Simpan saat server mati: "Gagal menyimpan / Gagal terhubung ke server…", isian 2600 tetap **(dialog digambar ulang)** |
| DUPL-08_18.png | DUPL-08 no. 18 | Server mati sejak halaman dibuka, ikon pensil diketuk: "Target minum / Gagal terhubung ke server…", form tidak terbuka **(dialog digambar ulang)** |
| DUPL-08_18b.png | DUPL-08 no. 18 | Setelah server hidup: form terbuka berisi 2600 |
| DUPL-08_19.png | DUPL-08 no. 19 | Setelah tap di luar form: form tertutup |
| DUPL-08_20.png | DUPL-08 no. 20 | Setelah 3.500 dipilih lalu judul digeser ke bawah dengan mouse (seleksi teks dimatikan): form tertutup, kartu tetap "/ 2.600 ml" |
| DUPL-08_21.png | DUPL-08 no. 21 | Sentuhan (touch), geser jauh dari handle: form tertutup |
| DUPL-08_21b.png | DUPL-08 no. 21 | Sentuhan, geser jauh dari judul: form tertutup |
| DUPL-08_21c.png | DUPL-08 no. 21 | Sentuhan, geser sedikit dari handle: form kembali ke posisi semula (tetap terbuka) |
| DUPL-08_22.png | DUPL-08 no. 22 | Mouse, seleksi teks aktif, judul digeser jauh: form **tetap terbuka** dan teks judul terseleksi (biru). Butir ini **Ditolak** |
| DUPL-09_01.png | DUPL-09 no. 1 | "Tes Bayam" 2 g, Veggies tersimpan dan tampil di daftar Ingredients |
| DUPL-09_02.png | DUPL-09 no. 2 | Setelah Delete → OK: "Tes Bayam" hilang dari daftar |
| DUPL-09_03.png | DUPL-09 no. 3 | Baris "Tes Bayam" digeser ke kiri: tombol Edit dan Delete muncul |
| DUPL-09_04.png | DUPL-09 no. 4 | Simpan tanpa kategori: pesan "Choose a category", bahan tidak tersimpan |
| DUPL-10_01.png | DUPL-10 no. 1 | Ikon lonceng: "Notifications / Fitur notifikasi belum tersedia.", tetap di Home **(dialog digambar ulang)** |
| DUPL-10_02.png | DUPL-10 no. 2 | Ikon profil: halaman Profile dengan menu Personal Details |
| DUPL-10_03.png | DUPL-10 no. 3 | Menu Feedback di Profile: halaman Feedback (`/feedback`) |
| DUPL-10_04.png | DUPL-10 no. 4 | Tab Health: bagian Hydration tampil |
| DUPL-10_05.png | DUPL-10 no. 5 | Tab Meals: "My meals of the day" tampil |

Butir yang diuji lewat API (kolom Screenshot "– (uji API)" di log) tidak punya screenshot karena tidak ada tampilan layarnya.

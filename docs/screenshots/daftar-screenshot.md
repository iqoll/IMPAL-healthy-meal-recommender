# Daftar Screenshot Pengujian MASEH

Semua screenshot diambil pada 25 Desember 2026 pukul 10.18–10.36 WIB, dengan cara berikut:
- Butir uji dijalankan ulang secara otomatis di versi web aplikasi (Chrome, Playwright).
- Kode yang diuji adalah `main` (`cffa5df`), yaitu setelah halaman Notification, Personal Details, kartu sukses, dan tombol Recipe di Chat AI digabung (PR #5–#7).
- Ukuran layar 390×844 piksel, kecuali jika disebut lain.
- Setiap screenshot diambil **setelah** aksi, saat hasilnya terlihat di layar.
- Uji AI (DUPL-05 dan DUPL-07 no. 12) dijalankan dua kali karena jawaban AI berbeda di tiap percobaan. Screenshot DUPL-05 berasal dari percobaan 1 (10.28–10.33), kecuali `DUPL-05_10b` dan `DUPL-05_11b`. Kedua file itu dan `DUPL-07_12` berasal dari percobaan 2 (10.34–10.36).
- Screenshot ini menggantikan screenshot uji ulang 21 Des (06.48–06.57, kode `00bc9e3`).
- Pengecualian: enam screenshot DUPL-11 (`_01`, `_02`, `_03`, `_04`, `_05`, `_09`) diambil ulang 25 Des pukul 20.08–20.09 WIB pada kode `main` `7f5df1a`, setelah Gender ditambahkan (PR #9).
- Pengecualian lain: `DUPL-07_19`, `DUPL-07_23`, `DUPL-07_24`, dan `DUPL-07_24b` diambil 1 Januari 2027 pukul 14.54–15.00 WIB, pada kode yang kemudian di-commit sebagai `98a957a` (target kalori otomatis).
- Pengecualian lain: `DUPL-01_02`, `DUPL-01_03`, dan sembilan screenshot DUPL-01 baru (`_12` sampai `_30`) diambil 1 Januari 2027 pukul 16.47–16.49 WIB pada kode `c4aff35` (OTP verifikasi email, aturan password, batas login gagal). Tujuh screenshot DUPL-01 lainnya juga diambil ulang saat itu, dan hasilnya sama persis dengan screenshot 25 Des.
- Pengecualian lain: dua belas screenshot DUPL-01 baru (`_34`, `_36` sampai `_41`, dan `_51` sampai `_55`) diambil 1 Januari 2027 pukul 19.08–19.12 WIB pada kode `561c54c` (tombol Log In, Forgot Password, OTP login perangkat baru). Screenshot DUPL-01 lama juga diambil ulang saat itu. Tampilannya sama; hanya angka hitung mundur di `_02`, `_17`, `_18`, dan `_19` yang berbeda, jadi file lama tidak diganti.
- Pengecualian lain: sebelas screenshot DUPL-12 (onboarding) diambil 2 Januari 2027 pukul 05.53–05.54 WIB pada kode `fce53fc` (hasil merge onboarding dan lupa password). `DUPL-01_02` dan `DUPL-01_27b` diganti lagi pada uji yang sama (05.51–05.53), karena setelah Sign Up aplikasi kini pindah ke Login.
- Pengecualian lain: enam screenshot DUPL-13 (Send Feedback) diambil 2 Januari 2027 pukul 17.30–17.31 WIB pada kode `36156ae` (branch `feat/feedback`; file kodenya terakhir diubah 17.29, sebelum screenshot diambil). `DUPL-13_02` dan `DUPL-13_05` diganti pukul 18.10 pada kode yang sama, setelah skrip uji diubah supaya dialog sukses digambar ulang.
- Pengecualian lain: `DUPL-10_03` diganti 2 Januari 2027 pukul 18.22 WIB pada kode `main` `c721c36` (setelah `weight-update` dan `feat/feedback` digabung). Screenshot 25 Des menangkap layar "Bundling… app/feedback.tsx", yaitu sebelum halaman Feedback selesai dimuat. Screenshot lain juga diambil ulang pada uji itu (18.18–18.28), tetapi tidak diganti. Yang berbeda hanya tanggal, angka kode OTP, hitung mundur, posisi spinner, atau hal yang ditambahkan sesudah screenshot lama diambil: baris Gender di `DUPL-07_05`, dan petunjuk di kolom Calories Goal di `DUPL-11_02` dan `DUPL-11_03`.
- Pengecualian lain: 14 screenshot DUPL-12 baru (`_07a`, `_12c`, `_12d`, `_13`, dan sepuluh `_16_…`) diambil 2 Januari 2027 pukul 22.17–22.20 WIB pada kode `main` `51a6732` (setelah `feat/onboarding-preferences` digabung). Pada uji yang sama, `DUPL-12_01`, `_02`, `_04`, `_05`, `_07`, `_08`, `_10`, dan `_12a` diganti, karena garis langkah di atas layar kini enam bagian dan `DUPL-12_07` pindah ke langkah alergi. `DUPL-12_01a`, `_09`, dan `_12b` sama persis dengan uji pagi.
- Pengecualian lain: enam screenshot DUPL-14 (Notifikasi) diambil 2 Januari 2027 pada kode yang kemudian di-commit sebagai `6d5d6a3` (perbaikan bug notifikasi): `_21`, `_22`, dan `_24` pukul 23.33 WIB, `_07`, `_11`, dan `_15` pukul 23.49 WIB. `DUPL-10_01` dan `DUPL-10_01b` diganti pukul 23.43 WIB pada kode yang sama, karena halaman Notification sekarang berisi notifikasi. Screenshot fitur lain yang menampilkan header tidak diganti, jadi belum menampilkan titik oranye di ikon lonceng (tanda ada notifikasi yang belum dibaca).

Detail butir uji ada di [../log-uji.md](../log-uji.md).

**Tentang kotak dialog.** Di versi web, pesan aplikasi muncul sebagai dialog bawaan browser (`alert`/`confirm`), dan dialog seperti itu tidak ikut tertangkap screenshot. Untuk butir yang hasilnya berupa dialog, skrip uji menangkap teks dialog persis seperti yang muncul, lalu menggambarnya ulang sebagai kotak di tengah layar sebelum screenshot diambil. Kotak itu diberi label kecil "[dialog browser, digambar ulang oleh skrip uji]". Kolom Keterangan menandai screenshot jenis ini dengan **(dialog digambar ulang)**.

**Nama dengan akhiran huruf** (misalnya `_14b`) adalah screenshot tambahan untuk butir yang sama, yaitu langkah kedua dari butir itu. Pengecualian: `DUPL-05_10b` dan `DUPL-05_11b` adalah butir yang sama pada percobaan kedua uji AI.

| Nama File | Butir Uji | Keterangan |
|---|---|---|
| DUPL-01_01.png | DUPL-01 no. 1 | Aplikasi dibuka tanpa sesi login: halaman Login "Welcome back" tampil |
| DUPL-01_02.png | DUPL-01 no. 2 | Setelah Sign Up berhasil (2 Jan 2027): halaman Login "Welcome back" dengan email `tes-login-1@example.com` sudah terisi. Dialog "Registrasi Berhasil" muncul sebelumnya, tetapi tidak digambar ulang di screenshot ini |
| DUPL-01_03.png | DUPL-01 no. 3 | Setelah "Back to Log In" di halaman kode: kolom email di Login sudah terisi `tes-login-1@example.com` (kolom sedang difokuskan) |
| DUPL-01_04.png | DUPL-01 no. 4 | Login berhasil: Home dengan sapaan nama "Tes Login" |
| DUPL-01_05.png | DUPL-01 no. 5 | Setelah halaman dimuat ulang: Home tetap tampil tanpa login ulang |
| DUPL-01_06.png | DUPL-01 no. 6 | Log In dengan isian kosong: "Peringatan / Email dan password tidak boleh kosong" **(dialog digambar ulang)** |
| DUPL-01_07.png | DUPL-01 no. 7 | Sign Up saat server mati: "Error / Gagal terhubung ke server. Pastikan backend aktif.", form Register dan isiannya tetap **(dialog digambar ulang)** |
| DUPL-01_08.png | DUPL-01 no. 8 | Register dengan email yang sudah terdaftar: "Gagal Registrasi / Email sudah terdaftar." **(dialog digambar ulang)** |
| DUPL-01_09.png | DUPL-01 no. 9 | Login dengan password salah: "Gagal Login / Email atau password salah.", tetap di Login **(dialog digambar ulang)** |
| DUPL-01_12.png | DUPL-01 no. 12 | Login dengan password benar sebelum verifikasi: halaman kode dengan kotak hijau "Email belum diverifikasi. Masukkan kode yang dikirim ke email kamu." |
| DUPL-01_13.png | DUPL-01 no. 13 | Kode salah: kotak merah "Kode salah. Sisa 4 percobaan.", keenam kotak kode bergaris merah dan kosong |
| DUPL-01_14.png | DUPL-01 no. 14 | Kode benar: langsung masuk Home "Hello, Tes Login!" |
| DUPL-01_17.png | DUPL-01 no. 17 | Diketik "12ab34": kotak kode berisi 1 2 3 4 saja; "Resend in 0:35" |
| DUPL-01_18.png | DUPL-01 no. 18 | Setelah Resend Code: kotak hijau "Kode baru sudah dikirim ke email kamu.", "Code expires in 10:00", "Resend in 1:00" |
| DUPL-01_19.png | DUPL-01 no. 19 | Kode kedaluwarsa: "Code expired. Request a new code below." dan kotak merah "Kode sudah kedaluwarsa. Minta kode baru." |
| DUPL-01_27.png | DUPL-01 no. 27 | Register dengan password "password#123": pesan merah "Password harus mengandung huruf besar." di bawah kolom Password |
| DUPL-01_27b.png | DUPL-01 no. 27 | Setelah password diganti "Password#123" (2 Jan 2027): halaman Login "Welcome back" dengan email `tes-pw-3@example.com` sudah terisi |
| DUPL-01_30.png | DUPL-01 no. 30 | Login dengan password benar saat terkunci: "Login Dikunci / Terlalu banyak percobaan login yang gagal. Coba lagi dalam 15 menit." **(dialog digambar ulang)** |
| DUPL-01_34.png | DUPL-01 no. 34 | Tombol Log In diketuk 3 kali dengan password benar: selama request berjalan, tombol berwarna abu-abu gelap dan berisi spinner, tanpa teks "Log In" |
| DUPL-01_36.png | DUPL-01 no. 36 | Setelah "Forgot password?": halaman "Forgot Password", kolom Email Address sudah terisi `tes-reset-1@example.com` |
| DUPL-01_37.png | DUPL-01 no. 37 | Email "bukan-email": kolom bergaris merah dengan pesan "Format email tidak valid. Contoh: nama@email.com" |
| DUPL-01_38.png | DUPL-01 no. 38 | Setelah Send Code: halaman "Reset Password" untuk `tes-reset-1@example.com`, kotak hijau "Kalau email ini terdaftar, kode reset password sudah dikirim ke email tersebut.", "Code expires in 9:59", "Resend in 0:59" |
| DUPL-01_39.png | DUPL-01 no. 39 | Password baru lemah dan konfirmasi berbeda: pesan merah "Password harus mengandung huruf besar." dan "Password dan konfirmasi password tidak cocok." di bawah kolomnya. Tautan "Back to Log In" berada di bawah batas layar |
| DUPL-01_40.png | DUPL-01 no. 40 | Kode reset salah: kotak merah "Kode salah. Sisa 4 percobaan.", keenam kotak kode bergaris merah dan kosong, kedua kolom password tetap terisi |
| DUPL-01_41.png | DUPL-01 no. 41 | Setelah reset berhasil: Home "Hello, Tes Reset!". Dialog "Password Diubah" muncul sebelumnya, tetapi tidak digambar ulang di screenshot ini |
| DUPL-01_51.png | DUPL-01 no. 51 | Login dari browser baru: halaman "Verify It's You" dengan teks "You're logging in from a new device.", kotak hijau "Login dari perangkat baru. Masukkan kode yang dikirim ke email kamu.", "Code expires in 9:59", "Resend in 0:59" |
| DUPL-01_52.png | DUPL-01 no. 52 | Kode login salah: kotak merah "Kode salah. Sisa 4 percobaan.", keenam kotak kode bergaris merah dan kosong |
| DUPL-01_53.png | DUPL-01 no. 53 | Kode login benar: Home "Hello, Tes Perangkat!" |
| DUPL-01_54.png | DUPL-01 no. 54 | Setelah logout lalu login lagi di browser yang sama: Home "Hello, Tes Perangkat!", tanpa halaman kode |
| DUPL-01_55.png | DUPL-01 no. 55 | Halaman kode login dimuat ulang: kembali ke "Welcome back" dengan email `tes-perangkat-1@example.com` sudah terisi |
| DUPL-03_01.png | DUPL-03 no. 1 | Meals akun baru: "No meals logged for this day yet." |
| DUPL-03_02.png | DUPL-03 no. 2 | Setelah Add to Lunch: kartu sukses "Your food is added to daily meals" (Cancel / OK). Di belakangnya "Tes Bubur" 200 kkal × 2 porsi tersimpan sebagai item 400 Kcal di LUNCH |
| DUPL-03_02b.png | DUPL-03 no. 2 | Setelah OK di kartu sukses: kartu tertutup, item Tes Bubur 400 Kcal tetap di LUNCH (KCAL LEFT 1.600) |
| DUPL-03_03.png | DUPL-03 no. 3 | Setelah "+" pada "Tes Bubur" di My meals (Breakfast): dua item Tes Bubur |
| DUPL-03_08.png | DUPL-03 no. 8 | Setelah halaman dimuat ulang: ketiga item Tes Bubur tetap ada |
| DUPL-03_09.png | DUPL-03 no. 9 | Add to Lunch saat server mati: "Gagal menyimpan / Gagal terhubung ke server…", form dan isian tetap **(dialog digambar ulang)** |
| DUPL-03_10.png | DUPL-03 no. 10 | "+" ditekan dua kali cepat (Dinner): hanya bertambah satu item (total 3) |
| DUPL-03_14.png | DUPL-03 no. 14 | Meals dibuka saat server mati: pesan "Gagal terhubung ke server. Pastikan backend aktif." dan tombol "Try again" |
| DUPL-03_14b.png | DUPL-03 no. 14 | Setelah server hidup dan "Try again" ditekan: data tampil lagi |
| DUPL-03_15.png | DUPL-03 no. 15 | "Tes Batal" 123 kkal ditambahkan ke Snack, lalu Cancel di kartu sukses: "Tes Batal" tidak ada di daftar (tersisa Tes Bubur 450 Kcal dan Banana Split). Tombol Edit/Delete yang terlihat di baris Banana Split tidak terkait butir ini |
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
| DUPL-05_01.png | DUPL-05 no. 1 | Chat AI: kartu menu "Ikan salmon panggang dengan quinoa dan brokoli" 450 kkal, protein 30 g, dengan tombol "Add to Daily Meals" dan "Recipe" |
| DUPL-05_02.png | DUPL-05 no. 2 | Setelah "Add to Daily Meals": tetap di Chat, kartu sukses "Your food is added to daily meals" (Cancel / OK) muncul, dan tombol di kartu menu menjadi "Added to Daily Meals" |
| DUPL-05_02b.png | DUPL-05 no. 2 | Setelah OK: kartu sukses tertutup, tetap di Chat, tombol "Added to Daily Meals" |
| DUPL-05_03.png | DUPL-05 no. 3 | Setelah "Added to Daily Meals" ditekan lagi: tetap di Chat dan kartu sukses tidak muncul lagi (total 1 request POST) |
| DUPL-05_04.png | DUPL-05 no. 4 | Setelah menu AI dihapus di Meals, kembali ke Chat: tombol kembali "Add to Daily Meals" |
| DUPL-05_05.png | DUPL-05 no. 5 | Form edit menu AI: nama dan makro sama dengan rekomendasi AI (450 kkal, Portion 1, 30 / 35 / 18 g, Dinner) |
| DUPL-05_06.png | DUPL-05 no. 6 | "Add to Daily Meals" saat server mati: "Gagal menyimpan / Gagal terhubung ke server…", tetap di Chat **(dialog digambar ulang)** |
| DUPL-05_07.png | DUPL-05 no. 7 | Kembali ke Meals lewat tombol kembali di Chat: "25 December 2026" (hari uji), menu AI 450 Kcal di DINNER, KCAL LEFT 1.550 |
| DUPL-05_08.png | DUPL-05 no. 8 | Setelah "Add to Daily Meals" lalu Cancel di kartu sukses: tetap di Chat, tombol kembali "Add to Daily Meals" |
| DUPL-05_09.png | DUPL-05 no. 9 | Setelah tombol Recipe: kolom pesan berisi "Berikan resep untuk membuat "Ikan salmon panggang dengan quinoa dan brokoli" …" |
| DUPL-05_10.png | DUPL-05 no. 10 | Percobaan 1: permintaan resep terkirim otomatis, tetapi balasannya "Terjadi kesalahan pada sistem, coba lagi nanti." (jawaban AI terpotong, bug no. 13). Butir ini **Ditolak** pada percobaan 1 |
| DUPL-05_10b.png | DUPL-05 no. 10 | Percobaan 2: permintaan resep "Dada Ayam Panggang Tempe & Brokoli" terkirim otomatis, balasan diawali "Bahan:" di bawah layar. Daftar chat tidak bergulir sampai akhir (bug no. 12) |
| DUPL-05_11.png | DUPL-05 no. 11 | Percobaan 1: "Buatkan dinner" dijawab "Ayam dada panggang dengan kentang rebus dan kacang hijau". Kartu menunya ada di bawah layar dan tidak terlihat karena daftar chat tidak bergulir (bug no. 12) |
| DUPL-05_11b.png | DUPL-05 no. 11 | Percobaan 2: balasan resep lengkap (Bahan dan Cara membuat), lalu "Buatkan dinner" dijawab teks "recipe: Ikan Salmon Panggang Kentang & Asparagus" dan "proteinTarget: 30 gram", tanpa kartu menu (bug no. 11). Butir ini **Ditolak** pada percobaan 2 |
| DUPL-06_01.png | DUPL-06 no. 1 | Meals hari kemarin (Previous day): "No meals logged for this day yet." |
| DUPL-06_02.png | DUPL-06 no. 2 | Setelah Next day: hari ini tanpa "Bakso" |
| DUPL-06_02b.png | DUPL-06 no. 2 | Hari kemarin setelah "Bakso" 350 kkal dicatat |
| DUPL-06_03.png | DUPL-06 no. 3 | Calendar → 25 Dec 2026: popup Menu Details 690 kkal berisi Tes Bubur (LUNCH, 450 kcal) dan Banana Split (DINNER, 240 kcal) |
| DUPL-07_01.png | DUPL-07 no. 1 | Form "Edit Calories & Nutrients" dari ring kalori Home: 2000 / 75 / 300 / 56 |
| DUPL-07_02.png | DUPL-07 no. 2 | Setelah + kalori dua kali: 2100 / 79 / 315 / 58 |
| DUPL-07_03a.png | DUPL-07 no. 3 | Saat Save ditekan dua kali cepat: tombol berubah "Saving..." |
| DUPL-07_03.png | DUPL-07 no. 3 | Setelah tersimpan: form tertutup, Home menampilkan "/2100 Kcal" |
| DUPL-07_04.png | DUPL-07 no. 4 | Meals setelah Protein +10 g disimpan: "/2138 Kcal" dan Protein "/89 g" |
| DUPL-07_05.png | DUPL-07 no. 5 | Personal Details: Calories Goal 2138 kcal |
| DUPL-07_12.png | DUPL-07 no. 12 | Percobaan 2, akun dengan target protein 150 g: kartu "Dada ayam panggang, kentang rebus, dan brokoli" 720 kkal, protein 48 g. Baris target "48g / 45g" terpotong di bawah layar; nilainya dibaca skrip dari teks halaman |
| DUPL-07_13.png | DUPL-07 no. 13 | Form dibuka lagi setelah protein diubah lalu ditutup tanpa Save: tetap 2100 / 79 / 315 / 58 |
| DUPL-07_14.png | DUPL-07 no. 14 | Save saat server mati: "Gagal menyimpan / Gagal terhubung ke server…", isian 2100 tetap **(dialog digambar ulang)** |
| DUPL-07_15.png | DUPL-07 no. 15 | Server mati sejak halaman dibuka, ring kalori diketuk: "Target kalori / Gagal terhubung ke server…", form tidak terbuka **(dialog digambar ulang)** |
| DUPL-07_15b.png | DUPL-07 no. 15 | Setelah server hidup: form terbuka dengan 2138 / 89 / 315 / 58 |
| DUPL-07_19.png | DUPL-07 no. 19 | 1 Jan 2027, setelah bug no. 8 diperbaiki: akun dengan target bawaan (protein 75 g) mendapat kartu "Dada Ayam Panggang dengan Kentang Rebus dan Brokoli" dengan "26g / 23g". Ini salinan screenshot DUPL-05_01 dari uji 1 Jan, bukan dari `DUPL-05_01.png` di folder ini (25 Des) |
| DUPL-07_23.png | DUPL-07 no. 23 | Home setelah Update Weight 80.0 kg: kartu berat "80.0 kg" dan ring kalori "/2880 Kcal" (target otomatis, sebelumnya "/2672 Kcal") |
| DUPL-07_24.png | DUPL-07 no. 24 | Personal Details akun `tes-auto-1`: Calories Goal "2880 kcal (auto)", Height 175cm, Weight 80kg, Age 25 yrs, Gender Male, Activity Level Medium |
| DUPL-07_24b.png | DUPL-07 no. 24 | Mode edit: kolom Calories Goal kosong dengan keterangan "Leave empty to calculate it from your weight, height, age & gender" |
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
| DUPL-10_01.png | DUPL-10 no. 1 | Ikon lonceng: halaman Notification, chip All aktif (oranye), berisi tiga notifikasi hari ini yang belum dibaca |
| DUPL-10_01b.png | DUPL-10 no. 1 | Chip Meals diketuk: Meals aktif, All tidak, hanya "Dinner picks are ready" yang tampil |
| DUPL-10_02.png | DUPL-10 no. 2 | Ikon profil: halaman Profile dengan menu Personal Details |
| DUPL-10_03.png | DUPL-10 no. 3 | Menu Feedback di Profile: halaman Send Feedback (`/feedback`) dengan kolom teks kosong dan tombol "Send feedback" yang masih nonaktif (diambil 2 Jan 2027) |
| DUPL-10_04.png | DUPL-10 no. 4 | Tab Health: bagian Hydration tampil |
| DUPL-10_05.png | DUPL-10 no. 5 | Tab Meals: "My meals of the day" tampil |
| DUPL-11_01.png | DUPL-11 no. 1 | Personal Details akun baru `tes-pd-1`: Diet Goal, Age, Gender, dan Activity Level berisi "-" |
| DUPL-11_02.png | DUPL-11 no. 2 | Form Edit, Age 9: pesan "Must be 10–120 yrs" di bawah kolom Age (tidak ada request `PUT /api/profile`). Pilihan Gender (Male / Female) ada di samping Age |
| DUPL-11_03.png | DUPL-11 no. 3 | Diet Goal 31 karakter: pesan "Max 30 characters" (tidak ada request `PUT /api/profile`) |
| DUPL-11_04.png | DUPL-11 no. 4 | Setelah Age 25, Gender Female, Diet Goal "Turun berat", dan Activity Level Medium disimpan: tampil "25 yrs", "Female", "Turun berat", "Medium" |
| DUPL-11_05.png | DUPL-11 no. 5 | Setelah halaman dimuat ulang: keempat nilai tetap |
| DUPL-11_09.png | DUPL-11 no. 9 | Age dan Diet Goal dikosongkan, pilihan Gender (Male) dan Activity Level dibatalkan, lalu disimpan: keempatnya kembali "-" |
| DUPL-12_01a.png | DUPL-12 no. 1 | Setelah kode OTP benar: splash berisi logo MASEH saja, tanpa tombol |
| DUPL-12_01.png | DUPL-12 no. 1 | Langkah pertama onboarding "Tell me about yourself!": kolom Birthday, Height, Weight kosong, tombol Skip, tanpa Back |
| DUPL-12_02.png | DUPL-12 no. 2 | Next dengan isian kosong: pesan merah "Enter a valid date (DD/MM/YYYY)", "Must be 50–250 cm", "Must be 20–300 kg" |
| DUPL-12_04.png | DUPL-12 no. 4 | Isian benar: "28/05/1996", "178 cm", "60,5 kg" |
| DUPL-12_05.png | DUPL-12 no. 5 | Langkah tujuan "What's your main goal?" setelah "Lose Weight" dipilih |
| DUPL-12_07a.png | DUPL-12 no. 13 | Langkah gender "Identify your gender" dengan Male terpilih |
| DUPL-12_13.png | DUPL-12 no. 13 | Langkah preferensi makanan "What do you like to eat?": Vegan, Indonesian, dan Thai terpilih; Keto batal dipilih |
| DUPL-12_07.png | DUPL-12 no. 7 | Langkah alergi "Anything we should avoid?" berisi "Udang, kacang tanah,, udang" dan "Pare", sebelum Next diketuk saat server tidak bisa dihubungi (dialog gagal tidak digambar ulang) |
| DUPL-12_08.png | DUPL-12 no. 8 | Target kalori: "1.899 kcal / day", Main goal "Lose Weight" |
| DUPL-12_09.png | DUPL-12 no. 9 | Layar terakhir "Healthy Meals, Made Easy" dengan tombol Start Now |
| DUPL-12_10.png | DUPL-12 no. 10 | Semua langkah dilewati: target bawaan "2.000 kcal / day" dengan keterangan "This is the standard target. …" |
| DUPL-12_12a.png | DUPL-12 no. 12 | Layar 360×640, langkah tujuan: keempat kartu terlihat di atas tombol Next (masih pucat karena belum ada pilihan) |
| DUPL-12_12c.png | DUPL-12 no. 12 | Layar 360×640, langkah preferensi makanan: semua pilihan dan tombol Next terlihat |
| DUPL-12_12d.png | DUPL-12 no. 12 | Layar 360×640, langkah alergi: kedua kolom dan tombol Next terlihat |
| DUPL-12_12b.png | DUPL-12 no. 12 | Layar 360×640: layar Start Now tampil utuh |
| DUPL-12_16_Birthday_370.png | DUPL-12 no. 16 | Layar 384×370 (meniru keyboard terbuka): kolom Birthday aktif dan terlihat penuh |
| DUPL-12_16_Height_370.png | DUPL-12 no. 16 | Layar 384×370: kolom Height aktif dan terlihat penuh |
| DUPL-12_16_Weight_370.png | DUPL-12 no. 16 | Layar 384×370: kolom Weight aktif dan terlihat penuh |
| DUPL-12_16_Birthday_300.png | DUPL-12 no. 16 | Layar 384×300: kolom Birthday aktif dan terlihat penuh |
| DUPL-12_16_Height_300.png | DUPL-12 no. 16 | Layar 384×300: kolom Height aktif dan terlihat penuh |
| DUPL-12_16_Weight_300.png | DUPL-12 no. 16 | Layar 384×300: isi layar tergulir sehingga kolom Weight terlihat penuh |
| DUPL-12_16_Allergens_370.png | DUPL-12 no. 17 | Layar 384×370: kolom Allergens aktif dan terlihat penuh (nama file memakai nomor 16 karena diberi oleh skrip uji) |
| DUPL-12_16_Disliked_370.png | DUPL-12 no. 17 | Layar 384×370: isi layar tergulir sehingga kolom Disliked Ingredients terlihat penuh |
| DUPL-12_16_Allergens_300.png | DUPL-12 no. 17 | Layar 384×300: kolom Allergens aktif dan terlihat penuh |
| DUPL-12_16_Disliked_300.png | DUPL-12 no. 17 | Layar 384×300: isi layar tergulir sehingga kolom Disliked Ingredients terlihat penuh |
| DUPL-13_01.png | DUPL-13 no. 1 | Halaman Send Feedback dengan kolom berisi 3 spasi: tombol "Send feedback" pucat (nonaktif) |
| DUPL-13_02a.png | DUPL-13 no. 2 | Pesan "Tes feedback: halaman Health mudah dipakai." sudah diketik, sebelum tap Send feedback |
| DUPL-13_02.png | DUPL-13 no. 2 | Setelah terkirim: "Terima kasih! / Feedback kamu sudah terkirim." di atas halaman Profile akun "Tes Feedback" **(dialog digambar ulang)**. Di aplikasi, dialog ini muncul lebih dulu; setelah OK ditekan, aplikasi kembali ke Profile |
| DUPL-13_03.png | DUPL-13 no. 3 | Setelah double click saat request diperlambat: tombol berisi spinner, pesan "Tes feedback: double click." masih tampil |
| DUPL-13_04.png | DUPL-13 no. 4 | Server mati: "Gagal mengirim / Feedback belum terkirim. Gagal terhubung ke server. Pastikan backend aktif.", teks di kolom tetap ada **(dialog digambar ulang)** |
| DUPL-13_05.png | DUPL-13 no. 5 | Setelah server bisa dihubungi lagi dan teks yang sama dikirim ulang: "Terima kasih! / Feedback kamu sudah terkirim." di atas halaman Profile **(dialog digambar ulang)** |
| DUPL-14_07.png | DUPL-14 no. 7 | Halaman Notification dengan kelompok Today (makan malam, minum, makan siang, "Bayam expires tomorrow") dan Yesterday; titik oranye menandai yang belum dibaca |
| DUPL-14_11.png | DUPL-14 no. 11 | Setelah kartu "Bayam expires tomorrow" diketuk: titik oranye di kartu itu hilang, kartu lain tetap |
| DUPL-14_15.png | DUPL-14 no. 15 | Setelah bahan Bayam dihapus di Home: pengingat Bayam tidak ada lagi. Kartu minum hari ini juga tidak ada karena sudah dihapus di no. 13 |
| DUPL-14_21.png | DUPL-14 no. 21 | Home akun "Tes Notif Tiga" dengan titik oranye di ikon lonceng |
| DUPL-14_22.png | DUPL-14 no. 22 | Halaman Notification saat server tidak bisa dihubungi: "Gagal terhubung ke server. Pastikan backend aktif." dan tombol "Try again" |
| DUPL-14_24.png | DUPL-14 no. 24 | Profile setelah dimuat ulang: switch Notifications tetap mati |

Butir yang diuji lewat API (kolom Screenshot "– (uji API)" di log) tidak punya screenshot karena tidak ada tampilan layarnya.

# Log Uji Perangkat Lunak: MASEH (Healthy Meal Recommender)

Bahan untuk mengisi Dokumen Uji Perangkat Lunak (DUPL). Isinya hanya pengujian yang benar-benar dijalankan selama sesi pengembangan 13 Desember 2026 – 2 Januari 2027. Sumber datanya adalah skrip tes, keluaran terminal, isi database, dan tangkapan layar dari sesi tersebut.

Catatan pembacaan:
- Semua waktu dalam WIB.
- Kode yang diuji sudah masuk `main` lewat Pull Request #1 (commit `00bc9e3`). Perubahan 23–25 Des (halaman Notification, Personal Details, kartu sukses, serta kartu sukses dan tombol Recipe di Chat AI) masuk lewat Pull Request #5–#7. Gender (jenis kelamin) di Personal Details ditambahkan 25 Des malam lewat Pull Request #9 (`7f5df1a`). Target kalori otomatis dari profil, sekaligus perbaikan bug no. 8, ditambahkan 1 Jan 2027 di branch `feat/target-otomatis` (commit `98a957a`, PR #11). Verifikasi email dengan kode OTP, aturan password baru, dan batas login gagal ditambahkan 1 Jan 2027 sore di branch `feat/otp` (commit `c4aff35`). Perubahan chat AI dari anggota tim (commit `580a3b9`: model AI gratis baru, `max_tokens` lebih besar, satu kali minta ulang bila jawaban rusak atau terlalu lama, dan data pengguna yang lebih lengkap di prompt) digabung ke `main` 1 Jan 2027 sore bersama `feat/otp` (merge `bdef7b1` dan `54983d5`). Loading pada tombol Log In, Forgot Password dengan kode OTP, dan kode OTP login dari perangkat baru ditambahkan 1 Jan 2027 malam di branch `feat/lupa-password` (commit `561c54c`). Onboarding untuk akun baru dan alur Register baru (setelah Sign Up, aplikasi pindah ke Login) dibuat anggota tim di branch `feat/onboarding` (commit `15fc8f8` sampai `8691b44`), lalu digabung ke `main` 2 Jan 2027 pagi bersama `feat/lupa-password` (merge `63a64b8` dan `fce53fc`). Send Feedback disambungkan ke server 2 Jan 2027 sore di branch `feat/feedback` (commit `36156ae`, berbasis `main` `28f8162`). Pop up Update Weight yang baru, dengan deretan tanggal yang digeser ke samping, dibuat anggota tim di branch `weight-update` (commit `b215e54` dan `d0f2cf3`, yang juga mengubah `BottomSheet` dan `WeekRange`). Branch itu digabung ke `main` 2 Jan 2027 pukul 18.14 bersama `feat/feedback` (merge `3683cbe` dan `c721c36`). Dua langkah onboarding baru (preferensi makanan, serta alergi dan bahan yang tidak disukai) dan perbaikan kolom isian yang hilang saat keyboard terbuka di sebagian Android dibuat anggota tim di branch `feat/onboarding-preferences` (commit `472e633` dan `fa29f33`), lalu digabung ke `main` 2 Jan 2027 larut malam (merge `4aa9649` dan `51a6732`). Pengingat makan, minum, dan bahan kedaluwarsa, di halaman Notification dan di HP, dibuat anggota tim di branch `pengingat-makan` (commit `8cd7a38`), lalu digabung ke `main` 2 Jan 2027 pukul 22.48 (merge `74f054d`). Perbaikan bug-nya (no. 17–20) dikerjakan di branch `fix/notifikasi` (commit `6d5d6a3`, PR #17). Kode terakhir yang diuji adalah `6d5d6a3` untuk fitur yang diuji 2 Jan 23.31–23.50 (DUPL-01, DUPL-03, DUPL-04, DUPL-06 sampai DUPL-14, dan white box; lihat di bawah), `7ee1443` (sudah berisi perubahan chat AI) untuk DUPL-05 serta DUPL-07 no. 12 dan 19, dan `cffa5df` atau yang lebih lama untuk butir yang tidak ada di skrip uji (misalnya DUPL-02).
- **Uji ulang 21 Des pagi (06.48–06.57):** semua butir uji lewat layar (UI) dijalankan ulang pada kode `main`, sekaligus mengambil screenshot ke `docs/screenshots/`. Screenshot ini sudah diganti dengan hasil uji ulang 25 Des.
  - Butir yang dulu bertanda (pra-merge), yaitu yang diuji sebelum branch digabung, kini juga sudah diuji ulang. Tanda itu dihapus dan pengamatannya diganti dengan hasil uji ulang. Pengamatan yang berbeda dari catatan lama dirangkum di bagian 4.1.
  - Butir uji API tidak diulang, kecuali 15 jalur white box `POST /api/meals/log` (lihat [whitebox.md](whitebox.md)).
- **Uji ulang 25 Des pagi (10.18–10.36):** semua butir uji lewat layar dijalankan ulang pada kode `main` `cffa5df`, dan semua screenshot di `docs/screenshots/` diganti (lihat [screenshots/daftar-screenshot.md](screenshots/daftar-screenshot.md)).
  - Uji AI (DUPL-05 dan DUPL-07 no. 12) dijalankan dua kali, karena jawaban AI berbeda di tiap percobaan.
  - Butir uji API ikut diulang bila ada di skrip uji (DUPL-11 no. 6–8 dan 15 jalur white box); butir API lainnya tidak diulang.
  - Perbedaan dengan hasil 21 Des dirangkum di bagian 4.2.
- **Uji tambahan 25 Des malam (Gender):** DUPL-11 dijalankan dua kali: pukul 20.00–20.01 sebelum perubahannya di-commit (commit `3a71920` pukul 20.03), dan pukul 20.08–20.09 pada kode `main` `7f5df1a` setelah PR #9 digabung. Keduanya lolos 10 dari 10 butir. Screenshot DUPL-11 diganti dengan hasil uji 20.08–20.09. Fitur lain tidak diuji ulang. Pada kode yang sama sebelum di-commit, typecheck server 0 error, sedangkan typecheck dan lint client hanya menampilkan masalah lama yang sama dengan pagi harinya.
- **Uji 1 Jan 2027 (target kalori otomatis):** dijalankan pada kode yang kemudian di-commit sebagai `98a957a` (pukul 15.05), di database uji terpisah.
  - `otomatis` (DUPL-07 no. 20–28, butir baru) 14.54: 9 dari 9 lolos.
  - `profil` (DUPL-11) 14.55–14.56: 10 dari 10 lolos.
  - `target` (DUPL-07 no. 1–5, 13–15 dan DUPL-08) 14.56–14.59: semua lolos kecuali DUPL-08 no. 22, yang memang masih gagal (bagian 6).
  - `ai` (DUPL-05, DUPL-07 no. 12 dan 19) 14.59–15.02: 14 dari 14 lolos, termasuk DUPL-07 no. 19 yang sebelumnya Ditolak.
  - Typecheck server 0 error; typecheck dan lint client hanya menampilkan masalah lama.
  - Screenshot baru: DUPL-07_23, DUPL-07_24, DUPL-07_24b. DUPL-07_19 diganti. Screenshot lain tidak diganti. Perbedaan hasilnya dirangkum di bagian 4.3.
- **Uji 1 Jan 2027 sore (OTP, aturan password, batas login):** pada kode `c4aff35` (di-commit 17.24; file kodenya terakhir diubah 16.43, sebelum uji dimulai), di database uji terpisah (port 3307).
  - `otp` (DUPL-01 no. 15–33, butir baru) 16.46–16.48: 19 dari 19 lolos.
  - `auth` (DUPL-01 no. 1–9 dan 12–14) 16.48–16.49: 12 dari 12 lolos.
  - Uji regresi 16.50–16.59, karena akun uji sekarang harus terverifikasi: `navigasi` 7/7, `profil` 10/10, `otomatis` 9/9, `target` semua lolos kecuali DUPL-08 no. 22 (bagian 6), `whitebox` 15/15, `ingredients` 4/4, `meals` 30/30. `ai` tidak dijalankan ulang saat itu karena memanggil AI sungguhan; skrip itu dijalankan petang harinya (lihat di bawah).
  - Typecheck server 0 error; typecheck dan lint client hanya menampilkan masalah lama.
  - Screenshot DUPL-01_02 dan _03 diganti, dan 9 screenshot DUPL-01 baru ditambahkan. Tujuh screenshot DUPL-01 lainnya juga diambil ulang, tetapi filenya sama persis dengan screenshot 25 Des. Perbedaan hasilnya dirangkum di bagian 4.3.
- **Uji 1 Jan 2027 petang (chat AI):** skrip `ai` (DUPL-05, DUPL-07 no. 12 dan 19) dijalankan dua kali pada kode `main` `7ee1443`, yang sudah berisi perubahan chat AI `580a3b9` dan OTP `c4aff35`, di database uji terpisah (port 3307).
  - `OPENROUTER_MODEL` di `server/.env` masih kosong, jadi yang dipakai adalah model default baru di kode.
  - Percobaan 1 pukul 17.51–17.53: 14 dari 14 lolos. Percobaan 2 pukul 17.53–17.55: 14 dari 14 lolos.
  - Log server tidak berisi pesan minta ulang ("mencoba sekali lagi"), jadi setiap permintaan AI terjawab pada percobaan pertama. Model yang menjawab tidak tercatat, karena server tidak menyimpannya.
  - Typecheck dan lint dijalankan pada `54983d5`, hasil merge yang kodenya sama dengan `7ee1443` (yang hanya menambah perubahan dokumen): server 0 error; client hanya masalah lama.
  - Screenshot tidak diganti.
- **Uji 1 Jan 2027 malam (tombol Log In, Forgot Password, OTP login perangkat baru):** pada kode `561c54c` (di-commit 19.45; file kodenya terakhir diubah 19.02, sebelum uji dimulai), di database uji terpisah (port 3307) yang sudah diberi migrasi 005.
  - `perangkat` (DUPL-01 no. 51–60, butir baru) 19.08–19.10: 10 dari 10 lolos. Percobaan pertama 19.03–19.06 berhenti di butir pertama, karena server web uji masih memakai kode lama (bagian 5.1).
  - `lupa` (DUPL-01 no. 34–50, butir baru) 19.11–19.12: 17 dari 17 lolos.
  - `auth` (DUPL-01 no. 1–9 dan 12–14) 19.12–19.13: 12 dari 12 lolos. `otp` (no. 15–33) 19.13–19.14: 19 dari 19 lolos.
  - Uji regresi 19.15–19.23, karena akun uji sekarang juga diberi perangkat tepercaya: `navigasi` 7/7, `profil` 10/10, `meals` 30/30, `target` semua lolos kecuali DUPL-08 no. 22 (bagian 6), `otomatis` 9/9, `ingredients` 4/4, `whitebox` 15/15. `ai` tidak dijalankan ulang karena memanggil AI sungguhan.
  - Sebelum OTP login perangkat baru ditambahkan, `lupa` sudah dijalankan pada kode pengembangan: percobaan 18.40 lolos 16 dari 17 (no. 38 gagal karena skrip, bagian 5.1), lalu 18.41–18.42 lolos 17 dari 17. Pada kode itu `auth` 12/12 dan `otp` 19/19 (18.43–18.45), sedangkan `navigasi` sempat berhenti lalu lolos 7/7 saat diulang 18.46–18.47 (bagian 5.1). Tabel DUPL-01 memakai hasil uji 19.08–19.14.
  - Typecheck server 0 error; typecheck dan lint client hanya menampilkan masalah lama (6 error typecheck, 2 error dan 7 warning lint, di file yang sama dengan 25 Des). Dicek lagi pada kode final sebelum commit.
  - Screenshot baru: 12 screenshot DUPL-01 (no. 34, 36–41, dan 51–55). Screenshot DUPL-01 lama juga diambil ulang: 14 sama persis, sedangkan DUPL-01_02, _17, _18, dan _19 hanya berbeda angka hitung mundurnya, jadi tidak diganti. Perbedaan hasilnya dirangkum di bagian 4.3.
- **Uji 2 Jan 2027 pagi (setelah onboarding dan lupa password digabung):** pada hasil merge yang di-commit sebagai `fce53fc` (06.16). Konflik merge sudah diselesaikan sebelum uji dimulai pukul 05.51; setelah itu hanya skrip `perangkat` yang diubah (commit `9a480cc`, bagian 5.1). Database uji terpisah (port 3307) dibuat ulang dari dump 21 Des, lalu diberi migrasi 004 dan 005.
  - `auth` (DUPL-01) 05.51–05.52: 12 dari 12 lolos; no. 2, 3, 14, dan 27 berubah karena alur Register baru (bagian 4.4). `otp` 05.52–05.53: 19 dari 19 lolos.
  - `onboarding` (DUPL-12, butir baru) 05.53–05.54: 12 dari 12 lolos. Skrip ini dibuat anggota tim di branch `feat/onboarding`; yang dicatat di sini hanya hasil menjalankannya pada 2 Jan pagi.
  - `lupa` 05.54–05.55: 17 dari 17 lolos. `perangkat` 05.55–05.56: 7 dari 10, karena no. 55–57 gagal akibat skrip (bagian 5.1); setelah skrip diperbaiki, 05.56–05.57: 10 dari 10 lolos.
  - Uji regresi 05.58–06.08: `navigasi` 7/7, `profil` 10/10, `meals` 30/30, `target` semua lolos kecuali DUPL-08 no. 22 (bagian 6), `otomatis` 9/9, `whitebox` 15/15. `ingredients` sempat berhenti (bagian 5.1), lalu 4/4 saat diulang 06.07–06.08. `ai` tidak dijalankan ulang karena memanggil AI sungguhan.
  - Typecheck server 0 error; typecheck dan lint client hanya menampilkan masalah lama. Jest: 58 kasus lolos, yaitu 38 kasus `Ingredient` dan 20 kasus `Onboarding` (file tes dari anggota tim).
  - Screenshot: 11 screenshot DUPL-12 baru. DUPL-01_02 dan _27b diganti karena alurnya berubah. Screenshot DUPL-01 lain juga diambil ulang; yang berbeda hanya angka hitung mundur, kode yang terisi, atau posisi animasi spinner, jadi tidak diganti. Screenshot fitur lain tidak diganti.
- **Uji 2 Jan 2027 sore (Send Feedback):** pada kode `36156ae` (branch `feat/feedback`, berbasis `main` `28f8162`; di-commit 17.54, file kodenya terakhir diubah 17.29, sebelum uji 17.30 dimulai). Database uji terpisah (port 3307) dibuat ulang dari dump 21 Des, lalu diberi migrasi 004, 005, dan 006.
  - `feedback` (DUPL-13, butir baru) 17.30–17.31: 12 dari 12 lolos, dan 12 dari 12 lagi saat diulang 17.36–17.37. Diulang lagi 18.10 setelah laptop dinyalakan ulang, di database uji yang dibuat ulang dengan cara yang sama: 12 dari 12 lolos. Untuk uji 18.10 skripnya diubah supaya dialog sukses digambar ulang di screenshot DUPL-13_02 dan _05; kode aplikasinya tetap `36156ae`. Percobaan pertama 17.23–17.24 berhenti karena skrip salah mencari tombol (bagian 5.1). Percobaan 17.25–17.26 (12 dari 12) dan 17.28–17.29 (12 dari 12) memakai versi kode sebelum kode akhir (lihat DUPL-13).
  - Uji regresi: `profil` 17.33–17.34: 10/10. `navigasi` 17.31–17.33 berhenti setelah 5 butir, dan 17.37 berhenti sebelum butir pertama (bagian 5.1). Diulang sendiri 17.34–17.36 dan 17.42–17.43: 7/7 dua kali. Fitur lain tidak dijalankan ulang, karena yang berubah hanya halaman Feedback dan route baru `/api/feedback`.
  - Migrasi 006 dijalankan dua kali di database uji tanpa error. `setup.sql` dicoba untuk database baru dengan nama sementara, lalu migrasi 006 dijalankan sesudahnya: tanpa error, dan struktur tabel `feedback` sama dengan di database uji yang dimigrasi. Database sementara itu dihapus lagi. 17.59, migrasi 006 dijalankan di database utama (port 3306) atas persetujuan pemilik proyek: tanpa error, dan kolom `rating` terbentuk. Sebelumnya (17.47–17.57) MySQL utama tidak bisa start karena tabel sistem `mysql.proxies_priv` rusak (log MySQL: "Incorrect file format 'proxies_priv'"; header file indeksnya berisi nol semua). Setelah folder data MySQL dicadangkan, file tabel itu diganti dengan salinan bawaan XAMPP, lalu semua database dicek dengan `mysqlcheck`: semua tabel OK, kecuali peringatan ukuran file `mysql.db`, yang hilang setelah `REPAIR TABLE` (jumlah barisnya tetap 3). Penyebab rusaknya tidak diketahui [PERLU DICEK]. Setelah laptop dinyalakan ulang, 18.08, kolom `rating` masih ada di database utama, dan route `/api/feedback` di server utama (port 5000) aktif (tanpa login dibalas 401). Skrip uji tidak dijalankan di server utama, karena server itu mengirim email kode OTP sungguhan lewat SMTP.
  - Typecheck server 0 error. Typecheck client hanya menampilkan 6 error lama. Lint client 2 error dan 6 warning lama; warning "'error' is defined but never used" di `app/feedback.tsx` hilang karena variabel itu sekarang dipakai untuk pesan gagal.
  - Screenshot: 6 screenshot DUPL-13 baru dari uji 17.30–17.31. DUPL-13_02 dan _05 lalu diganti dari uji 18.10, dengan dialog sukses digambar ulang. Pada uji 18.10, _01, _02a, dan _04 sama persis dengan uji 17.30, dan _03 hanya berbeda posisi animasi spinner, jadi tidak diganti. Screenshot fitur lain tidak diganti.
- **Uji 2 Jan 2027 malam (setelah `weight-update` dan `feat/feedback` digabung):** pada kode `main` `c721c36`, pukul 18.18–18.28. Kedua merge di-commit 18.14, tanpa konflik. Database uji terpisah (port 3307) dibuat ulang dari dump 21 Des, lalu diberi migrasi 004, 005, dan 006.
  - Semua skrip kecuali `ai` dijalankan sekali, berurutan, dan tidak ada yang berhenti: `auth` 12/12, `otp` 19/19, `lupa` 17/17, `perangkat` 10/10 (DUPL-01), `onboarding` 12/12 (DUPL-12), `navigasi` 7/7 (DUPL-10), `feedback` 12/12 (DUPL-13), `profil` 10/10 (DUPL-11), `meals` 30/30 (DUPL-03, DUPL-04, DUPL-06), `target` semua lolos kecuali DUPL-08 no. 22 (bagian 6), `otomatis` 9/9 (DUPL-07 no. 20–28), `ingredients` 4/4 (DUPL-09), dan `whitebox` 15/15. Kesimpulan semua butir sama dengan uji sebelumnya. `ai` tidak dijalankan ulang karena memanggil AI sungguhan.
  - DUPL-07 no. 23 kini memakai pop up Update Weight yang baru. Skrip ujinya tidak diubah, dan hasilnya sama dengan 1 Jan: ring kalori "/2672 Kcal" menjadi "/2880 Kcal", goal 2880 / 108 / 432 / 80, source "auto".
  - Typecheck server 0 error. Typecheck client hanya menampilkan 6 error lama. Lint client 2 error dan 6 warning lama, di file yang sama dengan uji 2 Jan sore. Jest: 62 kasus lolos, yaitu 38 kasus `Ingredient`, 20 kasus `Onboarding`, dan 4 kasus `WeekRange` (file tes baru dari anggota tim di branch `weight-update`).
  - Screenshot: 127 screenshot diambil ulang, lalu dibandingkan per piksel dengan yang ada di `docs/screenshots/`. Sebanyak 77 sama persis. Sebagian besar dari 50 sisanya hanya berbeda tanggal (di header, kalender, atau daftar bahan), angka kode OTP, hitung mundur, atau posisi animasi spinner; lima screenshot DUPL-08 berbeda filenya, tetapi perbedaan pikselnya tidak terlihat. DUPL-07_05, DUPL-11_02, dan DUPL-11_03 juga menampilkan hal yang ditambahkan sesudah screenshot lama diambil (baris Gender di Personal Details; petunjuk di kolom Calories Goal), tetapi selebihnya sama, jadi tidak diganti. Hanya DUPL-10_03 yang diganti, karena screenshot 25 Des ternyata menangkap layar "Bundling… app/feedback.tsx" sebelum halaman Feedback selesai dimuat (lihat DUPL-10).
- **Uji 2 Jan 2027 larut malam (langkah preferensi di onboarding):** pada kode `main` `51a6732` (merge di-commit 22.08, tanpa konflik), pukul 22.17–22.33. Database uji terpisah (port 3307) dibuat ulang dari dump 21 Des, lalu diberi migrasi 004, 005, dan 006. Perubahannya hanya di client, jadi tidak ada migrasi baru.
  - `onboarding` (DUPL-12) 22.17–22.20: 17 dari 17 lolos, termasuk 5 butir baru (no. 13–17). Butir baru itu dibuat anggota tim di branch yang sama; yang dicatat di sini hanya hasil menjalankannya.
  - Uji regresi 22.20–22.31: `auth` 12/12, `lupa` 17/17, `otp` 19/19, `feedback` 12/12, `profil` 10/10, `meals` 30/30, `target` semua lolos kecuali DUPL-08 no. 22 (bagian 6), `otomatis` 9/9, `ingredients` 4/4, `whitebox` 15/15. `navigasi` dan `perangkat` berhenti sebelum butir pertama karena skrip uji (bagian 5.1), lalu lolos 7/7 dan 10/10 saat diulang sendiri 22.31–22.33. `ai` tidak dijalankan ulang karena memanggil AI sungguhan.
  - Sebelum commit kedua (`fa29f33`) ada, semua skrip kecuali `ai` sudah dijalankan pada merge pertama `4aa9649` (21.45–22.02). `onboarding` lolos 15 dari 15, dan hasil skrip lain sama dengan di atas, kecuali `lupa` dan `navigasi` yang tidak selesai, juga saat diulang 22.02–22.07 (bagian 5.1). Tabel DUPL-12 memakai hasil uji 22.17–22.20.
  - Typecheck server 0 error. Typecheck client hanya menampilkan 6 error lama. Lint client 2 error dan 6 warning lama. Jest: 70 kasus lolos, yaitu 38 kasus `Ingredient`, 24 kasus `Onboarding`, 4 kasus `WeekRange`, dan 4 kasus `keyboardSpace` (4 kasus `Onboarding` dan semua kasus `keyboardSpace` baru dari anggota tim).
  - Screenshot: 14 screenshot DUPL-12 baru. Delapan screenshot DUPL-12 lama diganti, karena garis langkah di atas layar kini enam bagian dan DUPL-12_07 pindah ke langkah alergi. DUPL-12_01a, _09, dan _12b sama persis. Screenshot fitur lain yang diambil ulang tidak diganti: yang berbeda hanya tanggal, kode OTP, hitung mundur, spinner, teks yang sedang terseleksi (DUPL-08_09), garis pemeriksa ejaan browser (DUPL-13_04), atau hal yang sudah dicatat pada uji malam di atas.
- **Uji 2 Jan 2027 22.54–23.16 (setelah `pengingat-makan` digabung):** pada kode `main` `74f054d` (merge di-commit 22.48, tanpa konflik). Database uji terpisah (port 3307) dibuat ulang dari dump 21 Des, lalu diberi migrasi 004 sampai 007.
  - `notifikasi` (DUPL-14 no. 1–12) dan `navigasi` (DUPL-10) 22.54–22.55: 12 dari 12 dan 7 dari 7 lolos. Skrip `notifikasi` dibuat anggota tim di branch yang sama; yang dicatat di sini hanya hasil menjalankannya.
  - Uji regresi 22.55–23.14: `onboarding` 17/17, `auth` 12/12, `otp` 19/19, `lupa` 17/17, `perangkat` 10/10, `feedback` 12/12, `profil` 10/10, `meals` 30/30, `target` semua lolos kecuali DUPL-08 no. 22 (bagian 6), `otomatis` 9/9, `ingredients` 4/4, `whitebox` 15/15. `ai` tidak dijalankan ulang karena memanggil AI sungguhan.
  - Pemeriksaan tambahan 23.15–23.16 dengan skrip lepas (tidak disimpan di repo): 7 dari 9 pemeriksaan lolos. Dua yang gagal adalah bug asli, yaitu bug no. 17 dan 18 (bagian 5). Bug no. 19 dan 20 ditemukan dari membaca kode.
  - Typecheck server 0 error. Typecheck client 12 error: 6 error lama, dan 6 error baru di `services/__tests__/deviceNotifications.test.ts`. Lint client 2 error dan 6 warning lama. Jest: 91 kasus lolos, yaitu 70 kasus yang sudah ada, 12 kasus `NotificationItem`, dan 9 kasus `deviceNotifications` (21 kasus baru itu dari anggota tim).
  - Migrasi 007 dijalankan dua kali di database uji tanpa error, dan `setup.sql` menghasilkan struktur tabel `notifikasi` yang sama. 23.17, migrasi 007 dijalankan di database utama (port 3306) atas persetujuan pemilik proyek: tanpa error, 7 akun tetap ada.
- **Uji 2 Jan 2027 23.31–23.50 (perbaikan bug notifikasi):** pada kode yang kemudian di-commit sebagai `6d5d6a3` (23.52). Database uji terpisah (port 3307) dibuat ulang dengan cara yang sama, lalu diberi migrasi 004 sampai 008.
  - `notifikasi` (DUPL-14 no. 1–15; no. 13–15 baru) 23.31–23.32: 14 dari 15, karena no. 15 gagal akibat skenario skrip (bagian 5.1). Setelah skrip diperbaiki, 23.35–23.36: 15 dari 15 lolos.
  - Pemeriksaan tambahan (DUPL-14 no. 16–24) 23.32–23.36: semuanya lolos, termasuk dua pemeriksaan yang gagal pada uji 23.15–23.16.
  - Uji regresi penuh 23.36–23.50, semua skrip kecuali `ai`, berurutan dan tidak ada yang berhenti: `onboarding` 17/17, `auth` 12/12, `otp` 19/19, `lupa` 17/17, `perangkat` 10/10, `navigasi` 7/7, `feedback` 12/12, `profil` 10/10, `meals` 30/30, `target` semua lolos kecuali DUPL-08 no. 22 (bagian 6), `otomatis` 9/9, `ingredients` 4/4, `notifikasi` 15/15, `whitebox` 15/15.
  - Typecheck server 0 error. Typecheck client kembali hanya 6 error lama. Lint client 2 error dan 6 warning lama. Jest: 100 kasus lolos (91 kasus tadi dan 9 kasus baru `deviceNotifications`, DN-10 sampai DN-18). Lima bagian perbaikan di `deviceNotifications.ts` juga dicabut satu per satu untuk memeriksa tesnya: setiap kali, satu kasus Jest gagal.
  - Migrasi 008 dijalankan dua kali di database uji tanpa error. Baris yang sudah ada tidak berubah, dan strukturnya sama dengan hasil `setup.sql`. 23.50, migrasi 008 dijalankan di database utama (port 3306) atas persetujuan pemilik proyek: tanpa error, 7 akun dan 12 bahan tetap ada.
  - Screenshot: 6 screenshot DUPL-14 baru. DUPL-10_01 dan _01b diganti, karena halaman Notification sekarang berisi notifikasi. Dari 139 screenshot lain yang diambil ulang, 60 sama persis. Yang berbeda umumnya hanya tanggal, angka kode OTP, hitung mundur, posisi spinner, titik oranye di ikon lonceng (baru, tampil saat ada notifikasi yang belum dibaca), atau hal yang sudah dicatat pada uji malam di atas, jadi tidak diganti.
  - Pada kedua uji ini skrip dijalankan dengan header `Connection: close` (lewat berkas di luar repo) supaya tidak terkena "fetch failed" (bagian 5.1). Tidak ada lagi kegagalan itu.
- **Pengujian unit** (white box dan pengujian kelas) dikerjakan 21 Des pagi: [whitebox.md](whitebox.md) dan [unit-test.md](unit-test.md). Diulang 25 Des pada kode `cffa5df`: 38 kasus uji kelas dan 15 jalur white box lolos. File yang diuji (`server/routes/meals.ts` dan `client/models/Ingredient.ts`) tidak berubah sejak 21 Des, jadi kedua dokumen itu tetap berlaku.
- **Analisis statis 25 Des** (kode `cffa5df`): typecheck client hanya menampilkan 6 error lama di `components/FloatingTabBar.tsx` dan `app/(tabs)/_layout.tsx`; lint client 2 error dan 7 warning lama; typecheck server 0 error.
- **[PERLU DICEK]** menandai detail yang tidak bisa dipastikan dari catatan sesi.

---

## 1. Ringkasan Sistem

**Nama aplikasi:** MASEH (Healthy Meal Recommender)

**Deskripsi singkat:** aplikasi mobile untuk mencatat makanan dan minum harian, mengatur target kalori dan nutrisi, serta meminta rekomendasi menu dari AI. Rekomendasi AI memakai data pengguna: alergi, preferensi, kebutuhan nutrisi, dan bahan makanan yang ada di rumah.

**Tujuan:** membantu pengguna makan sesuai kebutuhan gizinya, dengan memanfaatkan bahan yang tersedia, terutama yang paling cepat kedaluwarsa.

**Fitur utama / use case:**
1. Registrasi dan login, termasuk verifikasi email dengan kode OTP, batas login gagal, lupa password (Forgot Password) dengan kode OTP, dan kode OTP saat login dari perangkat baru
2. Rekomendasi menu oleh Chat AI (Sequence Diagram #6)
3. Mencatat makanan (Log Food: form manual dan daftar "My meals")
4. Mengedit dan menghapus catatan makanan (geser item, form edit)
5. Menambahkan rekomendasi AI ke daftar makanan harian ("Add to Daily Meals", dengan kartu sukses) dan meminta resep menu dari kartu AI (tombol "Recipe")
6. Melihat riwayat makanan per tanggal dan Calendar (popup Menu Details)
7. Mengatur target kalori dan nutrisi, termasuk target otomatis dari profil
8. Mengatur target hidrasi dan mencatat minum
9. Mengelola bahan makanan (Ingredients)
10. Navigasi ke Profile, Feedback, dan halaman Notification
11. Mengubah Personal Details: Age, Gender (jenis kelamin), Diet Goal, dan Activity Level
12. Onboarding akun baru setelah verifikasi email: data tubuh, tujuan, gender, preferensi makanan, alergi dan bahan yang tidak disukai, serta target kalori
13. Mengirim feedback (Send Feedback) dan menyimpannya di server
14. Notifikasi dan pengingat: minum air, rekomendasi makan, bahan hampir kedaluwarsa, dan catat makan, di halaman Notification dan di HP

**Tech stack:**

| Bagian | Teknologi |
|---|---|
| Client (mobile) | Expo SDK 58 (`expo ~58.0.22`), React Native 0.88.1, React 19.3, Expo Router `~58.0.29`, TypeScript `~6.0.3`, `expo-secure-store` (sesi login), `expo-notifications` `~58.1.12` (pengingat di HP), `@expo/vector-icons` |
| Server (backend) | Node.js, Express `^5.2.1`, TypeScript, `tsx` (dev), `jsonwebtoken` (JWT), `bcryptjs` (hash password), `mysql2`, `nodemailer` `^11.4.1` (email kode OTP) |
| Database | MySQL/MariaDB (XAMPP), database `maseh_db` |
| AI | OpenRouter API, dipanggil dari `server/models/Sistem_AI.ts` lewat `server/services/openrouter.ts`. `OPENROUTER_MODEL` di `server/.env` kosong (dicek 21 Des), jadi dipakai model default di kode: `meta/muse-ember-1.1:free` (utama) dan `nvidia/nemotron-3.5-super-vl:free` (cadangan bila model utama gagal). Default ini tidak berubah sejak commit `9fb4b9a` (13 Des), dan `OPENROUTER_MODEL` masih kosong saat dicek 25 Des. Model yang menjawab pada 13–21 Des tidak tercatat. Pada 23 Des, model utama menolak semua permintaan dengan `404: This model is unavailable for free`, sehingga semua jawaban yang tercatat 23 Des datang dari model cadangan (dilihat dari field `model` di respons OpenRouter; lihat bug no. 11). Batas waktu menunggu jawaban AI: 45 detik sampai 23 Des, lalu 75 detik di server dan 90 detik di aplikasi sejak commit `78597ed`. Sejak commit `580a3b9` (1 Jan 2027), model default di kode adalah `prime-intellect/intellect-4:free`, dengan cadangan `nvidia/nemotron-3.5-super-vl:free` dan `particle-ai/particle-1:free`; `OPENROUTER_MODEL` masih kosong saat dicek 1 Jan 2027. `max_tokens` naik dari 4.000 menjadi 10.000. Jawaban yang rusak (terpotong, kosong, atau bukan JSON yang valid) atau yang melewati batas waktu diminta ulang satu kali, dengan model lain didahulukan. Batas waktunya 45 detik untuk percobaan pertama dan 35 detik untuk percobaan kedua; di aplikasi tetap 90 detik |

---

## 2. Lingkungan Pengujian

**Perangkat lunak yang dipakai untuk testing:**

| Perangkat lunak | Versi / keterangan |
|---|---|
| Sistem operasi | Windows 11 Home Single Language (10.0.26300) |
| Node.js | v22.19.0 |
| Expo CLI / Metro | dari Expo SDK 58. Aplikasi dijalankan versi web: `npx expo start --web --port 8099` |
| Browser | Google Chrome 159.0.8154.112 (sampai 21 Des) dan 159.0.8154.113 (uji ulang 25 Des), dikendalikan otomatis |
| Otomasi UI | `playwright-core` 1.66.1 (skrip Node.js) |
| Server API | Express di port 5000 (`npm run dev`). Pada 13 Des tes AI, pada uji 23 Des, dan pada uji ulang 21 dan 25 Des, memakai server terpisah di port 5055 |
| Database | MariaDB 10.4.32 (XAMPP) di 127.0.0.1:3306 |
| Database uji ulang 21 Des | MariaDB XAMPP gagal start pada 21 Des pagi karena redo log InnoDB-nya rusak ("Missing MLOG_CHECKPOINT"). Uji ulang memakai **salinan** database: folder data disalin, `maseh_db` di-dump dalam mode pemulihan, lalu diimpor ke instance MariaDB 10.4.32 terpisah di port 3307. Folder data XAMPP asli tidak diubah |
| Database uji 23 dan 25 Des, 1 Jan 2027 | Instance MariaDB 10.4.32 terpisah di port 3307 lagi, diisi dari dump 21 Des. Tujuannya agar database XAMPP yang dipakai sehari-hari tidak tersentuh oleh tes. Tes memakai akun sementara yang dibuat dan dihapus oleh skrip |
| Uji API | `curl` dan `fetch` Node.js |
| Email kode OTP (1 Jan 2027) | Uji otomatis: server dijalankan dengan `EMAIL_FOLDER`, sehingga email ditulis sebagai file JSON, lalu skrip membaca kodenya dari file itu. Jalur SMTP dicek dengan server SMTP palsu lokal (skrip Node.js, port 2525). Pengiriman sungguhan lewat Gmail hanya dicoba oleh pemilik proyek (lihat DUPL-01) |
| Unit test | Jest 30.5.2 dengan `jest-expo` 58.0.17 (preset `jest-expo/node`) |
| Analisis statis | `npx tsc --noEmit` (typecheck) dan `npx expo lint` |

**Perangkat yang dipakai:**
- Tidak ada HP fisik atau emulator Android/iOS. Semua pengujian UI dijalankan di **versi web aplikasi (React Native Web) di Chrome**, dengan ukuran layar seperti HP: **390×844**, **360×740**, dan **360×640** piksel.
- Input memakai mouse, kecuali satu tes gestur geser yang juga memakai sentuhan (touch) emulasi Chrome.
- Spesifikasi laptop pengembang (dicek 21 Des): ASUS VivoBook M3400QA, prosesor AMD Ryzen 5 5600H with Radeon Graphics, RAM 8 GB (7,41 GB terbaca oleh Windows), Windows 11 Home Single Language (10.0.26300).

**Metode pengujian yang dilakukan:**
1. **Black box lewat UI:** skrip Playwright membuka aplikasi web, mengisi form, menekan tombol, menggeser item, lalu memeriksa teks di layar dan mengambil tangkapan layar. Kondisi server mati disimulasikan dengan memblokir request API di browser.
2. **Black box lewat API:** request HTTP langsung ke endpoint server, dengan data valid maupun salah, lalu memeriksa kode status dan isi respons.
3. **Pemeriksaan database:** setelah aksi di UI atau API, isi tabel (`log_kalender`, `menu_makanan`, `kebutuhan_nutrisi`, `log_asupan_air`; sejak 1 Jan 2027 juga `pengguna`, `kode_otp`, `login_gagal`, dan `perangkat_tepercaya`; sejak 2 Jan 2027 juga `profil` dan `preferensi` untuk onboarding, serta `feedback` untuk Send Feedback, dan `notifikasi` untuk pengingat) dicek dengan query SQL.
4. **Analisis statis:** typecheck dan lint setiap kali kode berubah.
5. **Diagnosis AI langsung di server (23 Des):** skrip memanggil `Sistem_AI.processQuery()` berulang kali, tanpa lewat layar, dengan pertanyaan dan data profil yang mirip akun pengguna (alergi udang dan kacang tanah, tidak suka pare dan terong, telur kedaluwarsa hari ini). Yang dicatat untuk tiap jawaban: ada tidaknya kartu menu (`recipe`), model yang menjawab, dan lama jawaban. Dipakai untuk mencari penyebab bug no. 10 dan 11.

Pengujian dijalankan oleh asisten AI (Claude Code) memakai skrip otomatis, bukan diklik manual. Akun yang dipakai: akun demo `demo@example.com` (Haiqal Demo) dan akun sementara `tes-merge-1/2`, `tes-target-1/2`, `tes-login-1` `@example.com`. Pada uji ulang 21 Des ditambah `tes-dupl-1` sampai `tes-dupl-5` dan `tes-wb-1` `@example.com`, pada 23 dan 25 Des ditambah `tes-nav-1` dan `tes-pd-1` `@example.com`, pada 1 Jan 2027 siang ditambah `tes-auto-1@example.com`, pada 1 Jan 2027 sore ditambah `tes-otp-1`, `tes-otp-2`, `tes-pw-1` sampai `tes-pw-3`, dan `tes-lock-1` `@example.com`, pada 1 Jan 2027 malam ditambah `tes-reset-1` sampai `tes-reset-4` dan `tes-perangkat-1` sampai `tes-perangkat-3` `@example.com`, pada 2 Jan 2027 pagi ditambah `tes-onb-1` sampai `tes-onb-3` `@example.com`, dan pada 2 Jan 2027 sore ditambah `tes-fb-1` dan `tes-fb-2` `@example.com` (serta `tes-fb-9@example.com`, dipakai sekali untuk melihat struktur tombol Send feedback di web, bukan untuk butir uji). Pada 2 Jan 2027 22.54–23.50 ditambah `tes-notif-1` sampai `tes-notif-7` `@example.com` (`tes-notif-5` hanya dipakai untuk mencari penyebab kegagalan skrip, lihat bagian 5.1). Email `tes-lock-x@example.com`, `tes-pw-9@example.com`, dan `tes-reset-x@example.com` dipakai tanpa akun (login ke email yang tidak terdaftar, pendaftaran yang ditolak, dan Forgot Password untuk email yang tidak terdaftar). Akun sementara dan catatan login gagalnya dihapus setelah tes selesai.

Metode tambahan pada 21 Des: **white box** (basis path testing, 15 jalur) dan **pengujian kelas** dengan Jest (38 kasus).

---

## 3. Daftar Modul yang Diuji (Material Pengujian)

| Kode | Modul / Use Case | File terkait |
|---|---|---|
| DUPL-01 | Registrasi & Login | `client/app/login.tsx`, `client/app/register.tsx`, `client/app/verify-email.tsx`, `client/components/LoginForm.tsx`, `client/components/RegisterForm.tsx`, `client/components/OtpCodeInput.tsx`, `client/utils/validation.ts`, `client/services/session.ts`, `server/routes/auth.ts`, `server/services/otp.ts`, `server/services/email.ts`, `server/services/batasLogin.ts`, `server/utils/password.ts`, `server/database/migrasi/004-otp.sql`, `client/app/forgot-password.tsx`, `client/app/reset-password.tsx`, `client/components/LoginFooter.tsx`, `client/components/AuthScreen.tsx`, `client/components/AuthInput.tsx`, `client/hooks/useOtpTimer.ts`, `client/services/auth.ts`, `client/services/perangkat.ts`, `server/services/perangkat.ts`, `server/database/migrasi/005-perangkat.sql` |
| DUPL-02 | Rekomendasi Menu oleh Chat AI | `server/models/Sistem_AI.ts`, `server/models/Preferensi.ts`, `server/models/Bahan_Makanan.ts`, `server/models/Kebutuhan_Nutrisi.ts`, `server/routes/chat.ts`, `server/database/seed-rekomendasi.js`, `client/services/chat.ts` |
| DUPL-03 | Mencatat Makanan (Log Food) | `client/app/(tabs)/meals.tsx`, `client/components/log-food/LogFoodSheet.tsx`, `client/components/log-food/NewMealForm.tsx`, `client/components/log-food/MealOptionCard.tsx`, `client/shared/SuccessPopup.tsx`, `client/services/meals.ts`, `server/routes/meals.ts` |
| DUPL-04 | Mengedit & Menghapus Catatan Makanan | `client/components/meals/EditMealSheet.tsx`, `client/components/meals/MealItem.tsx`, `client/components/meals/MealGroup.tsx`, `client/shared/SwipeableRow.tsx`, `server/routes/meals.ts` |
| DUPL-05 | Menambahkan Rekomendasi AI ke Daily Meals & Meminta Resep | `client/app/(tabs)/chat.tsx`, `client/components/chat/RecipeCard.tsx`, `client/components/chat/MessageBubble.tsx`, `client/components/chat/ChatInput.tsx`, `client/shared/SuccessPopup.tsx`, `client/contexts/MealsContext.tsx`, `client/services/chat.ts`, `client/services/meals.ts`, `server/models/Sistem_AI.ts`, `server/routes/chat.ts`, `server/services/openrouter.ts` |
| DUPL-06 | Riwayat per Tanggal & Calendar | `client/app/(tabs)/calendar.tsx`, `client/components/calendar/MenuDetailsSheet.tsx`, `client/components/meals/DateSelector.tsx`, `server/routes/meals.ts` |
| DUPL-07 | Mengatur Target Kalori & Nutrisi | `client/shared/EditCaloriesSheet.tsx`, `client/components/MyTargetCard.tsx`, `client/app/(tabs)/index.tsx`, `client/app/(tabs)/meals.tsx`, `server/routes/meals.ts`, `server/routes/profile.ts`, `server/routes/weight.ts`, `server/models/Kebutuhan_Nutrisi.ts`, `server/models/Profil.ts`, `server/models/Sistem_AI.ts`, `client/components/PersonalDetailsSheet.tsx`, `client/models/PersonalDetails.ts`, `client/components/UpdateWeightSheet.tsx`, `client/models/WeekRange.ts`, `client/shared/BottomSheet.tsx` |
| DUPL-08 | Mengatur Target Hidrasi & Mencatat Minum | `client/components/health/EditTargetSheet.tsx`, `client/app/(tabs)/health.tsx`, `client/services/hydration.ts`, `server/routes/hydration.ts` |
| DUPL-09 | Mengelola Bahan Makanan (Ingredients) | `client/components/ingredients/IngredientsSheet.tsx`, `client/components/ingredients/IngredientForm.tsx`, `client/components/ingredients/IngredientRow.tsx`, `server/routes/ingredients.ts` |
| DUPL-10 | Navigasi Profile, Feedback & Notifikasi | `client/app/(tabs)/_layout.tsx`, `client/app/_layout.tsx`, `client/shared/MainHeader.tsx`, `client/app/notification.tsx`, `client/components/notification/NotificationFilter.tsx`, `client/components/profile/ProfileHeader.tsx`, `client/app/profile.tsx`, `client/app/feedback.tsx` |
| DUPL-11 | Mengubah Personal Details (Age, Gender, Diet Goal, Activity Level) | `client/components/PersonalDetailsSheet.tsx`, `client/models/PersonalDetails.ts`, `client/app/profile.tsx`, `server/routes/profile.ts` |
| DUPL-12 | Onboarding Akun Baru | `client/app/onboarding.tsx`, `client/components/onboarding/OnboardingHeader.tsx`, `client/components/onboarding/OnboardingCards.tsx`, `client/components/onboarding/OnboardingButton.tsx`, `client/components/onboarding/OnboardingResult.tsx`, `client/components/onboarding/OnboardingWelcome.tsx`, `client/models/Onboarding.ts`, `client/services/onboarding.ts`, `client/services/session.ts`, `client/app/_layout.tsx`, `client/app/verify-email.tsx`, `client/components/AppSplash.tsx`, `server/routes/profile.ts`, `client/components/onboarding/OnboardingFood.tsx`, `client/components/profile/FoodPreferencesSheet.tsx`, `client/models/FoodPreferences.ts`, `client/services/FoodPreferencesService.ts`, `server/routes/preferences.ts`, `client/shared/KeyboardSafeView.tsx`, `client/hooks/useScrollToInput.ts`, `client/hooks/useKeyboardHeight.ts`, `client/utils/keyboardSpace.ts` |
| DUPL-13 | Mengirim Feedback | `client/app/feedback.tsx`, `client/services/api.ts`, `client/utils/confirm.ts`, `server/routes/feedback.ts`, `server/index.ts`, `server/database/migrasi/006-feedback.sql`, `server/database/setup.sql`, `server/database/cekMigrasi.ts` |
| DUPL-14 | Notifikasi & Pengingat | `client/app/notification.tsx`, `client/app/_layout.tsx`, `client/app/(tabs)/index.tsx`, `client/app/profile.tsx`, `client/shared/MainHeader.tsx`, `client/components/notification/NotificationCard.tsx`, `client/components/notification/NotificationFilter.tsx`, `client/models/NotificationItem.ts`, `client/services/notifications.ts`, `client/services/deviceNotifications.ts`, `client/services/ingredients.ts`, `server/routes/notifications.ts`, `server/services/notifikasi.ts`, `server/database/migrasi/007-notifikasi.sql`, `server/database/migrasi/008-notifikasi-dihapus.sql`, `server/database/setup.sql`, `server/database/cekMigrasi.ts` |

---

## 4. Butir Uji per Use Case (untuk bagian Pengujian Integrasi)

Nomor butir berurutan dalam satu use case, dan nama screenshot mengikuti nomor itu. Butir yang diuji lewat API tidak punya tampilan layar, jadi kolom Screenshot-nya diisi "– (uji API)".

### DUPL-01 Registrasi & Login

Alur yang diuji: membuka aplikasi tanpa login, mendaftar akun baru, diarahkan ke Login, lalu masuk ke Home. Waktu uji: 20 Des 23:30–23:36 dan 21 Des 00:02 (login), serta 21 Des 00:35 (registrasi, setelah perbaikan login dari branch `database` digabung). Layar 390×844. Uji ulang 21 Des 06:48: semua butir UI memberi hasil yang sama. Uji ulang 25 Des 10:18–10:19 (kode `cffa5df`, akun `tes-login-1`): hasilnya sama.

- **Uji 1 Jan 2027 sore** (kode `c4aff35`): alurnya berubah karena OTP. Setelah Sign Up, pengguna masuk ke halaman kode "Verify Your Email", dan baru masuk Home setelah kodenya benar. Skrip `auth` 16.48–16.49: 12 dari 12 lolos; butir 1, 4–7, dan 9 hasilnya sama dengan sebelumnya. Skrip `otp` (no. 15–33) 16.46–16.48: 19 dari 19 lolos.
- **Uji 1 Jan 2027 malam** (kode `561c54c`): setelah kode OTP benar, perangkat diingat, dan login dari perangkat yang belum dikenal meminta kode login. Skrip `perangkat` (no. 51–60) 19.08–19.10: 10 dari 10 lolos. Skrip `lupa` (no. 34–50) 19.11–19.12: 17 dari 17 lolos. Skrip `auth` 19.12–19.13: 12 dari 12 lolos; no. 14 kini juga memeriksa token perangkat yang disimpan browser, dan no. 4 memakai browser baru yang membawa token itu. Skrip `otp` 19.13–19.14: 19 dari 19 lolos; login dengan password benar di no. 30–32 memakai token perangkat akun uji. Hasil butir no. 1–33 lainnya sama dengan uji sore.
- **Uji 2 Jan 2027 pagi** (kode `fce53fc`): alur Register berubah. Setelah Sign Up, aplikasi pindah ke Login dengan dialog "Registrasi Berhasil" dan email sudah terisi. Login lalu membuka halaman kode, dan kode benar membuka onboarding (DUPL-12) sebelum Home. Skrip `auth` 05.51–05.52: 12 dari 12 lolos; no. 2, 3, 14, dan 27 diperbarui. Skrip `otp` 19 dari 19, `lupa` 17 dari 17, dan `perangkat` 10 dari 10 (setelah skrip diperbaiki, bagian 5.1).

**Verifikasi email dengan kode OTP (sejak 1 Jan 2027).**
- Kode 6 digit dikirim ke email saat Sign Up. Kode berlaku 10 menit dan hanya kode terbaru yang berlaku. Database hanya menyimpan HMAC-SHA256 kode, bukan kodenya.
- Kirim ulang paling cepat 60 detik setelah kode terakhir, maksimal 5 kode per jam. Kode salah maksimal 5 kali, setelah itu harus minta kode baru.
- Login dengan password benar pada akun yang belum terverifikasi diarahkan ke halaman kode. Kode benar langsung masuk Home (sejak 2 Jan 2027, lewat onboarding dulu; DUPL-12). Email yang belum terverifikasi boleh didaftarkan ulang; nama dan passwordnya diganti.
- Aturan password: 8–64 karakter tanpa spasi, wajib ada huruf kecil, huruf besar, dan angka. Simbol apa pun boleh. Pesan error hanya menyebut syarat yang belum terpenuhi.
- Batas login: 5 kali gagal dalam 15 menit membuat login dikunci 15 menit. Dihitung per email, termasuk email yang tidak terdaftar.
- Akun yang sudah ada sebelum migrasi 004 (termasuk `demo@example.com`) ditandai terverifikasi oleh migrasi itu.
- Cara uji: email ditulis server ke `EMAIL_FOLDER`, lalu skrip membaca kodenya dari sana. Untuk menguji kedaluwarsa, jeda kirim ulang, batas per jam, dan kunci login tanpa menunggu 1–60 menit, skrip memundurkan kolom waktu di database. Akun uji fitur lain ditandai terverifikasi langsung di database oleh `akunBaru` di `e2e/lib/helper.js`.

**Tombol Log In, Forgot Password, dan kode OTP login dari perangkat baru (sejak 1 Jan 2027 malam).**
- Tombol Log In menampilkan spinner dan tidak bisa ditekan selama request login berjalan. Ketukan kedua yang datang sebelum layar sempat diperbarui juga diabaikan.
- Forgot Password: "Forgot password?" di Login membuka halaman Forgot Password dengan email ikut terisi. Send Code mengirim kode 6 digit ke email, lalu halaman Reset Password meminta kode, password baru, dan konfirmasinya. Reset berhasil langsung masuk Home, juga untuk akun yang belum pernah memverifikasi email: akun itu tidak melewati onboarding, karena menurut keputusan pemilik proyek (2 Jan 2027) penggunanya sudah punya akun. Perilaku ini belum punya butir uji.
- Aturan kode reset sama dengan kode verifikasi email: berlaku 10 menit, jeda kirim ulang 60 detik, maksimal 5 kode per jam, dan maksimal 5 kali salah. Kode verifikasi, kode reset, dan kode login dihitung terpisah, jadi kode untuk satu tujuan tidak berlaku untuk tujuan lain. Password baru diperiksa lebih dulu, sehingga password yang ditolak tidak memakai jatah percobaan kode.
- Email yang tidak terdaftar mendapat jawaban yang sama dengan email terdaftar, dan tidak ada email yang dikirim. Reset password membuka kunci login, menandai email terverifikasi, dan mencabut semua perangkat tepercaya akun itu.
- OTP login perangkat baru: login dengan password benar dari perangkat yang belum dikenal membuka halaman "Verify It's You", dan kode login dikirim ke email. Setelah kode benar, aplikasi menyimpan token perangkat acak (64 karakter hex) yang berlaku 30 hari. Database hanya menyimpan hash SHA-256 token itu (tabel `perangkat_tepercaya`, migrasi 005). Verifikasi email dan reset password juga memberi token perangkat. Logout tidak menghapus token perangkat.
- Kirim ulang dan cek kode login memerlukan tanda "tantangan" dari jawaban login, yang berlaku 15 menit. Tanda ini hanya disimpan di memori aplikasi, tidak di URL, sehingga halaman kode yang dimuat ulang kembali ke Login.
- Cara uji: akun uji fitur lain diberi satu perangkat tepercaya langsung di database oleh `akunBaru` di `e2e/lib/helper.js`, dan browser uji bisa diberi token itu, sehingga login tidak meminta kode.
- Keterbatasan yang diketahui (dari membaca kode, tidak ada butir ujinya): reset password tidak mencabut token sesi (JWT) yang sudah dipegang perangkat lain. Pesan umum untuk email tidak terdaftar juga belum sepenuhnya menyembunyikan email mana yang terdaftar, karena Register tetap menjawab "Email sudah terdaftar." dan jeda kirim ulang 60 detik (HTTP 429) hanya muncul untuk email terdaftar (terlihat di no. 42 dan 44).

Nomor 12–33 ditambahkan 1 Jan 2027 sore dan nomor 34–60 1 Jan 2027 malam, sehingga nomornya tidak berurutan di dalam tabel.

**Pemeriksaan lain 1 Jan 2027 (di luar skrip `auth` dan `otp`):**
- 16.44, migrasi 004 pada salinan database (port 3307): keempat akun lama langsung terverifikasi, dan kolom `email_terverifikasi_pada` berdefault NULL. Migrasi dijalankan ulang setelah akun uji `tes-migrasi-1` yang belum terverifikasi ditambahkan; akun itu tetap belum terverifikasi (lalu dihapus).
- `setup.sql` dicoba untuk database baru dengan nama sementara: akun demo terverifikasi, tabel `kode_otp` dan `login_gagal` terbentuk, dan migrasi 004 sesudahnya tidak error. Database sementara itu lalu dihapus.
- Mode pengiriman email dicek dengan skrip: tanpa SMTP, isi email tampil di terminal server; dengan `NODE_ENV=production` tanpa SMTP, pengiriman ditolak; dengan server SMTP palsu lokal, email diterima dengan From, To, dan Subject yang benar; dengan port SMTP tertutup, hasilnya 502 "Email kode verifikasi gagal dikirim. Coba lagi beberapa saat lagi.", kode tidak tertinggal di database, dan permintaan berikutnya tidak terhalang jeda 60 detik.
- 17.11, migrasi 004 dijalankan di database utama (port 3306) setelah database dicadangkan: 4 akun, semuanya terverifikasi. Server di port 5000 lalu menjawab login email uji yang tidak terdaftar dengan HTTP 401 "Email atau password salah." (catatan gagalnya dihapus).
- **Dicoba pemilik proyek, bukan skrip:** setelah SMTP Gmail diisi di `server/.env`, pemilik proyek mendaftar dengan alamat emailnya sendiri dan melaporkan bahwa kode OTP masuk ke email. Kode itu lalu dimasukkan di halaman verifikasi dan aplikasi langsung masuk ke Home (dikonfirmasi pemilik proyek). Waktunya setelah 17.11; jam persisnya tidak tercatat.

**Pemeriksaan lain 1 Jan 2027 malam (di luar skrip `lupa` dan `perangkat`):**
- Migrasi 005 dijalankan dua kali di database uji (port 3307) tanpa error, dan struktur tabel `perangkat_tepercaya` sesuai: kunci unik `token_hash`, dan foreign key ke `pengguna` dengan ON DELETE CASCADE.
- `setup.sql` dicoba untuk database baru dengan nama sementara, lalu migrasi 005 dijalankan sesudahnya: keduanya tidak error dan tabel `perangkat_tepercaya` terbentuk. Database sementara itu lalu dihapus.
- 19.39, migrasi 005 dijalankan di database utama (port 3306) atas persetujuan pemilik proyek. Tabel `perangkat_tepercaya` terbentuk dengan struktur yang sama (0 baris). Database tidak dicadangkan dulu, karena migrasi ini hanya menambah tabel baru. Login ke server utama (port 5000) sesudahnya belum dicoba.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Buka aplikasi tanpa sesi login | Halaman Login tampil | Halaman "Welcome back" tampil, URL `/login` | Diterima | DUPL-01_01.png |
| 2 | Register: nama "Tes Login", email `tes-login-1@example.com`, password & ulangi password "Password123", tap Sign Up | Sampai 25 Des: akun dibuat, pindah ke halaman Login. 1 Jan 2027: akun dibuat, pindah ke halaman kode OTP, dan kode dikirim ke email. Sejak 2 Jan 2027: akun dibuat, pindah ke Login dengan email terisi, dan kode dikirim ke email | 20–25 Des: pindah ke Login dengan kotak hijau "Registrasi berhasil! Silakan masuk dengan akun baru Anda.". 1 Jan 2027: halaman "Verify Your Email" tampil dengan alamat `tes-login-1@example.com` (URL `/verify-email`), "Code expires in 9:58", dan "Resend in 0:58". Satu email OTP terkirim dengan subjek "Kode verifikasi MASEH: " diikuti 6 digit. Kolom `email_terverifikasi_pada` masih NULL. 2 Jan 2027: dialog "Registrasi Berhasil / Akun kamu sudah dibuat. Silakan login untuk memasukkan kode verifikasi.", lalu halaman "Welcome back" (URL `/login?email=tes-login-1%40example.com`). Satu email OTP terkirim dengan subjek "Kode verifikasi MASEH: " diikuti 6 digit, dan kolom `email_terverifikasi_pada` masih NULL | Diterima | DUPL-01_02.png |
| 3 | Lanjutan butir 2: sampai 25 Des dan sejak 2 Jan 2027, lihat kolom email di Login; 1 Jan 2027, tap "Back to Log In" di halaman kode | Email terisi otomatis | Kolom email berisi `tes-login-1@example.com` (juga 1 dan 2 Jan 2027) | Diterima | DUPL-01_03.png |
| 4 | Login dengan `tes-login-1@example.com` / "Password123" | Masuk ke Home | Home tampil dengan nama "Tes Login". Login lewat form juga berhasil dengan akun `tes-merge-2@example.com` (20 Des). 1 Jan 2027: setelah email diverifikasi (no. 14), login di browser baru tanpa sesi langsung masuk Home. Sejak uji 1 Jan malam, browser baru itu membawa token perangkat dari no. 14, seperti perangkat yang sama setelah logout (login dari perangkat yang belum dikenal: no. 51) | Diterima | DUPL-01_04.png |
| 5 | Muat ulang halaman setelah login | Tetap login | Home langsung tampil tanpa login ulang | Diterima | DUPL-01_05.png |
| 12 | (sejak 1 Jan 2027) Lanjutan butir 3: login `tes-login-1@example.com` / "Password123" sebelum email diverifikasi | Tidak masuk Home, diarahkan ke halaman kode. Kode lama yang masih berlaku tidak dikirim ulang | Halaman "Verify Your Email" dengan kotak hijau "Email belum diverifikasi. Masukkan kode yang dikirim ke email kamu.", "Code expires in 9:55", "Resend in 0:55". Jumlah email OTP tetap 1 | Diterima | DUPL-01_12.png |
| 14 | Lanjutan butir 13: masukkan kode 6 digit dari email | Email terverifikasi, langsung masuk Home. Sejak 2 Jan 2027: lewat onboarding dulu | Home "Hello, Tes Login!" tampil tanpa login ulang. Kolom `email_terverifikasi_pada` terisi (16.49). Uji 1 Jan malam: hasilnya sama, dan browser menyimpan token perangkat untuk email itu. 2 Jan 2027: onboarding "Tell me about yourself!" tampil; setelah ketiga langkah di-Skip, lalu Next dan Start Now, Home "Tes Login" tampil, email terverifikasi, dan token perangkat tersimpan. Uji larut malam: hasilnya sama, dengan lima langkah yang di-Skip | Diterima | DUPL-01_14.png |
| 15 | API `POST /api/auth/register` akun `tes-otp-1`, lalu baca email OTP dan tabel `kode_otp` | Kode 6 digit dikirim dan berlaku 10 menit. Database tidak menyimpan kode aslinya | HTTP 201 "Akun dibuat. Masukkan kode verifikasi yang dikirim ke email kamu.", `berlakuDetik` 600, `kirimUlangDetik` 60. Subjek email "Kode verifikasi MASEH: " diikuti 6 digit, isinya menyebut "berlaku 10 menit". Kolom `kode_hash` 64 karakter dan tidak memuat kodenya; `kedaluwarsa_pada` 600 detik setelah `dibuat_pada` | Diterima | – (uji API) |
| 18 | Halaman kode akun `tes-otp-1` setelah jeda 60 detik lewat (kolom `dibuat_pada` dimundurkan 61 detik, lalu login lagi): tap "Resend Code" | Kode baru dikirim dan hitung mundur mulai lagi. Kode lama tidak berlaku | Kotak hijau "Kode baru sudah dikirim ke email kamu.", "Code expires in 10:00", "Resend in 1:00". Email OTP kedua terkirim dengan kode yang berbeda. Kode lama lewat API: HTTP 400 "Kode salah. Sisa 4 percobaan." | Diterima | DUPL-01_18.png |
| 24 | API register `tes-pw-1` dengan password "Password#123" | Diterima (simbol # boleh) | HTTP 201 "Akun dibuat. Masukkan kode verifikasi yang dikirim ke email kamu." | Diterima | – (uji API) |
| 31 | Lanjutan butir 30: waktu kunci dilewati (kolom `terkunci_sampai` dan `gagal_pertama_pada` dimundurkan), lalu login dengan password benar | Login berhasil, hitungan gagal dihapus | HTTP 200 dengan token. Baris `login_gagal` untuk email itu: 0 | Diterima | – (uji API) |
| 32 | Login salah 4 kali, lalu login benar, lalu salah 1 kali lagi | Login berhasil me-reset hitungan gagal | 4 kali HTTP 401, lalu HTTP 200, lalu HTTP 401 "Email atau password salah." dengan `sisaPercobaan` 4 (tidak terkunci) | Diterima | – (uji API) |
| 34 | (sejak 1 Jan 2027 malam) Login `tes-reset-1@example.com` / "Password123" di browser yang sudah dikenal (membawa token perangkat akun uji). Request login diperlambat 1,5 detik, dan tombol Log In diketuk 3 kali: dua langsung berturut-turut, satu lagi 150 ms kemudian | Tombol menampilkan loading dan tidak bisa ditekan lagi; hanya 1 request; lalu masuk Home | Selama request berjalan, tombol berisi spinner tanpa teks "Log In" dan `aria-disabled` bernilai true. Hanya 1 request `POST /api/auth/login`, lalu Home "Tes Reset" tampil | Diterima | DUPL-01_34.png |
| 36 | Di Login, isi email `tes-reset-1@example.com`, lalu tap "Forgot password?" | Halaman Forgot Password tampil, email ikut terisi | Halaman "Forgot Password" (URL `/forgot-password`), kolom Email Address berisi `tes-reset-1@example.com` | Diterima | DUPL-01_36.png |
| 38 | Lanjutan butir 37: email `tes-reset-1@example.com`, tap Send Code | Pindah ke halaman Reset Password, kode reset dikirim ke email | Halaman "Reset Password" dengan alamat `tes-reset-1@example.com`, kotak hijau "Kalau email ini terdaftar, kode reset password sudah dikirim ke email tersebut.", "Code expires in 9:59", dan "Resend in 0:59". Satu email baru dengan subjek "Kode reset password MASEH: " diikuti 6 digit; isinya menyebut apa yang harus dilakukan bila tidak meminta reset password | Diterima | DUPL-01_38.png |
| 41 | Lanjutan butir 40: kode yang benar diisi lagi (password baru tetap "PasswordBaru#1"), tap Reset Password | Password diganti dan langsung masuk Home. Password lama tidak berlaku, dan perangkat lain harus memasukkan kode login lagi | Dialog "Password Diubah / Password berhasil diubah.", lalu Home "Tes Reset". Kode ditandai terpakai. Login lewat API: password lama HTTP 401; password baru dengan token perangkat yang baru disimpan browser HTTP 200; password baru dengan token perangkat dari sebelum reset HTTP 403 `PERLU_KODE_LOGIN` | Diterima | DUPL-01_41.png |
| 43 | API `POST /api/auth/password/forgot` akun `tes-reset-2` dua kali berturut-turut | Kode dikirim sekali; permintaan kedua memakai kode yang masih berlaku | Keduanya HTTP 200 "Kalau email ini terdaftar, kode reset password sudah dikirim ke email tersebut.". Yang pertama `berlakuDetik` 600 dan `kirimUlangDetik` 60, yang kedua `berlakuDetik` 599. Email reset hanya 1 | Diterima | – (uji API) |
| 49 | API akun `tes-reset-3`: login dengan password salah 5 kali sampai dikunci, lalu Forgot Password dan reset dengan kode dari email | Reset membuka kunci login; password baru langsung bisa dipakai | Salah ke-5: HTTP 429 "Email atau password salah 5 kali. Login dikunci selama 15 menit.". Reset: HTTP 200 "Password berhasil diubah.". Login dengan password baru: HTTP 200. Baris `login_gagal` untuk email itu: 0 | Diterima | – (uji API) |
| 51 | Akun `tes-perangkat-1` (sudah punya satu perangkat tepercaya lain). Login dengan "Password123" di browser baru yang belum dikenal | Belum masuk Home; halaman kode login tampil dan kode dikirim ke email | Halaman "Verify It's You" dengan teks "You're logging in from a new device. Enter the 6-digit code we sent to" dan alamat email, kotak hijau "Login dari perangkat baru. Masukkan kode yang dikirim ke email kamu.", "Code expires in 9:59", dan "Resend in 0:59". URL `/verify-email?tujuan=login&…`, tanpa tanda tantangan. Satu email baru dengan subjek "Kode login MASEH: " diikuti 6 digit; isinya menyebut perangkat baru dan menyarankan ganti password bila tidak sedang login. Sesi belum tersimpan | Diterima | DUPL-01_51.png |
| 53 | Lanjutan butir 52: masukkan kode login yang benar | Masuk Home; perangkat diingat 30 hari | Home "Hello, Tes Perangkat!". Browser menyimpan token perangkat 64 karakter hex (`maseh.perangkat` di `localStorage`). Tabel `perangkat_tepercaya` berisi 1 baris dengan hash SHA-256 token itu, berlaku 720 jam (30 hari); token aslinya tidak ada di database. Kode login ditandai terpakai, dan akun ini kini punya 2 perangkat tepercaya | Diterima | DUPL-01_53.png |
| 54 | Lanjutan butir 53: Profile → "Log out" → konfirmasi, lalu login lagi dengan "Password123" di browser yang sama | Langsung masuk Home, tanpa kode login dan tanpa email baru | Dialog "Log out from your account?" (disetujui), lalu halaman Login tampil. Token perangkat masih tersimpan di browser. Setelah login: Home "Tes Perangkat", tanpa email baru dan tanpa request kode login | Diterima | DUPL-01_54.png |
| 59 | API register `tes-perangkat-3`, verifikasi email dengan kode dari email, lalu login dengan dan tanpa token perangkat dari verifikasi itu | Verifikasi email memberi token perangkat; login dengan token itu tidak meminta kode login | Register HTTP 201. Verifikasi HTTP 200 dengan token sesi dan token perangkat. Login dengan token: HTTP 200. Tanpa token: HTTP 403 `PERLU_KODE_LOGIN` | Diterima | – (uji API) |
| 60 | API akun `tes-perangkat-2` (2 perangkat tepercaya, dari no. 58): Forgot Password dan reset ke "PasswordBaru#1", lalu login dengan kedua token lama dan dengan token dari jawaban reset | Semua perangkat lama dicabut; perangkat yang mereset tetap dipercaya | Reset HTTP 200 dengan token perangkat baru. Jumlah perangkat tepercaya 2 → 1. Kedua token lama: HTTP 403 `PERLU_KODE_LOGIN`. Token dari reset: HTTP 200 | Diterima | – (uji API) |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 6 | Tap Log In dengan email dan password kosong | Tidak bisa login, muncul pesan | Dialog "Email dan password tidak boleh kosong" | Diterima | DUPL-01_06.png |
| 7 | Sign Up saat server tidak bisa dihubungi (request API diblokir) | Pesan gagal, tetap di Register, isian tidak hilang | Dialog "Gagal terhubung ke server. Pastikan backend aktif." Tetap di Register; Sign Up berikutnya berhasil tanpa mengisi ulang | Diterima | DUPL-01_07.png |
| 8 | Register lagi dengan email yang sudah terdaftar (`tes-login-1@example.com`) | Ditolak dengan pesan | Dialog "Gagal Registrasi / Email sudah terdaftar.". 1 Jan 2027: akun sudah diverifikasi lebih dulu (no. 14), hasilnya sama. Email yang belum terverifikasi boleh didaftarkan ulang (no. 23) | Diterima | DUPL-01_08.png |
| 9 | Login dengan password salah "Salah12345" | Ditolak, tetap di Login | Dialog "Gagal Login / Email atau password salah.", halaman Login tetap tampil | Diterima | DUPL-01_09.png |
| 10 | API `POST /api/auth/register` dengan password "password123" (tanpa huruf besar) | Ditolak | Sampai 25 Des: HTTP 400 "Password minimal 8 karakter, harus mengandung huruf besar, huruf kecil, dan angka." (teramati saat menyiapkan akun tes). 1 Jan 2027, setelah aturan password diubah: HTTP 400 "Password harus mengandung huruf besar." (no. 25) | Diterima | – (uji API) |
| 11 | API `POST /api/auth/login` dengan akun yang belum terdaftar | Ditolak | HTTP 401 "Email atau password salah.". 1 Jan 2027: sama (no. 33) | Diterima | – (uji API) |
| 13 | (sejak 1 Jan 2027) Lanjutan butir 12: masukkan kode 6 digit yang salah | Ditolak, sisa percobaan disebut, isian dikosongkan | Kotak merah "Kode salah. Sisa 4 percobaan.", keenam kotak bergaris merah dan kosong. Email belum terverifikasi | Diterima | DUPL-01_13.png |
| 16 | API `POST /api/auth/otp/resend` tepat setelah register (`tes-otp-1`) | Ditolak, harus menunggu 60 detik | HTTP 429 "Tunggu 57 detik sebelum meminta kode baru.", `tungguDetik` 57. Tidak ada email baru | Diterima | – (uji API) |
| 17 | Kode "12ab56" dan "12345" lewat API; di halaman kode diketik "12ab34" | Ditolak tanpa memakai jatah percobaan. Layar hanya menerima angka. Kirim ulang belum bisa | API: keduanya HTTP 400 "Kode harus 6 digit angka.", `percobaan_gagal` tetap 0. Layar: isian menjadi "1234"; tertulis "Resend in 0:36" (di screenshot 0:35, diambil sedetik kemudian) dan tombol "Resend Code" belum ada | Diterima | DUPL-01_17.png |
| 19 | Lanjutan butir 18: masa berlaku kode dilewati (kolom `kedaluwarsa_pada` dimundurkan), lalu kode yang benar dimasukkan | Ditolak karena kedaluwarsa | Kotak merah "Kode sudah kedaluwarsa. Minta kode baru." dan teks "Code expired. Request a new code below.". Tidak masuk Home. API: HTTP 410 dengan pesan yang sama | Diterima | DUPL-01_19.png |
| 20 | API: minta kode baru, lalu masukkan 5 kode salah, lalu kode yang benar | Setelah 5 kali salah, kode itu tidak bisa dipakai lagi | Salah ke-1 sampai ke-4: HTTP 400 "Kode salah. Sisa 4 percobaan." sampai "Sisa 1 percobaan.". Ke-5: HTTP 429 "Kode salah 5 kali. Minta kode baru.". Kode benar sesudahnya: HTTP 429 yang sama | Diterima | – (uji API) |
| 21 | API: kirim ulang sampai lebih dari 5 kode dalam 1 jam (jeda 60 detik dilewati dengan memundurkan `dibuat_pada`), lalu 1 jam dilewati | Kode ke-6 dalam 1 jam ditolak; setelah 1 jam boleh lagi | Kode ke-4 dan ke-5: HTTP 200. Ke-6: HTTP 429 "Sudah 5 kode dikirim dalam 1 jam terakhir. Coba lagi dalam 55 menit.", dengan 5 kode tercatat dalam 1 jam. Setelah 1 jam: HTTP 200, total 6 email | Diterima | – (uji API) |
| 22 | API: verifikasi dengan kode terbaru, lalu verifikasi lagi, kirim ulang, dan register lagi dengan email yang sama | Kode benar diterima; sesudahnya ketiganya ditolak | Kode benar: HTTP 200 dengan token. Verifikasi lagi dan kirim ulang: HTTP 409 "Email sudah terverifikasi. Silakan login.". Register: HTTP 409 "Email sudah terdaftar." | Diterima | – (uji API) |
| 23 | API: register `tes-otp-2` ("Tes Otp Dua" / "Password123"), lalu langsung register lagi ("Tes Otp Baru" / "Password#456") sebelum verifikasi | Pendaftaran ulang diterima, nama dan password diganti. Kode lama tetap dipakai (masih dalam jeda 60 detik) | Keduanya HTTP 201; yang kedua "Akun dibuat. Masukkan kode verifikasi yang sudah dikirim sebelumnya ke email kamu.". Email tetap 1, nama menjadi "Tes Otp Baru". Login dengan "Password#456": HTTP 403 `EMAIL_BELUM_VERIFIKASI`; dengan "Password123": HTTP 401 | Diterima | – (uji API) |
| 25 | API register dengan password "password123", "PASSWORD!!", "abc", "!!!!", dan "Pass 1234" | Ditolak; pesan hanya menyebut syarat yang belum terpenuhi | HTTP 400 berturut-turut: "Password harus mengandung huruf besar." / "Password harus mengandung huruf kecil dan angka." / "Password harus minimal 8 karakter, serta mengandung huruf besar dan angka." / "Password harus minimal 8 karakter, serta mengandung huruf kecil, huruf besar, dan angka." / "Password tidak boleh mengandung spasi." | Diterima | – (uji API) |
| 26 | API register dengan password 64 karakter (`tes-pw-2`) dan 65 karakter | 64 karakter diterima, 65 ditolak | 64: HTTP 201. 65: HTTP 400 "Password maksimal 64 karakter." | Diterima | – (uji API) |
| 27 | Layar Register: nama "Tes Password", email `tes-pw-3@example.com`, password dan ulangi password "password#123", tap Sign Up; lalu keduanya diganti "Password#123" | Ditolak di layar sebelum dikirim ke server; setelah diperbaiki lanjut ke halaman kode (sejak 2 Jan 2027: ke Login) | Pesan merah di bawah Password: "Password harus mengandung huruf besar.", dan tidak ada request register. Setelah diganti "Password#123": halaman "Verify Your Email" untuk `tes-pw-3@example.com`. 2 Jan 2027: pesan dan jumlah request sama; setelah diperbaiki, pindah ke Login (URL `/login?email=tes-pw-3%40example.com`) dengan email terisi | Diterima | DUPL-01_27.png, DUPL-01_27b.png |
| 28 | API login `tes-lock-1` dengan password salah "Salah12345" 4 kali | Ditolak; peringatan sisa percobaan mulai percobaan ke-3 | HTTP 401: dua kali "Email atau password salah.", lalu "Email atau password salah. Sisa 2 percobaan sebelum login dikunci 15 menit." dan "… Sisa 1 percobaan …" | Diterima | – (uji API) |
| 29 | Lanjutan butir 28: password salah ke-5 | Login dikunci 15 menit | HTTP 429 `LOGIN_DIKUNCI` "Email atau password salah 5 kali. Login dikunci selama 15 menit.", `tungguDetik` 900 | Diterima | – (uji API) |
| 30 | Saat terkunci: login dengan password benar lewat API dan lewat layar Login | Tetap ditolak | API: HTTP 429 "Terlalu banyak percobaan login yang gagal. Coba lagi dalam 15 menit.". Layar: dialog "Login Dikunci / Terlalu banyak percobaan login yang gagal. Coba lagi dalam 15 menit.", tetap di Login | Diterima | DUPL-01_30.png |
| 33 | API login 6 kali dengan email yang tidak terdaftar (`tes-lock-x@example.com`) | Diperlakukan sama seperti email terdaftar, supaya tidak ketahuan email mana yang terdaftar | Pesan ke-1 sampai ke-4 sama persis dengan no. 28, ke-5 sama dengan no. 29, dan ke-6 sama dengan no. 30 | Diterima | – (uji API) |
| 35 | (sejak 1 Jan 2027 malam) Seperti no. 34, tetapi password salah "Salah12345" | Hanya 1 request dan 1 dialog; sesudahnya tombol bisa ditekan lagi | 1 request login, 1 dialog "Gagal Login / Email atau password salah.". Tombol "Log In" tampil lagi dan tidak nonaktif | Diterima | – |
| 37 | Lanjutan butir 36: email diganti "bukan-email", tap Send Code | Ditolak di layar, tidak dikirim ke server | Kolom bergaris merah dengan pesan "Format email tidak valid. Contoh: nama@email.com" di bawahnya. Tidak ada request `POST /api/auth/password/forgot` | Diterima | DUPL-01_37.png |
| 39 | Lanjutan butir 38: kode yang benar diisi, New Password "password1", Confirm New Password "password2", tap Reset Password | Ditolak di layar, tidak dikirim ke server | Pesan merah "Password harus mengandung huruf besar." di bawah New Password dan "Password dan konfirmasi password tidak cocok." di bawah Confirm New Password. Tidak ada request reset | Diterima | DUPL-01_39.png |
| 40 | Lanjutan butir 39: kedua kolom password diganti "PasswordBaru#1", kode diganti kode 6 digit yang salah, tap Reset Password | Ditolak, sisa percobaan disebut, kotak kode dikosongkan, password belum berubah | Kotak merah "Kode salah. Sisa 4 percobaan.", keenam kotak kode kosong dan bergaris merah. Hash password di database tidak berubah | Diterima | DUPL-01_40.png |
| 42 | API Forgot Password, kirim ulang, dan reset (kode "123456") untuk email yang tidak terdaftar, `tes-reset-x@example.com` | Jawaban sama dengan email terdaftar; tidak ada email dikirim dan tidak ada akun dibuat | Minta kode: HTTP 200 dengan pesan yang sama seperti no. 43, `berlakuDetik` 600, `kirimUlangDetik` 60. Kirim ulang: HTTP 200 "Kalau email ini terdaftar, kode baru sudah dikirim ke email tersebut.". Reset: HTTP 400 "Kode tidak berlaku lagi. Minta kode baru.". Email: 0, akun: tidak ada | Diterima | – (uji API) |
| 44 | API `POST /api/auth/password/resend` akun `tes-reset-2` langsung setelah no. 43, lalu setelah jeda 60 detik dilewati (`dibuat_pada` dimundurkan 61 detik), lalu reset dengan kode lama | Ditolak sebelum 60 detik; sesudahnya kode baru dikirim dan kode lama tidak berlaku | Langsung: HTTP 429 "Tunggu 58 detik sebelum meminta kode baru.". Sesudahnya: HTTP 200 "Kalau email ini terdaftar, kode baru sudah dikirim ke email tersebut.", dengan email reset kedua berisi kode yang berbeda. Kode lama: HTTP 400 "Kode salah. Sisa 4 percobaan." | Diterima | – (uji API) |
| 45 | API reset dengan kode baru dari no. 44 tetapi password "abc" | Ditolak karena password; jatah percobaan kode tidak berkurang | HTTP 400 "Password harus minimal 8 karakter, serta mengandung huruf besar dan angka.", `field` "password". `percobaan_gagal` tetap 1 (dari kode lama di no. 44) | Diterima | – (uji API) |
| 46 | Kode dari no. 44 dibuat kedaluwarsa (`kedaluwarsa_pada` dimundurkan), lalu reset dengan kode itu | Ditolak karena kedaluwarsa; password lama tetap berlaku | HTTP 410 "Kode sudah kedaluwarsa. Minta kode baru.". Login dengan password lama tetap HTTP 200 | Diterima | – (uji API) |
| 47 | API: minta kode reset baru, lalu reset dengan 5 kode salah, lalu dengan kode yang benar | Setelah 5 kali salah, kode itu tidak bisa dipakai lagi | Salah ke-1 sampai ke-4: HTTP 400 "Kode salah. Sisa 4 percobaan." sampai "Sisa 1 percobaan.". Ke-5: HTTP 429 "Kode salah 5 kali. Minta kode baru.". Kode benar sesudahnya: HTTP 429 yang sama. Password lama tetap berlaku | Diterima | – (uji API) |
| 48 | API: minta kode reset baru, reset dengan kode itu, lalu reset lagi dengan kode yang sama (password "PasswordLain#2") | Reset pertama berhasil; kode yang sudah dipakai ditolak | Pertama: HTTP 200 "Password berhasil diubah." dengan token sesi. Kedua: HTTP 400 "Kode tidak berlaku lagi. Minta kode baru.". Login dengan password lama HTTP 401, dengan "PasswordBaru#1" HTTP 200 | Diterima | – (uji API) |
| 50 | API akun `tes-reset-4` yang didaftarkan tanpa verifikasi email, lalu Forgot Password. Reset dengan kode verifikasi email, lalu dengan kode reset | Kode verifikasi tidak berlaku untuk reset; kode reset yang benar mengganti password dan memverifikasi email | Email pertama bersubjek "Kode verifikasi MASEH: …", email kedua "Kode reset password MASEH: …". Dengan kode verifikasi: HTTP 400 "Kode salah. Sisa 4 percobaan.". Dengan kode reset: HTTP 200 "Password berhasil diubah.", `email_terverifikasi_pada` terisi, dan login dengan password baru HTTP 200 | Diterima | – (uji API) |
| 52 | Lanjutan butir 51: masukkan kode 6 digit yang salah | Ditolak, sisa percobaan disebut, tetap di halaman kode | Kotak merah "Kode salah. Sisa 4 percobaan.", keenam kotak kode kosong dan bergaris merah. URL tetap `/verify-email`, sesi belum tersimpan | Diterima | DUPL-01_52.png |
| 55 | Browser baru lagi: login `tes-perangkat-1` sampai halaman "Verify It's You", lalu halaman dimuat ulang | Kembali ke Login karena tanda tantangan hanya ada di memori; email tetap terisi; belum masuk | Setelah dimuat ulang: halaman "Welcome back" (URL `/login?email=…`) dengan kolom email berisi `tes-perangkat-1@example.com`, sesi belum tersimpan. Login ini mengirim 1 email kode login baru, karena kode dari no. 51 sudah terpakai | Diterima | DUPL-01_55.png |
| 56 | API login `tes-perangkat-1` dengan password benar dan token perangkat: tanpa token, token acak 64 hex, token milik akun lain (`tes-perangkat-2`), hash token dari database, format salah ("abc"), dan token no. 53 yang dibuat kedaluwarsa; lalu token perangkat yang masih aktif | Enam yang pertama tetap diminta kode login, dengan kode aktif dari no. 55 dipakai lagi; token aktif langsung masuk | Enam yang pertama: HTTP 403 `PERLU_KODE_LOGIN` "Login dari perangkat baru. Masukkan kode yang dikirim ke email kamu.", `berlakuDetik` 581–582 (kode dari no. 55), tanpa token sesi. Tidak ada email baru. Token aktif: HTTP 200 dengan token sesi | Diterima | – (uji API) |
| 57 | API: login dengan password salah tanpa token perangkat. Kirim ulang kode login tanpa tanda tantangan, dengan tantangan yang 3 karakter terakhirnya diubah, dan dengan token sesi. Cek kode login (kodenya benar) dengan token sesi dan dengan tantangan yang diubah. `GET /api/profile` dengan tantangan sebagai token Bearer. Terakhir, tantangan asli + kode benar | Password salah tidak mengirim kode. Semua tanda yang salah ditolak tanpa memakai kode; tantangan tidak bisa dipakai sebagai token sesi | Password salah: HTTP 401 "Email atau password salah.", tanpa email baru. Kelima request dengan tanda yang salah: HTTP 401 `TANTANGAN_TIDAK_BERLAKU` "Sesi login sudah habis. Silakan login ulang.". `GET /api/profile`: HTTP 401. Kode login belum terpakai dan `percobaan_gagal` 0. Tantangan asli + kode: HTTP 200 dengan token sesi dan token perangkat | Diterima | – (uji API) |
| 58 | API akun `tes-perangkat-2`: login dari perangkat baru, kirim ulang kode login langsung, lalu setelah jeda 60 detik dilewati. Cek kode lama, kode baru, lalu kode baru sekali lagi. Terakhir login dengan token perangkat yang didapat | Kirim ulang ditolak sebelum 60 detik, sesudahnya kode baru dikirim. Kode lama salah, kode baru masuk, kode yang sudah terpakai ditolak | Login: HTTP 403 `PERLU_KODE_LOGIN`, `berlakuDetik` 600, `kirimUlangDetik` 60, email "Kode login MASEH: …". Kirim ulang langsung: HTTP 429 "Tunggu 60 detik sebelum meminta kode baru.". Sesudahnya: HTTP 200 "Kode baru sudah dikirim ke email kamu.", dengan email kedua berisi kode yang berbeda. Kode lama: HTTP 400 "Kode salah. Sisa 4 percobaan.". Kode baru: HTTP 200 dengan token sesi dan token perangkat. Kode baru sekali lagi: HTTP 400 "Kode tidak berlaku lagi. Minta kode baru.". Login dengan token perangkat itu: HTTP 200 | Diterima | – (uji API) |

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

Alur yang diuji: membuka Meals, menekan Log Meals, lalu mencatat makanan lewat form "Add new meals" atau daftar "My meals". Datanya tersimpan ke tabel `log_kalender` dan `menu_makanan`. Waktu uji: UI 20 Des 23:36 dan 21 Des 00:02 (390×844); API 20 Des 23:30 dengan dua akun sementara. Uji ulang UI 21 Des 06:49 (akun `tes-dupl-1`): hasil sama, kecuali teks pesan di no. 14 (lihat 4.1). Uji ulang 25 Des 10:22–10:25 (kode `cffa5df`, akun `tes-dupl-1`): hasilnya sama. Sejak 23 Des, menyimpan makanan memunculkan kartu sukses, jadi no. 2 juga memeriksa kartu itu dan ditambah no. 15 (lihat 4.2).

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Buka Meals dengan akun baru | Daftar kosong dengan pesan | "No meals logged for this day yet." | Diterima | DUPL-03_01.png |
| 2 | Log Meals → Lunch → Add new meals: "Tes Bubur", 200 kkal, porsi 2, protein 10.5, carbs 30, fats 5 → Add to Lunch, lalu tap OK di kartu sukses | Tersimpan sebagai 400 Kcal (200 × 2). Sejak 23 Des: muncul kartu sukses, dan OK hanya menutup kartu | Item "Tes Bubur 400 Kcal" tampil. Di database: lunch, porsi 2.00, menu 200 kkal, kategori "Manual", tersimpan di My meals. Uji ulang 25 Des: kartu "Your food is added to daily meals" dengan tombol Cancel dan OK muncul; setelah OK kartu tertutup dan Tes Bubur tetap ada | Diterima | DUPL-03_02.png, DUPL-03_02b.png |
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
| 15 | (sejak 23 Des) Log Meals → Snack → Add new meals: "Tes Batal" 123 kkal → Add to Snack, lalu tap Cancel di kartu sukses | Makanan batal ditambahkan: hilang dari daftar dan dari database | Sebelum Cancel ada 1 item "Tes Batal"; setelah Cancel 0 item, dan tidak ada baris "Tes Batal" di `log_kalender` | Diterima | DUPL-03_15.png |

### DUPL-04 Mengedit & Menghapus Catatan Makanan

Alur yang diuji: tap item untuk membuka form Edit Meal, atau geser item ke kiri untuk memunculkan tombol Edit dan Delete. Waktu uji:
- **UI setelah merge:** 20 Des 23:36 dan 21 Des 00:02.
- **API:** 20 Des 23:30.
- **Uji ulang UI:** 21 Des 06:50–06:53, akun `tes-dupl-1` (no. 19: `tes-dupl-2`, layar 360×740). Butir no. 4–8 dan 16–20 dulu diuji sebelum merge (20 Des 21:58–22:14, data contoh di memori). Sekarang semuanya diuji pada kode `main` dengan data dari database, sehingga data dan sebagian pesannya berubah (lihat 4.1).
- **Uji ulang 25 Des:** 10:22–10:25 (kode `cffa5df`, akun yang sama). Hasilnya sama, termasuk angka KCAL LEFT (1.150 → 1.110 di no. 5 dan 1.310 di no. 18).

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

### DUPL-05 Menambahkan Rekomendasi AI ke Daily Meals & Meminta Resep

Alur yang diuji: meminta rekomendasi di Chat, lalu tap "Add to Daily Meals" pada kartu menu. Sejak 23 Des (commit `78597ed`, PR #7), pengguna **tetap di Chat** dan muncul kartu sukses; menu tetap otomatis tersimpan sebagai makanan hari ini dan tampil di Meals. Pada hari yang sama ditambahkan tombol "Recipe": kolom pesan terisi permintaan resep lalu terkirim otomatis, dan AI membalas dengan bahan serta langkah memasak. Semua butir memakai AI sungguhan. Waktu uji:
- **Alur lama (pindah ke Meals):** 20 Des 23:36, 21 Des 00:02, dan uji ulang 21 Des 06:57 (lihat 4.1 dan 4.2).
- **Alur baru:** 23 Des, tiga kali selama pengembangan (akun `tes-dupl-4` dan `tes-dupl-5`). Kegagalan yang muncul saat itu dicatat sebagai bug no. 10 dan 11.
- **Uji ulang 25 Des:** dua kali pada kode `cffa5df`, yaitu percobaan 1 pukul 10:28–10:33 dan percobaan 2 pukul 10:34–10:36. Jawaban AI berbeda di tiap percobaan, jadi hasil butir yang bergantung pada AI ditulis untuk keduanya. Screenshot utama berasal dari percobaan 1, ditambah DUPL-05_10b dan DUPL-05_11b dari percobaan 2.
- **Uji 1 Jan 2027:** sekali, 14.59–15.02 (kode `98a957a`), bersama cek DUPL-07 no. 19. Semua butir lolos, termasuk no. 10 dan 11. Pengamatan dan screenshot di tabel tetap dari 25 Des.
- **Uji 1 Jan 2027 petang:** dua kali pada kode `7ee1443` (berisi perubahan chat AI `580a3b9`), yaitu percobaan 1 pukul 17.51–17.53 dan percobaan 2 pukul 17.53–17.55. Semua butir lolos di kedua percobaan. Pengamatan baru hanya ditulis untuk no. 10 dan 11, yang sebelumnya Ditolak di salah satu percobaan. Pengamatan butir lain dan screenshot tetap dari 25 Des.

Nomor 1–6 adalah butir lama. Nomor 7–11 ditambahkan untuk alur baru, sehingga nomornya tidak berurutan di dalam tabel.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Buka Meals hari kemarin, lalu ke Chat: "Rekomendasikan satu menu makan malam tinggi protein, saya tidak punya alergi", tekan tombol kirim | Kartu menu dengan tombol "Add to Daily Meals" dan "Recipe" | Kartu muncul. 21 Des 06:57: "Ayam Panggang Madu dengan Tempe dan Sayuran" 420 kkal. 25 Des percobaan 1: "Ikan salmon panggang dengan quinoa dan brokoli" 450 kkal, protein 30 g; percobaan 2: "Dada Ayam Panggang Tempe & Brokoli" 450 kkal, protein 38 g | Diterima | DUPL-05_01.png |
| 2 | Tap "Add to Daily Meals", lalu OK di kartu sukses | Sejak 23 Des: tetap di Chat, muncul kartu sukses, dan menu tersimpan untuk **hari ini** dengan kategori AI. OK menutup kartu dan tombol berubah menjadi "Added to Daily Meals" | URL tetap `/chat` dan kartu "Your food is added to daily meals" muncul. Database 25 Des percobaan 1: tanggal 2026-12-25, dinner, porsi 1, 450 kkal, 30 / 35 / 18 g, kategori "Rekomendasi AI". Setelah OK kartu tertutup dan tombol menjadi "Added to Daily Meals". (Sampai 21 Des aplikasi pindah ke halaman Meals, lihat 4.2) | Diterima | DUPL-05_02.png, DUPL-05_02b.png |
| 3 | Tap "Added to Daily Meals" | Tidak tersimpan dobel. Sejak 23 Des juga tidak pindah halaman | Total 1 request POST, URL tetap `/chat`, kartu sukses tidak muncul lagi | Diterima | DUPL-05_03.png |
| 4 | Hapus menu AI di Meals, lalu kembali ke Chat | Tombol kembali menjadi "Add to Daily Meals" | Tombol "Add to Daily Meals" muncul lagi; database kosong | Diterima | DUPL-05_04.png |
| 5 | Buka form edit menu dari AI | Nama dan makro terisi dari AI | 25 Des percobaan 1: "Ikan salmon panggang dengan quinoa dan brokoli", Calories 450, Portion 1, 30 / 35 / 18 g, sama dengan kartu AI | Diterima | DUPL-05_05.png |
| 7 | (sejak 23 Des) Setelah no. 3, kembali ke Meals lewat tombol kembali di Chat. Sebelum pindah ke Chat, Meals sedang menampilkan hari kemarin | Meals menampilkan **hari ini** dengan menu AI | URL `/meals`, tanggal "25 December 2026" (hari ini), menu AI tampil satu kali di DINNER | Diterima | DUPL-05_07.png |
| 9 | (sejak 23 Des) Tap "Recipe" pada kartu menu | Kolom pesan langsung terisi permintaan resep untuk menu itu | Kolom berisi `Berikan resep untuk membuat "Ikan salmon panggang dengan quinoa dan brokoli" (1 porsi): bahan-bahan beserta takarannya dan langkah-langkah memasaknya.` | Diterima | DUPL-05_09.png |
| 10 | Lanjutan no. 9: tunggu tanpa menekan apa pun | Pesan terkirim otomatis (kolom kosong lagi), lalu AI membalas resep berisi **Bahan:** dan **Cara membuat:** dengan langkah bernomor, tanpa kartu menu baru | Di kedua percobaan pesan terkirim otomatis: 1 request `POST /api/chat`, kolom kosong lagi. Percobaan 1: balasan "Terjadi kesalahan pada sistem, coba lagi nanti.", dan log server berisi "Jawaban AI terpotong karena melebihi max_tokens" (bug no. 13). Percobaan 2: balasan berisi Bahan (dada ayam 150 gram, tempe 50 gram, brokoli 100 gram, dan lainnya) serta 5 langkah Cara membuat, tanpa kartu baru. 23 Des: gagal sekali karena bug no. 10, lalu lolos dua kali. 1 Jan 2027 petang, kedua percobaan: 1 request `POST /api/chat`, kolom kosong lagi, dan balasan berisi Bahan (percobaan 1: 120 g dada ayam fillet, 100 g nasi merah, 100 g brokoli, dan lainnya; percobaan 2: 150 g dada ayam fillet tanpa kulit, 1 buah lemon, dan lainnya) serta langkah bernomor Cara membuat, tanpa kartu baru | 25 Des: **Ditolak** pada percobaan 1, Diterima pada percobaan 2. 1 Jan 2027: Diterima (siang sekali, petang dua kali) | DUPL-05_10.png, DUPL-05_10b.png |
| 11 | (sejak 23 Des) Setelah balasan resep, kirim "Buatkan dinner" | Kartu menu baru muncul: kalimat santai tetap dianggap permintaan menu, bukan permintaan resep | Percobaan 1: kartu "Ayam dada panggang dengan kentang rebus dan kacang hijau" 420 kkal muncul (ada 2 tombol "Add to Daily Meals"), tetapi kartunya berada di bawah layar karena daftar chat tidak bergulir sampai akhir (bug no. 12). Percobaan 2: hanya teks, tanpa kartu. AI menulis "recipe: Ikan Salmon Panggang Kentang & Asparagus" dan "proteinTarget: 30 gram" di dalam teks (bug no. 11). 23 Des: juga gagal sekali, hanya teks tanpa kartu. 1 Jan 2027 petang: kartu muncul di kedua percobaan (ada 2 tombol "Add to Daily Meals"), yaitu "Dada Ayam Panggang, Nasi Merah, dan Sayur Tumis" 575 kkal dan "Salmon panggang madu dengan kentang tumbuk dan asparagus" 600 kkal | 25 Des: Diterima pada percobaan 1, **Ditolak** pada percobaan 2. 1 Jan 2027: Diterima (siang sekali, petang dua kali) | DUPL-05_11.png, DUPL-05_11b.png |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 6 | Tap "Add to Daily Meals" saat server tidak bisa dihubungi | Pesan muncul, tetap di Chat | Dialog "Gagal menyimpan / Gagal terhubung ke server. Pastikan backend aktif.", tetap di `/chat`, kartu sukses tidak muncul | Diterima | DUPL-05_06.png |
| 8 | (sejak 23 Des) Tap "Add to Daily Meals", lalu Cancel di kartu sukses | Menu batal ditambahkan, tombol kembali "Add to Daily Meals", tetap di Chat | Sebelum Cancel database berisi menu AI. Setelah Cancel: 1 request DELETE, database kosong, tombol kembali "Add to Daily Meals", URL tetap `/chat` | Diterima | DUPL-05_08.png |

Catatan:
- Pada percobaan 20 Des, butir 2 tercatat gagal. Penyebabnya skrip tes: menu dari AI kebetulan juga 450 Kcal, sehingga skrip menemukan dua item "450". Tangkapan layar menunjukkan kedua item tampil benar, dan pengulangan 21 Des lolos.
- Kartu menu no. 1 menampilkan target protein "30g" untuk akun yang memakai target bawaan (21 Des: "32g / 30g"; 25 Des, kedua percobaan: 30 g). Angka ini tidak sesuai aturan aplikasi dan dicatat sebagai temuan di DUPL-07 no. 19. Setelah bug no. 8 diperbaiki, uji 1 Jan 2027 menampilkan "26g / 23g".
- Pengguna melaporkan sudah mencoba kartu menu dan tombol Recipe di HP setelah kuota AI reset (sebelum 25 Des), dan keduanya berjalan. Percobaan itu dilakukan pengguna sendiri, bukan oleh skrip uji, jadi tidak dicatat sebagai butir uji.
### DUPL-06 Riwayat per Tanggal & Calendar

Alur yang diuji: berpindah tanggal di halaman Meals, lalu membuka popup Menu Details di Calendar. Waktu uji: 20 Des 23:36 dan 21 Des 00:02. No. 2 dulu diuji sebelum merge (20 Des 22:40). Uji ulang semua butir: 21 Des 06:52 (akun `tes-dupl-1`), hasilnya sama. Uji ulang 25 Des sekitar 10:24 (kode `cffa5df`): hasilnya sama, dengan tanggal Calendar di no. 3 menjadi 25 Dec 2026.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Di Meals, tap "Previous day" | Hari kemarin kosong | "No meals logged for this day yet." | Diterima | DUPL-06_01.png |
| 2 | Catat "Bakso" (350 kkal) di hari kemarin, lalu tap "Next day" | Bakso hanya muncul di hari kemarin | Bakso ada di hari kemarin (database: 2026-12-20), tidak ada di hari ini | Diterima | DUPL-06_02.png, DUPL-06_02b.png |
| 3 | Buka Calendar, tap tanggal makanan dicatat (20 Dec 2026; uji ulang: 21 dan 25 Dec 2026) | Popup Menu Details berisi makanan tanggal itu dari database | Popup menampilkan "Tes Bubur" (uji ulang 21 dan 25 Des: "Tes Bubur" 450 kkal dan "Banana Split" 240 kkal, total 690 kkal); tombol Done menutup popup | Diterima | DUPL-06_03.png |

**Kasus Data Salah / Edge Case**

Tidak ada kasus data salah yang diuji untuk use case ini (lihat bagian 7).

### DUPL-07 Mengatur Target Kalori & Nutrisi

Alur yang diuji: membuka form "Edit Calories & Nutrients" dari ring kalori di Home atau ikon pensil di Meals, mengubah nilainya, lalu menyimpan. Target yang baru dipakai di Home, Meals, Calendar, Personal Details, dan Chat AI. Waktu uji:
- **UI:** 20 Des 23:59 dan 21 Des 00:12, layar 390×844 dan 360×640 (hasilnya sama di kedua ukuran).
- **API:** 20 Des 23:53.
- **Uji ulang UI:** 21 Des 06:55 (akun `tes-dupl-3`; no. 12 dengan akun `tes-dupl-5` pada 06:57), layar 390×844. Hasilnya sama. Pada uji ulang ini juga ditemukan butir baru no. 19.
- **Uji ulang 25 Des:** 10:25–10:28 (kode `cffa5df`, akun `tes-dupl-3`): no. 1–5 dan 13–15 hasilnya sama. No. 12 (akun `tes-dupl-5`): percobaan 1 (10:33) tidak bisa dijalankan karena jawaban AI terpotong (bug no. 13), percobaan 2 (10:36) lolos. No. 19 tetap Ditolak.
- **Uji 1 Jan 2027** (kode `98a957a`): no. 1–5 dan 13–15 pukul 14.56–14.59, hasilnya sama. No. 12 dan 19 pukul 14.59–15.02: keduanya lolos. No. 20–28 (butir baru, akun `tes-auto-1`) pukul 14.54.
- **Uji 1 Jan 2027 petang** (kode `7ee1443`, berisi perubahan chat AI `580a3b9`): no. 12 dan 19 dijalankan dua kali bersama DUPL-05, pukul 17.51–17.55. Keduanya lolos di kedua percobaan: no. 19 proteinTarget 23 g, no. 12 proteinTarget 45 g.
- **Uji 2 Jan 2027 malam** (kode `c721c36`, setelah `weight-update` digabung): no. 1–5 dan 13–15 pukul 18.25–18.27, hasilnya sama. No. 20–28 pukul 18.27: 9 dari 9 lolos. No. 23 kini memakai pop up Update Weight yang baru, dengan skrip uji yang sama, dan hasilnya sama. No. 12 dan 19 tidak diulang, karena memanggil AI sungguhan.

**Target kalori otomatis (sejak 1 Jan 2027).** Target harian sekarang diambil dengan urutan berikut:
1. Target yang diisi pengguna sendiri, lewat Edit Calories & Nutrients atau Calories Goal. Target ini tidak ditimpa oleh hitungan otomatis, juga saat berat berubah.
2. Jika tidak ada, target dihitung otomatis dengan `Profil.hitungKebutuhanNutrisi()` dari berat, tinggi, usia, dan jenis kelamin. Faktor aktivitasnya mengikuti Activity Level: Low 1,2 (sama dengan Algoritma 3.4.1 DPPL), Medium 1,55, High 1,725; jika kosong 1,2. Target ini tidak disimpan ke database, tetapi dihitung setiap kali dibaca, sehingga langsung ikut berubah saat berat berubah.
3. Jika salah satu dari keempat data profil itu belum diisi, dipakai target bawaan 2000 kkal.

API mengembalikan asalnya di `goal.source`: "manual", "auto", atau "default". Chat AI memakai target yang sama (perbaikan bug no. 8). Nomor 20–28 ditambahkan untuk fitur ini, sehingga nomornya tidak berurutan di dalam tabel. Nilai harapan no. 20–28 dihitung oleh skrip uji sendiri dengan rumus yang sama, terpisah dari kode server.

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
| 12 | Akun dengan target protein 150 g (lewat `PUT /api/meals/goal` 2400 / 150 / 270 / 80) meminta menu makan malam di Chat AI | Target protein menu mengikuti target pengguna | proteinTarget 45 g (30% dari 150 g, porsi makan malam). Uji ulang 21 Des: kartu "Ikan salmon panggang dengan kentang rebus dan brokoli" menampilkan "48g / 45g". Uji ulang 25 Des percobaan 2: kartu "Dada ayam panggang, kentang rebus, dan brokoli" 720 kkal menampilkan "48g / 45g". 1 Jan 2027: kartu "Daging Sapi Panggang dengan Kentang dan Brokoli" 720 kkal menampilkan "48g / 45g" | Diterima | DUPL-07_12.png |
| 20 | (sejak 1 Jan 2027) API: akun baru `tes-auto-1` yang profilnya belum diisi mengambil target harian (`GET /api/meals/day`) dan profil | Target bawaan 2000; belum ada target otomatis | goal 2000 / 75 / 300 / 56, source "default"; caloriesGoalAuto null | Diterima | – (uji API) |
| 21 | API `PUT /api/profile`: Male, 70 kg, 175 cm, 25 tahun, Medium, Calories Goal kosong | Target dihitung dengan rumus pria × 1,55 dan tidak disimpan ke `kebutuhan_nutrisi` | HTTP 200. goal 2672 / 100 / 401 / 74, source "auto", sama dengan hitungan skrip uji (BMR 1.724,05 × 1,55 = 2.672). caloriesGoal null, caloriesGoalAuto 2672. 0 baris di `kebutuhan_nutrisi` | Diterima | – (uji API) |
| 22 | API: data yang sama dengan Activity Level Low, lalu High, lalu kosong | Faktor 1,2 / 1,725 / 1,2 | Low 2069 / 78 / 310 / 57; High 2974 / 112 / 446 / 83; kosong sama dengan Low. Ketiganya source "auto" | Diterima | – (uji API) |
| 23 | Home: kartu berat "Tap to update" → ruler digeser ke 80.0 kg → Update. Di web, ruler digeser skrip dengan mengatur posisi gulirnya | Ring kalori langsung memakai target baru, tanpa muat ulang | Sebelum: "/2672 Kcal". Sesudah: kartu "80.0 kg" dan ring "/2880 Kcal"; goal 2880 / 108 / 432 / 80, source "auto" | Diterima | DUPL-07_23.png |
| 24 | Profile → Personal Details, lalu Edit | Calories Goal tampil sebagai target otomatis; di form, kolomnya kosong dan diberi keterangan | Mode baca: "Calories Goal 2880 kcal (auto)". Mode edit: kolom Calories Goal kosong dengan keterangan "Leave empty to calculate it from your weight, height, age & gender" | Diterima | DUPL-07_24.png, DUPL-07_24b.png |
| 25 | API `PUT /api/meals/goal` 2400 / 150 / 270 / 80, lalu `PUT /api/weight` 85 kg untuk hari ini | Target yang diisi sendiri tidak ditimpa saat berat berubah | Keduanya HTTP 200; goal tetap 2400 / 150 / 270 / 80, source "manual" | Diterima | – (uji API) |
| 26 | API `PUT /api/profile` dengan Calories Goal kosong (berat 85 kg) | Kembali ke target otomatis | goal 2984 / 112 / 448 / 83, source "auto"; 0 baris di `kebutuhan_nutrisi` | Diterima | – (uji API) |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 13 | Ubah protein lalu tutup form tanpa Save (tap di luar form) | Target tidak berubah | Saat dibuka lagi tetap 2100 / 79 / 315 / 58 | Diterima | DUPL-07_13.png |
| 14 | Tap Save saat server tidak bisa dihubungi | Pesan muncul, form dan isian tetap | Dialog berisi "Gagal", isian 2100 tetap | Diterima | DUPL-07_14.png |
| 15 | Server mati sejak halaman dibuka, lalu ketuk ring kalori. Setelah server hidup, ketuk lagi | Pesan muncul dan form tidak terbuka; setelah server hidup form terbuka dengan data benar | Dialog "Target kalori / Gagal terhubung ke server…", form tidak terbuka; setelah server hidup form berisi 2138 | Diterima | DUPL-07_15.png, DUPL-07_15b.png |
| 16 | API `PUT /api/meals/goal` tanpa token | Ditolak | HTTP 401 | Diterima | – (uji API) |
| 17 | API PUT dengan kalori 499, kalori 10001, kalori "", protein -1, fats "abc", tanpa carbs, atau tanpa body | Ditolak, target lama tidak berubah | Ketujuhnya HTTP 400, target tetap 2400 | Diterima | – (uji API) |
| 18 | API: target akun A diubah, lalu target akun B dicek | Akun B tidak terpengaruh | Akun B tetap target bawaan | Diterima | – (uji API) |
| 19 | (temuan uji ulang 21 Des 06:57) Akun baru yang belum pernah menyimpan target meminta menu makan malam di Chat AI. Meals akun ini memakai target bawaan 2000 kkal / protein 75 g (`isDefault: true`) | Target protein di kartu dihitung dari target pengguna, seperti no. 12: 30% × 75 g = 23 g. Komentar di `Sistem_AI.ts`: "Target protein di kartu resep dihitung dari kebutuhan nutrisi pengguna, bukan tebakan model" | 21 Des: kartu menampilkan "32g / **30g**". Server hanya mengganti `proteinTarget` jika pengguna punya baris di tabel `kebutuhan_nutrisi`. Akun ini tidak punya (dicek di database), jadi angka 30 g adalah perkiraan model AI dan tidak sama dengan target yang tampil di Home/Meals. Uji ulang 25 Des (kedua percobaan, akun `tes-dupl-4`): target tetap 30 g ("30g / 30g" pada percobaan 1). 1 Jan 2027, setelah bug no. 8 diperbaiki (akun `tes-dupl-4`): kartu "Dada Ayam Panggang dengan Kentang Rebus dan Brokoli" menampilkan "26g / 23g", proteinTarget 23 | **Ditolak** 21 dan 25 Des; **Diterima** 1 Jan 2027 | DUPL-07_19.png |
| 27 | (sejak 1 Jan 2027) API: Gender dikosongkan (data lain tetap), lalu profil diganti Female, 60 kg, 160 cm, 30 tahun, Low | Gender kosong memakai target bawaan 2000, bukan rumus wanita. Female memakai rumus wanita | Gender kosong: 2000 / 75 / 300 / 56, source "default" (dengan rumus wanita hasilnya akan 2585). Female: 1642 / 62 / 246 / 46, source "auto" | Diterima | – (uji API) |
| 28 | API: profil ekstrem Female, 20 kg, 50 cm, 120 tahun, Low | Dibatasi ke 500 kkal, batas bawah Calories Goal | Rumus memberi 321 kkal; goal 500 / 19 / 75 / 14, source "auto" | Diterima | – (uji API) |

### DUPL-08 Mengatur Target Hidrasi & Mencatat Minum

Alur yang diuji: membuka form "Edit Hydration Target" dari ikon pensil di Health, mengubah target, menyimpan, lalu mencatat minum. Waktu uji:
- **UI:** 20 Des 23:59 dan 21 Des 00:12, layar 390×844 dan 360×640.
- **Pengecekan tampilan angka panjang:** 21 Des 00:20.
- **API:** 20 Des 23:53.
- **Uji ulang UI:** 21 Des 06:55–06:56 (akun `tes-dupl-3`). Hasilnya sama, termasuk no. 22 yang tetap Ditolak.
- **Uji ulang 25 Des:** 10:26–10:28 (kode `cffa5df`, akun `tes-dupl-3`). Hasilnya sama, termasuk no. 22 yang tetap Ditolak.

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

Alur yang diuji: Home → Log Ingredients → Add new ingredients, lalu menghapus bahan dengan menggeser baris. Waktu uji: 20 Des 23:40 (390×844). No. 3 dulu diuji sebelum merge (20 Des 22:07). Uji ulang semua butir: 21 Des 06:53 (akun `tes-dupl-2`), hasilnya sama. Pesan error no. 4 yang dulu tidak tercatat sekarang sudah dicatat. Uji ulang 25 Des 10:33 (kode `cffa5df`, akun `tes-dupl-2`): hasilnya sama.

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

Ini pengecekan singkat bahwa halaman-halaman ini bisa dibuka setelah semua branch digabung. Waktu uji: 20 Des 23:36, 21 Des 00:02, dan 21 Des 00:35. Uji ulang: 21 Des 06:48 (akun `tes-login-1`), hasilnya sama. Halaman Notification ditambahkan dan diuji 23 Des, sebelum di-commit (commit `2cf61c7` pukul 10:51, akun `tes-nav-1`). Uji ulang 25 Des 10:19–10:20 (kode `cffa5df`, akun `tes-nav-1`): no. 2–5 hasilnya sama, sedangkan no. 1 berubah karena ikon lonceng sekarang membuka halaman Notification (lihat 4.2). Uji 2 Jan 2027 malam 18.22 (kode `c721c36`): no. 1–5 hasilnya sama. Saat screenshot uji itu dibandingkan, ternyata DUPL-10_03 dari uji 25 Des menangkap layar kosong bertuliskan "Bundling… app/feedback.tsx", yaitu sebelum halaman Feedback selesai dimuat. Kesimpulan no. 3 tetap Diterima, karena yang diperiksa skrip adalah URL `/feedback`. Screenshot-nya diganti dengan hasil uji 18.22, yang menampilkan halaman Send Feedback. Uji 2 Jan 2027 22.54–22.55 (kode `74f054d`) dan 23.43 (kode `6d5d6a3`): no. 2–5 hasilnya sama, sedangkan isi halaman di no. 1 berubah karena halaman Notification sekarang berisi notifikasi (lihat 4.4). Isi notifikasinya diuji di DUPL-14.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Di Home, ketuk ikon lonceng, lalu tap chip "Meals", lalu tombol kembali | Halaman Notification terbuka dengan filter All aktif; chip Meals menjadi aktif; tombol kembali membuka Home | Halaman `/notification` dengan chip All aktif (latar oranye) dan tiga notifikasi: "Don't forget to log your meals", "Dinner picks are ready", dan "Time to drink water". Setelah chip Meals ditekan: Meals aktif, All tidak, dan hanya "Dinner picks are ready" yang tampil. Tombol kembali membuka Home. (Sampai 21 Des, ikon lonceng hanya memunculkan dialog "Fitur notifikasi belum tersedia."; sampai uji 2 Jan 22.33, halamannya kosong dengan pesan "No notifications yet".) | Diterima | DUPL-10_01.png, DUPL-10_01b.png |
| 2 | Ketuk ikon profil di header | Halaman Profile terbuka | Profile dengan menu Personal Details tampil | Diterima | DUPL-10_02.png |
| 3 | Di Profile, pilih menu Feedback | Halaman Feedback terbuka | URL berubah ke `/feedback` | Diterima | DUPL-10_03.png |
| 4 | Buka tab Health | Halaman Health terbuka | Bagian Hydration tampil | Diterima | DUPL-10_04.png |
| 5 | Buka tab Meals setelah login | Halaman Meals terbuka | "My meals of the day" tampil | Diterima | DUPL-10_05.png |

**Kasus Data Salah / Edge Case**

Tidak ada kasus data salah yang diuji untuk use case ini.

### DUPL-11 Mengubah Personal Details (Age, Gender, Diet Goal, Activity Level)

Alur yang diuji: Profile → Personal Details → Edit, mengisi Age, Gender, Diet Goal, dan Activity Level, lalu Save Update. Datanya disimpan ke tabel `profil` (kolom `usia`, `jenis_kelamin`, `tujuan` bertipe `varchar(30)`, dan `level_aktivitas`). Fitur ini berasal dari branch `personal-detail-edit` yang digabung 23 Des. Waktu uji: 23 Des, setelah bug no. 9 diperbaiki dan sebelum perbaikannya di-commit (commit `4239c4d` pukul 11:29). Uji ulang 25 Des 10:20–10:22 dan 10:34 (kode `cffa5df`, akun `tes-pd-1`, layar 390×844): hasilnya sama. Uji 10:34 hanya mengulang fitur ini supaya screenshot no. 2 memperlihatkan pesan errornya (sebelumnya pesan berada di bawah layar).

**Gender (sejak 25 Des malam).** Pilihan Male / Female ditambahkan di samping Age (commit `3a71920`, PR #9). Server hanya menerima `male`, `female`, atau kosong, lalu menyimpannya persis sebagai "Pria", "Wanita", atau NULL. Alasannya, `server/models/Profil.ts` memakai rumus BMR wanita untuk nilai apa pun selain "Pria", termasuk kosong. Waktu uji: 25 Des 20.00–20.01 (sebelum commit) dan 20.08–20.09 (kode `7f5df1a`), akun `tes-pd-1`, layar 390×844. Pada kedua uji itu semua butir di bawah dijalankan, dan hasilnya sama. Pengamatan dan screenshot di tabel berasal dari uji 20.08–20.09. Gender ikut diperiksa di no. 1, 4, 5, 6, dan 9, sedangkan no. 10 adalah butir baru.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan (hasil yang dilihat) | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Akun baru membuka Personal Details | Age, Gender, Diet Goal, dan Activity Level masih kosong | Keempatnya tampil "-" | Diterima | DUPL-11_01.png |
| 4 | Edit: Age 25, Gender Female, Diet Goal "Turun berat", Activity Level Medium → Save Update | Tampil di mode baca dan tersimpan di database; Female disimpan sebagai "Wanita" | Tampil "Diet Goal Turun berat", "Age 25 yrs", "Gender Female", "Activity Level Medium". Database: usia 25, jenis_kelamin "Wanita", tujuan "Turun berat", level_aktivitas "Sedang" | Diterima | DUPL-11_04.png |
| 5 | Muat ulang halaman, lalu buka Personal Details lagi | Data tetap | Keempat nilai tetap sama | Diterima | DUPL-11_05.png |
| 6 | API `PUT /api/profile` hanya dengan nama dan email, seperti aplikasi versi lama yang belum mengirim field baru | Age, Gender, Diet Goal, dan Activity Level di database tidak terhapus | HTTP 200; database tetap usia 25, "Wanita", "Turun berat", "Sedang" | Diterima | – (uji API) |
| 7 | Kolom `level_aktivitas` diisi nilai lama "Ringan" langsung di database, lalu API `GET /api/profile` | Dibaca sebagai "low" | activityLevel "low" | Diterima | – (uji API) |
| 9 | Edit: kosongkan Age dan Diet Goal, tap Male (terisi dari no. 10) dan Low yang sedang terpilih untuk membatalkan pilihan → Save Update | Keempatnya kembali kosong | Tampil "-" untuk keempatnya; di database usia, jenis_kelamin, tujuan, dan level_aktivitas NULL | Diterima | DUPL-11_09.png |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 2 | Age diisi 9 → Save Update | Ditolak di form, tidak ada request ke server | Pesan "Must be 10–120 yrs" di bawah kolom Age; 0 request PUT | Diterima | DUPL-11_02.png |
| 3 | Age 25 dan Diet Goal 31 karakter → Save Update | Ditolak di form, tidak ada request ke server | Pesan "Max 30 characters" di bawah kolom Diet Goal; 0 request PUT | Diterima | DUPL-11_03.png |
| 8 | API `PUT /api/profile` dengan activityLevel "extreme" | Ditolak | HTTP 400 "Level aktivitas harus low, medium, atau high." | Diterima | – (uji API) |
| 10 | (sejak 25 Des malam) API `PUT /api/profile` dengan gender "male", lalu berturut-turut dengan gender "Pria", "L", "laki-laki", "x", dan angka 1 | "male" disimpan persis sebagai "Pria". Nilai lain ditolak dan database tidak berubah | "male": HTTP 200, profil membalas gender "male", database "Pria". Kelima nilai lain: HTTP 400, database tetap "Pria" | Diterima | – (uji API) |

### DUPL-12 Onboarding Akun Baru

Alur yang diuji: akun baru didaftarkan lewat API, login di layar, lalu kode OTP dari email dimasukkan. Setelah itu tampil splash MASEH dan enam langkah onboarding: data tubuh (Birthday, Height, Weight), tujuan, gender, preferensi makanan (Diets dan Cuisines), alergi dan bahan yang tidak disukai (Allergens dan Disliked Ingredients), lalu target kalori. Terakhir layar "Start Now" menuju Home. Fitur dan skrip ujinya (`e2e/spesifikasi/onboarding.js`) dibuat anggota tim di branch `feat/onboarding` dan `feat/onboarding-preferences`. Yang dicatat di sini hanya hasil menjalankan skrip itu. Layar 390×844, kecuali no. 12 dan 15–17. Waktu uji:

- **Uji 2 Jan 2027 pagi** 05.53–05.54 (kode `fce53fc`): 12 dari 12 lolos (no. 1–12). Saat itu langkah preferensi makanan dan alergi belum ada, jadi no. 7 dilakukan di langkah gender, dan Skip pada no. 9 dan 10 hanya tiga kali.
- **Uji 2 Jan 2027 larut malam** 22.17–22.20 (kode `51a6732`): 17 dari 17 lolos. Tabel di bawah memakai hasil uji ini.

Catatan perilaku:

- Onboarding hanya tampil sekali, untuk akun yang baru memverifikasi email (tanda `needsOnboarding` di sesi). Login dari perangkat baru untuk akun lama dan sesi yang tersimpan sebelum ada onboarding langsung ke Home.
- Skip mengosongkan langkah itu lalu lanjut. Jawaban disimpan sekaligus setelah langkah alergi, sebelum target kalori ditampilkan: preferensi makanan dan alergi dengan satu `PUT /api/preferences`, lalu data tubuh, tujuan, dan gender dengan satu `PUT /api/profile`. Bagian yang tidak diisi sama sekali tidak dikirim. Birthday disimpan sebagai usia (kolom `usia`).
- Di langkah data tubuh dan langkah alergi, tombol Next ikut tergulir bersama isi, supaya tidak memakan ruang di atas keyboard (commit `fa29f33`).
- Akun yang belum pernah memverifikasi email lalu memakai Forgot Password langsung masuk Home tanpa onboarding, sesuai keputusan pemilik proyek (2 Jan 2027). Belum ada butir ujinya.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Akun `tes-onb-1` ("Tes Onboarding" / "Password123") didaftarkan lewat API, login di layar, lalu kode OTP dari email dimasukkan | Splash MASEH, lalu langkah pertama onboarding tanpa tombol Back | Splash hanya berisi logo MASEH, tanpa tombol apa pun. Lalu tampil "Tell me about yourself!" (URL `/onboarding`) dengan kolom Birthday, Height, dan Weight, tombol Skip, dan tanpa tombol Back | Diterima | DUPL-12_01a.png, DUPL-12_01.png |
| 4 | Lanjutan butir 3: Birthday diketik "28051996", Height "178", Weight "60,5", lalu Next | Isian diformat, lalu lanjut ke pilihan tujuan | Kolom berisi "28/05/1996", "178 cm", dan "60,5 kg". Next membuka "What's your main goal?" | Diterima | DUPL-12_04.png |
| 6 | Lanjutan butir 5: setelah langkah gender terbuka, Back dua kali | Jawaban sebelumnya masih ada | "Lose Weight" masih terpilih (`aria-checked` true), dan Birthday masih "28/05/1996" | Diterima | – |
| 8 | Lanjutan butir 7: server bisa dihubungi lagi, isian tidak diubah, Next diketuk dua kali cepat (double click) | Jawaban disimpan sekali, lalu target kalori dari profil tampil | Kolom `profil`: usia 30, jenis_kelamin "Pria", tinggi 178.0, berat 60.5, tujuan "Lose Weight". Hanya 1 `PUT /api/profile`. Layar "Let's see the goal you are going to crush!" menampilkan "1.899 kcal / day" dan Main goal "Lose Weight". Angka ini sama dengan rumus pria (Algoritma 3.4.1 DPPL) dikali 1,2, karena Activity Level belum diisi | Diterima | DUPL-12_08.png |
| 9 | Lanjutan butir 8: halaman dimuat ulang sebelum Start Now, kelima langkah di-Skip, Next, lalu Start Now. Sesudahnya halaman dimuat ulang dan `/onboarding` dibuka langsung | Onboarding tampil lagi tanpa menghapus data tersimpan. Setelah Start Now masuk Home, dan onboarding tidak tampil lagi | Setelah dimuat ulang, "Tell me about yourself!" tampil lagi. Setelah di-Skip, target tetap 1.899, dan di database tujuan tetap "Lose Weight" serta alergi tidak berubah. Layar Start Now ("Healthy Meals, Made Easy") tampil dengan URL masih `/onboarding`. Start Now membuka Home (URL `/`). Setelah dimuat ulang dan `/onboarding` dibuka: tetap Home | Diterima | DUPL-12_09.png |
| 10 | Akun `tes-onb-2` ("Tes Lewati"): Height diisi "999", lalu kelima langkah di-Skip, Next, dan Start Now | Isian langkah yang dilewati tidak disimpan; target bawaan tampil; masuk Home | "2.000 kcal / day" dengan keterangan "This is the standard target. Complete your birthday, height, weight and gender to get a personal one. …". Kolom `profil` tetap kosong (tinggi NULL), tidak ada `PUT /api/profile` maupun `PUT /api/preferences`, lalu Home tampil | Diterima | DUPL-12_10.png |
| 11 | Akun `tes-onb-3` dibuat dengan `akunBaru` (sesinya tanpa tanda onboarding, seperti sesi sebelum ada onboarding), lalu aplikasi dibuka | Langsung ke Home | Home tampil, URL `/` | Diterima | – |
| 12 | Layar 360×640, sesi akun `tes-onb-3` dengan tanda onboarding: Skip ke langkah tujuan, lalu Skip sampai layar Start Now | Kartu terakhir tidak tertutup tombol Next; layar Start Now utuh | Kartu "Build Muscle" berakhir di y 431, tombol Next mulai di y 574. Sebelum tujuan dipilih, tombol Next tampil pucat. Langkah preferensi makanan dan langkah alergi juga tampil utuh, dengan tombol Next terlihat. Layar Start Now tampil utuh | Diterima | DUPL-12_12a.png, DUPL-12_12c.png, DUPL-12_12d.png, DUPL-12_12b.png |
| 13 | Lanjutan butir 6: Male dipilih, lalu Next. Di "What do you like to eat?" diketuk Vegan, Keto dua kali (batal), Indonesian, dan Thai, lalu Next. Di "Anything we should avoid?" Allergens diisi "Udang, kacang tanah,, udang" dan Disliked Ingredients "Pare". Jawaban disimpan bersama butir 8 | Pilihan dan isian tersimpan; pilihan yang dibatalkan, isian kosong, dan isian ganda dibuang | Tabel `preferensi`: jenis_diet "Vegan", masakan_favorit "Indonesian, Thai", alergi "Udang, kacang tanah", bahan_tidak_disukai "Pare". Hanya 1 `PUT /api/preferences` | Diterima | DUPL-12_07a.png, DUPL-12_13.png |
| 15 | Lanjutan butir 12 (layar 360×640, akun `tes-onb-3`): hanya Allergens yang diisi, "Susu", lalu Next | Alergi tersimpan, data lain tidak ikut terkirim | Tabel `preferensi`: alergi "Susu"; jenis_diet, masakan_favorit, dan bahan_tidak_disukai NULL. Tidak ada `PUT /api/profile`. Layar target kalori tampil | Diterima | – |
| 16 | Keyboard HP ditiru dengan memendekkan layar browser (lebar 384) dari tinggi 752 menjadi 370, lalu 300, setelah kolom diketuk. Tinggi 370 adalah perkiraan anggota tim untuk sisa layar Samsung A55 saat keyboard terbuka. Dicoba untuk Birthday, Height, dan Weight | Kolom yang sedang diketik tetap terlihat | Ketiga kolom terlihat penuh di kedua ukuran. Pada tinggi 300, isi layar tergulir sendiri untuk Weight (kolom mulai di y 248) | Diterima | DUPL-12_16_Birthday_370.png, _Height_370, _Weight_370, _Birthday_300, _Height_300, _Weight_300 |
| 17 | Cara yang sama di langkah alergi, untuk Allergens dan Disliked Ingredients; "Susu" diketik di tiap kolom | Kolom yang sedang diketik tetap terlihat; Next kembali ke bawah layar setelah keyboard ditutup | Kedua kolom terlihat penuh di kedua ukuran. Untuk Disliked Ingredients, isi layar tergulir sendiri (kolom mulai di y 290 pada tinggi 370, dan y 220 pada tinggi 300). Setelah tinggi layar kembali 752, tombol Next mulai di y 686 (diukur di langkah data tubuh) | Diterima | DUPL-12_16_Allergens_370.png, _Disliked_370, _Allergens_300, _Disliked_300 |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 2 | Lanjutan butir 1: Next dengan semua kolom kosong | Ditolak, pesan di tiap kolom | "Enter a valid date (DD/MM/YYYY)", "Must be 50–250 cm", dan "Must be 20–300 kg" di bawah kolomnya; tetap di "Tell me about yourself!" | Diterima | DUPL-12_02.png |
| 3 | Birthday diketik "31022000", Height "400", Weight "60", lalu Next | Tanggal 31/02/2000 dan tinggi 400 cm ditolak; berat diterima | Birthday menjadi "31/02/2000". Pesan tanggal dan tinggi tampil, pesan berat tidak | Diterima | – |
| 5 | Langkah tujuan: Next diketuk sebelum memilih, lalu "Lose Weight" dipilih dan Next | Next tidak aktif sebelum tujuan dipilih | Tetap di "What's your main goal?". Setelah "Lose Weight" dipilih, Next membuka "Identify your gender" | Diterima | DUPL-12_05.png |
| 7 | Lanjutan butir 14: Allergens dan Disliked Ingredients diisi seperti butir 13, lalu Next saat server tidak bisa dihubungi (request API diblokir) | Pesan gagal, tetap di langkah alergi, data belum tersimpan | Dialog "Onboarding / Gagal terhubung ke server. Pastikan backend aktif.", tetap di "Anything we should avoid?", kolom `usia` dan `alergi` masih NULL. Uji pagi, saat langkah terakhirnya masih gender: hasilnya sama, tetap di "Identify your gender" | Diterima | DUPL-12_07.png |
| 14 | Langkah alergi pada butir 13: Allergens diisi 51 huruf "x", lalu Next | Ditolak, tetap di langkah alergi | Pesan "Each item max 50 characters" tampil, tetap di "Anything we should avoid?", dan tidak ada `PUT /api/preferences` | Diterima | – |

### DUPL-13 Mengirim Feedback

Alur yang diuji: Home → ikon profil → Profile → Feedback, mengetik pesan, lalu tap "Send feedback". Sebelum perubahan 2 Jan 2027 sore, halaman ini hanya menunggu 0,8 detik lalu menampilkan "Feedback kamu sudah terkirim." tanpa mengirim apa pun ke server (bug no. 16). Sekarang pesannya dikirim ke `POST /api/feedback` dan disimpan di tabel `feedback`. Skrip `feedback` 2 Jan 2027 17.30–17.31 (kode `36156ae`): 12 dari 12 lolos, dan lolos lagi saat diulang 17.36–17.37 dan 18.10. Layar 390×844. No. 1–5 lewat layar (akun `tes-fb-1`), no. 6–12 lewat API (akun `tes-fb-2`).

- `POST /api/feedback` wajib login. `pesan` wajib (teks 1–1000 karakter; spasi di awal dan akhir dibuang), `kategori` opsional (`issue` atau `suggestion`), dan `rating` opsional (bilangan bulat 1–5). `kategori` dan `rating` yang tidak dikirim atau `null` disimpan NULL. Nilai lain yang tidak valid dibalas 400. Kolom `rating` ditambahkan lewat migrasi 006.
- Tampilan halaman Feedback tidak diubah dan belum punya pilihan kategori atau rating, jadi dari layar hanya `pesan` yang dikirim. Kategori dan rating hanya diuji lewat API.
- Dialog sukses dan gagal memakai `showMessage`/`showError` dari `utils/confirm.ts`, karena `Alert.alert` tidak tampil di web. Menurut kode, di web dialog sukses tampil selagi halaman Feedback masih terbuka, lalu aplikasi kembali ke halaman sebelumnya setelah OK ditekan. Skrip uji menekan OK otomatis.
- Pemeriksaan tambahan 17.28–17.29: versi awal perubahan ini punya penjaga tambahan terhadap ketukan ganda. Penjaga itu dihapus sementara, lalu skrip dijalankan: no. 3 tetap hanya mengirim 1 request, karena tombol sudah nonaktif sebelum ketukan kedua. Karena tidak terbukti perlu, penjaga itu tidak dipakai di kode akhir. Pemeriksaan ini hanya di web.

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 2 | Lanjutan butir 1: pesan "Tes feedback: halaman Health mudah dipakai.", tap Send feedback | Dialog sukses, kembali ke Profile, pesan tersimpan | Dialog "Terima kasih!" / "Feedback kamu sudah terkirim.", lalu halaman `/profile`. Tabel `feedback`: 1 baris berisi pesan itu, `kategori` dan `rating` NULL | Diterima | DUPL-13_02a.png, DUPL-13_02.png |
| 5 | Lanjutan butir 4: server bisa dihubungi lagi, tap Send feedback tanpa mengetik ulang | Teks yang sama terkirim dan tersimpan | Dialog "Feedback kamu sudah terkirim.", lalu `/profile`. Tabel: baris ke-3 berisi "Tes feedback: dikirim saat server mati." | Diterima | DUPL-13_05.png |
| 7 | API `POST /api/feedback` akun `tes-fb-2`: pesan "Saran: tambah menu sarapan.", kategori "suggestion", rating 5 | 201, tersimpan | 201 `{"status":"success","message":"Feedback tersimpan.","feedback":{"id":4,"kategori":"suggestion","rating":5}}`. Tabel: suggestion / 5 / pesan itu | Diterima | – (uji API) |
| 8 | API: pesan "  Bug: angka kalori tidak berubah.  " (spasi di awal dan akhir), kategori "issue", rating 1 | 201, spasi dibuang | 201. Tersimpan "Bug: angka kalori tidak berubah." dengan issue / 1 | Diterima | – (uji API) |
| 9 | API: pesan tepat 1000 karakter, kategori dan rating `null` | 201, kategori dan rating NULL | 201. Tersimpan 1000 karakter, `kategori` dan `rating` NULL | Diterima | – (uji API) |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | Profile → Feedback, kolom diisi 3 spasi, lalu tombol Send feedback diklik | Tombol nonaktif, tidak ada yang dikirim | Tombol pucat (`aria-disabled="true"`). Setelah diklik paksa oleh skrip: 0 request ke `/api/feedback`, tetap di `/feedback`, tabel kosong | Diterima | DUPL-13_01.png |
| 3 | Lanjutan butir 2: buka Feedback lagi, pesan "Tes feedback: double click.", request dibuat lambat 2,5 detik, tombol diklik dua kali cepat (double click) | Spinner tampil; hanya 1 request dan 1 baris baru | Spinner tampil di tombol. 1 request `POST /api/feedback`, dialog sukses, lalu `/profile`. Tabel: 2 baris | Diterima | DUPL-13_03.png |
| 4 | Buka Feedback lagi, pesan "Tes feedback: dikirim saat server mati.", tap Send feedback saat server tidak bisa dihubungi (request API diblokir) | Pesan gagal, tetap di halaman Feedback, teks tidak hilang, tidak tersimpan | Dialog "Gagal mengirim" / "Feedback belum terkirim. Gagal terhubung ke server. Pastikan backend aktif.". Tetap di `/feedback`, teks masih utuh, tombol aktif lagi. Tabel tetap 2 baris | Diterima | DUPL-13_04.png |
| 6 | API tanpa token: pesan "Tanpa token" | 401, tidak tersimpan | 401 "Sesi login berakhir, silakan login ulang.". Tidak ada baris untuk `tes-fb-2` | Diterima | – (uji API) |
| 10 | API, pesan tidak valid: tanpa `pesan` (hanya kategori "issue"), `""`, `"   "`, 1001 karakter, angka 123 | Semuanya 400, tidak ada baris baru | Kelimanya 400: "Pesan feedback wajib diisi." (tanpa pesan, kosong, spasi, angka) dan "Pesan feedback maksimal 1000 karakter." (1001 karakter). Tabel tetap 3 baris | Diterima | – (uji API) |
| 11 | API, kategori tidak valid: "bug", "Issue" (huruf besar), angka 1 | Semuanya 400, tidak ada baris baru | Ketiganya 400 "Kategori harus 'issue' atau 'suggestion'.". Tabel tetap 3 baris | Diterima | – (uji API) |
| 12 | API, rating tidak valid: 0, 6, 3.5, "5" (teks), `true` | Semuanya 400, tidak ada baris baru | Kelimanya 400 "Rating harus bilangan bulat 1–5.". Tabel tetap 3 baris | Diterima | – (uji API) |

### DUPL-14 Notifikasi & Pengingat

Alur yang diuji: Home → ikon lonceng → halaman Notification, memfilter dengan chip, menandai dibaca, serta pengaruh mencatat minum, mengubah bahan, dan menghapus bahan terhadap notifikasi. Fitur ini dan butir no. 1–12 (`e2e/spesifikasi/notifikasi.js`) dibuat anggota tim di branch `pengingat-makan`; no. 13–15 ditambahkan saat bug-nya diperbaiki. No. 16–24 dijalankan dengan skrip lepas yang tidak disimpan di repo. Layar 390×844. Waktu uji:

- **Uji 2 Jan 2027 22.54–23.16** (kode `74f054d`): no. 1–12 lolos. Pemeriksaan yang sekarang menjadi no. 13 dan 15 gagal (bug no. 18 dan 17), sedangkan no. 16, 19–24 lolos.
- **Uji 2 Jan 2027 23.32–23.50** (kode `6d5d6a3`): 24 dari 24 lolos. Tabel di bawah memakai hasil uji ini: no. 1–15 dari uji regresi 23.36–23.50 (akun `tes-notif-1`), no. 16 dan 19–24 dari 23.32–23.33 (akun `tes-notif-2` dan `tes-notif-3`), no. 17–18 dari 23.36 (akun `tes-notif-6` dan `tes-notif-7`).

Catatan perilaku:

- Notifikasi otomatis dibuat server setiap kali daftar notifikasi atau jumlah yang belum dibaca diminta. Sumbernya catatan minum hari ini, catatan makan, target kalori, dan tanggal kedaluwarsa bahan. Setiap notifikasi punya kunci (misalnya `water:<tanggal>`), sehingga tidak dibuat dua kali.
- Sejak perbaikan bug no. 18, notifikasi yang dihapus hanya ditandai di kolom `dihapus_pada` (migrasi 008). Aplikasi belum punya tombol hapus notifikasi, jadi penghapusan hanya diuji lewat API.
- "Don't forget to log your meals" hanya dibuat bila tidak ada bahan yang hampir kedaluwarsa. Setelah bahan seperti itu dihapus, pengingat ini bisa muncul sebagai gantinya.
- Teramati 23.15 dan 23.33: setelah target minum tercapai, isi notifikasi air berubah menjadi "Daily water goal reached". Notifikasi yang sudah dibaca tetap berstatus dibaca.
- Notifikasi di HP (dari membaca kode): enam pengingat harian (07.30, 10.00, 12.00, 15.00, 18.30, 20.30), dan satu pengingat per bahan sehari sebelum kedaluwarsa pukul 09.00. Bagian ini tidak berjalan di web, jadi hanya diuji lewat Jest dengan modul `expo-notifications` tiruan (18 kasus, lihat bagian 7).

**Kasus Data Normal**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 2 | API: catat minum 600 ml hari ini dan tambah bahan "Bayam" 2 kg, kategori Veggies, kedaluwarsa besok | Keduanya tersimpan | 201 dan 201 | Diterima | – (uji API) |
| 3 | API `GET /api/notifications` dengan jam 12 | Ada notifikasi minum, makan siang, dan bahan kedaluwarsa | 200, berisi "Time to drink water" (600 of 2000 ml), "Lunch picks are ready", dan "Bayam expires tomorrow" | Diterima | – (uji API) |
| 5 | API: catat minum 200 ml lagi, lalu minta daftar yang sama | Jumlah notifikasi tetap, angka minum diperbarui | Jumlah tetap; pesan menjadi "You've had 800 of 2000 ml today." | Diterima | – (uji API) |
| 6 | API: buat notifikasi "Custom reminder" (kategori reminders), lalu hapus | 201, lalu 200 | 201, lalu 200 | Diterima | – (uji API) |
| 7 | Buka halaman Notification dari ikon lonceng. Dua notifikasi kemarin ditambahkan langsung ke database, dan waktu notifikasi hari ini dimundurkan, supaya kedua kelompok tampil | Dikelompokkan menjadi Today dan Yesterday | Kelompok Today dan Yesterday tampil, dengan kartu minum, makan, dan "Bayam expires tomorrow" | Diterima | DUPL-14_07.png |
| 8 | Tap chip Water | Hanya notifikasi minum | Chip Water oranye; "Time to drink water" tampil, "Bayam expires tomorrow" tidak | Diterima | – |
| 9 | Tap chip Reminders | Hanya pengingat | Chip Reminders oranye; "Bayam expires tomorrow" tampil, "Time to drink water" tidak | Diterima | – |
| 10 | Tap chip Meals | Hanya notifikasi makan | Chip Meals oranye; "picks are ready" tampil, "Bayam expires tomorrow" tidak | Diterima | – |
| 11 | Chip All, lalu tap kartu "Bayam expires tomorrow" | Ditandai sudah dibaca | Titik oranye di kartu itu hilang; `sudah_dibaca` di database berubah dari 0 menjadi 1 | Diterima | DUPL-14_11.png |
| 12 | API `PATCH /api/notifications/read-all` | Semua sudah dibaca | 200, `unreadCount` 0 | Diterima | – (uji API) |
| 13 | API: hapus notifikasi minum hari ini, lalu minta daftar lagi | Tidak muncul lagi | Hapus 200; notifikasi minum tidak muncul lagi. Menghapus atau menandai dibaca sekali lagi: 404. (Sebelum diperbaiki: muncul lagi dengan status belum dibaca, bug no. 18) | Diterima | – (uji API) |
| 14 | API: ubah tanggal kedaluwarsa Bayam dari besok menjadi hari ini | Hanya pengingat untuk tanggal baru | 200; hanya "Bayam expires today" yang ada | Diterima | – (uji API) |
| 15 | Pengingat Bayam dijadikan satu-satunya yang belum dibaca. Di Home: Log Ingredients → geser baris Bayam → Delete → OK, lalu buka halaman Notification | Pengingat Bayam dan titik di lonceng hilang | Titik di lonceng hilang tanpa memuat ulang halaman; "Bayam expires …" tidak ada di halaman Notification maupun di database. (Sebelum diperbaiki: pengingat bahan yang dihapus tetap tampil, bug no. 17) | Diterima | DUPL-14_15.png |
| 18 | API: buat notifikasi dengan kunci "uji", tandai dibaca, hapus, lalu buat lagi dengan kunci yang sama | Muncul lagi sebagai notifikasi baru | 201; satu notifikasi berkunci "uji", belum dibaca | Diterima | – (uji API) |
| 21 | Buka Home dengan notifikasi yang belum dibaca, lalu tandai semua dibaca (API) dan muat ulang | Titik oranye di lonceng tampil, lalu hilang | Titik tampil, lalu hilang setelah dimuat ulang | Diterima | DUPL-14_21.png |
| 24 | Profile → matikan switch Notifications, lalu muat ulang halaman | Switch tetap mati | Awalnya aktif; setelah ditekan dan dimuat ulang tetap mati | Diterima | DUPL-14_24.png |

**Kasus Data Salah / Edge Case**

| No | Data Masukan / Aksi | Yang Diharapkan | Pengamatan | Kesimpulan | Screenshot |
|---|---|---|---|---|---|
| 1 | API `GET /api/notifications` tanpa token | 401 | 401 | Diterima | – (uji API) |
| 4 | API: filter kategori "meals", lalu "invalid" | "meals" hanya berisi notifikasi makan; "invalid" ditolak | "meals": 200, 1 notifikasi makan. "invalid": 400 | Diterima | – (uji API) |
| 16 | API: 20 request bersamaan (daftar dan jumlah belum dibaca) untuk akun yang belum punya notifikasi | Semua berhasil, tidak ada notifikasi ganda | Semua 200; 3 notifikasi dengan 3 kunci berbeda | Diterima | – (uji API) |
| 17 | API, 10 putaran: tambah 4 bahan yang kedaluwarsa besok, lalu hapus keempatnya bersamaan dengan 20 request sinkronisasi | Semua berhasil, tidak ada pengingat tersisa, akun lain tidak terpengaruh | 240 request bersamaan semuanya 200; sisa pengingat bahan 0; pengingat bahan milik akun lain tetap ada | Diterima | – (uji API) |
| 19 | API: akun B menandai dibaca dan menghapus notifikasi milik akun A | Ditolak | Keduanya 404; notifikasi itu juga tidak ada di daftar akun B | Diterima | – (uji API) |
| 20 | API, nilai tidak valid. Tanggal: "2027-02-30", "abc". Jam: 24, -1, 1.5, "abc". Notifikasi baru: kategori "x", judul spasi, judul 151 karakter, pesan kosong, pesan 501 karakter, ikon "x". Tandai semua dengan kategori "x". Id: "abc" dan 0 | Nilai salah 400, id salah 404 | 13 request dengan nilai salah semuanya 400; kedua id 404 | Diterima | – (uji API) |
| 22 | Buka halaman Notification saat server tidak bisa dihubungi, lalu server hidup lagi dan tap "Try again" | Pesan gagal dan tombol coba lagi; setelah itu daftar tampil | "Gagal terhubung ke server. Pastikan backend aktif." dan tombol "Try again"; setelah ditekan, daftar tampil | Diterima | DUPL-14_22.png |
| 23 | Tap kartu yang belum dibaca saat server tidak bisa dihubungi | Tetap belum dibaca | Titik oranye di kartu kembali tampil; `sudah_dibaca` di database tetap 0 | Diterima | – |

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
| DUPL-07 no. 19 (baru) | – | Target protein kartu AI 30 g untuk akun bertarget bawaan (seharusnya 23 g) | Butir baru, **Ditolak**. Lolos sejak 1 Jan 2027 (lihat 4.3) |

### 4.2 Hasil uji ulang 25 Des yang berbeda dari 21 Des

Perbedaannya berasal dari fitur dan perbaikan yang digabung 23–25 Des (PR #5–#7), dan dari jawaban AI yang selalu berbeda. Kolom "Yang Diharapkan" di butir terkait sudah disesuaikan dengan rancangan baru. Butir yang tidak disebut di sini memberi hasil yang sama dengan 21 Des.

| Butir | Hasil 21 Des | Hasil uji ulang 25 Des | Keterangan |
|---|---|---|---|
| DUPL-03 no. 2 | Item tersimpan, tanpa kartu sukses | Item tersimpan dan muncul kartu "Your food is added to daily meals" (Cancel / OK) | Kartu sukses dari branch `success-popup` (23 Des) |
| DUPL-03 no. 15 (baru) | – | Cancel di kartu sukses membatalkan makanan | Butir baru untuk tombol Cancel |
| DUPL-05 no. 2 | Pindah ke Meals hari ini; database 2026-12-21, dinner, 420 kkal, kategori "Rekomendasi AI" | Tetap di Chat dengan kartu sukses; database 2026-12-25, dinner, 450 kkal, kategori "Rekomendasi AI" | Rancangan diubah 23 Des (commit `78597ed`). Tampilan Meals hari ini sekarang dicek di no. 7 |
| DUPL-05 no. 3 | Kembali ke Chat dulu, lalu tap "Added to Daily Meals": tidak dobel | Tap langsung di Chat: tidak dobel dan tidak pindah halaman | Sama dengan di atas |
| DUPL-05 no. 7–11 (baru) | – | Kembali ke Meals, Cancel, tombol Recipe, dan "Buatkan dinner" | Fitur 23 Des. No. 10 dan 11 hanya lolos di salah satu percobaan. Lolos sejak 1 Jan 2027 (lihat 4.3) |
| DUPL-05 no. 1 dan 5, DUPL-07 no. 12 | Menu AI 21 Des (mis. "Ayam Panggang Madu dengan Tempe dan Sayuran") | Menu AI 25 Des (mis. "Ikan salmon panggang dengan quinoa dan brokoli") | Jawaban AI selalu berbeda; perilakunya sama. DUPL-07 no. 12 hanya bisa dijalankan pada percobaan 2 (bug no. 13) |
| DUPL-06 no. 3 | Calendar 21 Dec 2026 | Calendar 25 Dec 2026 | Tanggal mengikuti hari uji; isinya sama |
| DUPL-10 no. 1 | Dialog "Fitur notifikasi belum tersedia." | Halaman Notification dengan filter All / Meals / Health | Halaman Notification ditambahkan 23 Des |
| DUPL-11 (baru) | – | 9 butir Personal Details, semuanya Diterima | Fitur dari branch `personal-detail-edit` (23 Des) |
| DUPL-11 Gender (25 Des malam) | – | Gender ikut diperiksa di no. 1, 4, 5, 6, 9, ditambah butir baru no. 10; semuanya Diterima | Fitur ditambahkan setelah uji ulang pagi (PR #9), diuji 20.00–20.01 dan 20.08–20.09 |

### 4.3 Hasil uji 1 Jan 2027 yang berbeda dari 25 Des

| Butir | Hasil 25 Des | Hasil 1 Jan 2027 | Keterangan |
|---|---|---|---|
| DUPL-07 no. 19 | Target protein kartu AI 30 g (tebakan model), **Ditolak** | "26g / 23g", proteinTarget 23, **Diterima** | Bug no. 8 diperbaiki |
| DUPL-07 no. 20–28 (baru) | – | 9 butir target kalori otomatis, semuanya Diterima | Fitur target otomatis (commit `98a957a`) |
| DUPL-05 no. 10 dan 11 | Masing-masing Ditolak di salah satu dari dua percobaan | Lolos pada uji siang (sekali, kode `98a957a`) dan uji petang (dua kali, kode `7ee1443`) | Saat uji siang, bug no. 11 dan 13 belum diperbaiki. Uji petang dijalankan setelah perubahan chat AI `580a3b9`, yang memperbaiki bug no. 11 dan 13 |
| DUPL-05 no. 1 dan DUPL-07 no. 12 | Menu AI 25 Des | Menu AI lain (mis. "Dada Ayam Panggang dengan Kentang Rebus dan Brokoli" 600 kkal) | Jawaban AI selalu berbeda; perilakunya sama |
| DUPL-01 no. 2 dan 3 | Sign Up pindah ke Login dengan kotak hijau; email terisi di Login | Sign Up pindah ke halaman kode OTP; email terisi di Login setelah "Back to Log In" | Verifikasi email dengan OTP (commit `c4aff35`) |
| DUPL-01 no. 10 | "Password minimal 8 karakter, harus mengandung huruf besar, huruf kecil, dan angka." | "Password harus mengandung huruf besar." | Aturan dan pesan password diubah (bug no. 14) |
| DUPL-01 no. 12–33 (baru) | – | 22 butir OTP, aturan password, dan batas login gagal, semuanya Diterima | Commit `c4aff35` |
| DUPL-01 no. 4 dan 14 | Login di browser baru langsung masuk Home; kode benar langsung masuk Home | Hasil sama. No. 14 juga memeriksa token perangkat yang disimpan browser, dan no. 4 memakai browser baru yang membawa token itu | OTP login perangkat baru (commit `561c54c`, uji 1 Jan malam) |
| DUPL-01 no. 34–60 (baru) | – | 27 butir tombol Log In, Forgot Password, dan OTP login perangkat baru, semuanya Diterima | Commit `561c54c` (uji 1 Jan malam) |

### 4.4 Hasil uji 2 Jan 2027 yang berbeda dari 1 Jan 2027

| Butir | Hasil 1 Jan 2027 | Hasil 2 Jan 2027 | Keterangan |
|---|---|---|---|
| DUPL-01 no. 2 | Sign Up pindah ke halaman kode OTP "Verify Your Email" | Sign Up pindah ke Login dengan dialog "Registrasi Berhasil" dan email terisi; kode tetap dikirim ke email | Alur Register baru dari `feat/onboarding` |
| DUPL-01 no. 3 | Email terisi di Login setelah "Back to Log In" di halaman kode | Email terisi di Login langsung setelah Sign Up | Alur Register baru |
| DUPL-01 no. 14 | Kode benar langsung masuk Home | Kode benar membuka onboarding, lalu Home setelah Start Now | Onboarding (DUPL-12) |
| DUPL-01 no. 27 | "Password#123" lanjut ke halaman kode | "Password#123" lanjut ke Login | Alur Register baru |
| DUPL-12 no. 1–12 (baru) | – | 12 butir onboarding, semuanya Diterima | Branch `feat/onboarding`, digabung lewat merge `63a64b8` |
| DUPL-13 no. 1–12 (baru) | – | 12 butir Send Feedback, semuanya Diterima (uji 2 Jan sore) | Branch `feat/feedback` |
| DUPL-12 no. 7, 9, dan 10 | – (uji 2 Jan pagi: jawaban disimpan setelah langkah gender, dan Skip sampai target kalori tiga kali) | Jawaban disimpan setelah langkah alergi, dan Skip lima kali. Kesimpulannya tetap Diterima | Dua langkah baru dari `feat/onboarding-preferences` |
| DUPL-12 no. 13–17 (baru) | – | 5 butir preferensi makanan, alergi, dan keyboard, semuanya Diterima (uji 2 Jan larut malam) | Branch `feat/onboarding-preferences`, digabung lewat merge `4aa9649` dan `51a6732` |
| DUPL-10 no. 1 | Halaman Notification kosong, "No notifications yet" | Halaman Notification berisi notifikasi; filter dan tombol kembali tetap sama. Kesimpulannya tetap Diterima | Branch `pengingat-makan`, digabung lewat merge `74f054d` |
| DUPL-14 no. 1–24 (baru) | – | 24 butir notifikasi, semuanya Diterima (uji 2 Jan 23.32–23.50) | Branch `pengingat-makan` dan perbaikan di `fix/notifikasi` |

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
| 8 | Chat AI (DUPL-07 no. 19) | Untuk pengguna yang belum pernah menyimpan target, target protein di kartu resep AI adalah tebakan model (contoh: 30 g untuk makan malam). Padahal aplikasi menampilkan target bawaan 2000 kkal / 75 g, sehingga seharusnya 23 g. Ditemukan saat uji ulang 21 Des | `Sistem_AI.ts` hanya mengganti `proteinTarget` bila `konteks.kebutuhanNutrisi` ada, yaitu bila pengguna punya baris di `kebutuhan_nutrisi`. Untuk pengguna tanpa baris itu, layar lain memakai target bawaan, tetapi Chat AI tidak | Perbaikan disetujui pemilik proyek 1 Jan 2027, bersama fitur target otomatis. `Sistem_AI.loadKonteksData()` kini memakai `Kebutuhan_Nutrisi.targetHarianNutrisi()`, yaitu target yang sama dengan Home dan Meals: tersimpan, otomatis dari profil, atau bawaan 2000 kkal (commit `98a957a`) | Sudah diperbaiki (DUPL-07 no. 19 Diterima 1 Jan 2027) |
| 9 | Personal Details (DUPL-11) | Age, Diet Goal, dan Activity Level yang diisi di form Personal Details tidak tersimpan: setelah Save Update dan muat ulang, ketiganya kembali "-". Ditemukan 23 Des saat menggabungkan branch `personal-detail-edit`, dari membaca kode lalu dibuktikan dengan skrip: ketiga nilai ikut terkirim di `PUT /api/profile`, tetapi tidak ada di respons, dan kolom `usia`, `tujuan`, `level_aktivitas` di database tetap NULL | `server/routes/profile.ts` belum membaca dan menyimpan ketiga field itu. Selain itu ada error typecheck di `client/app/profile.tsx` (objek awal `PersonalDetails` belum punya field baru), dan batas Diet Goal di form 100 karakter padahal kolom `tujuan` bertipe `varchar(30)` | Server membaca, memvalidasi (Age bilangan bulat 10–120, Diet Goal maksimal 30 karakter, Activity Level low/medium/high), dan menyimpan ketiga field. Field yang tidak dikirim tidak diubah. Nilai lama di database ("Ringan", "Sedang", "Berat") dipetakan ke low/medium/high. Batas Diet Goal di form diubah jadi 30 (commit `4239c4d`) | Sudah diperbaiki (DUPL-11) |
| 10 | Chat AI (DUPL-05) | Dua gejala, dilaporkan pengguna dari HP Android pada 23 Des: (a) permintaan menu ("Hey buatin menu sarapan", "Buatkan dinner") hanya dijawab teks tanpa kartu menu; (b) permintaan berikutnya dijawab "Terjadi kesalahan pada sistem, coba lagi nanti.", dan log server berisi "OpenRouter mengembalikan jawaban kosong" | (a) Aturan untuk jawaban resep sempat ditambahkan ke prompt umum, sehingga AI menganggap "buatin"/"buatkan" sebagai permintaan resep. Diagnosis 23 Des: dengan prompt itu 0 dari 3 jawaban berisi kartu, dengan prompt lama 6 dari 6. Perubahan prompt ini baru ada di branch pengembangan, belum masuk `main`. (b) Batas waktu 45 detik terlalu pendek: 3 dari 6 permintaan berhenti tepat di 45,0 detik. Batas waktu yang habis saat membaca isi respons tercatat sebagai "jawaban kosong", karena error-nya diabaikan (`res.json().catch(() => null)`) | Prompt umum dikembalikan seperti semula. Aturan resep hanya dipakai bila aplikasi mengirim `mode: 'recipe'` (tombol Recipe), dan server memastikan jawaban resep tidak memunculkan kartu. Batas waktu menjadi 75 detik di server dan 90 detik di aplikasi, dan timeout saat membaca respons dilaporkan sebagai timeout (commit `78597ed`) | Sudah diperbaiki. Gejala (a) sempat masih bisa muncul karena bug no. 11, yang diperbaiki 1 Jan 2027 |
| 11 | Chat AI (DUPL-05) | Model AI utama `meta/muse-ember-1.1:free` tidak bisa dipakai lagi: OpenRouter membalas `404: This model is unavailable for free. The paid version is available now`. Akibatnya semua permintaan dijawab model cadangan `nvidia/nemotron-3.5-super-vl:free`, yang lebih lambat (20–57 detik per jawaban saat diagnosis) dan kadang tidak mengisi kartu menu. Dengan prompt umum yang sama, kartu terisi 6 dari 6 di putaran pertama dan 3 dari 6 di putaran kedua; pada jawaban tanpa kartu, nama menu dan nilai gizinya ditulis di teks. Ditemukan 23 Des lewat diagnosis | Versi gratis model utama dihentikan oleh penyedianya. Tidak ada perubahan kode yang menyebabkannya | Tim memilih model gratis lain. Model default di kode diganti menjadi `prime-intellect/intellect-4:free`, dengan cadangan `nvidia/nemotron-3.5-super-vl:free` dan `particle-ai/particle-1:free`. Jawaban yang rusak atau terlalu lama diminta ulang satu kali, dengan model lain didahulukan (commit `580a3b9`, 1 Jan 2027) | Sudah diperbaiki (uji 1 Jan 2027 petang: kartu menu muncul di 6 dari 6 permintaan menu, dalam 2 percobaan). Kegagalan lama juga tidak selalu terjadi, jadi 2 percobaan belum memastikan bug ini tidak muncul lagi |
| 12 | Chat AI (DUPL-05) | Setelah balasan AI yang panjang (misalnya resep), daftar chat tidak bergulir sampai pesan terakhir. Ditemukan 23 Des dengan skrip pengecekan di web (390×844): setelah balasan resep masuk, posisi gulir tetap paling atas (`scrollTop` 0) dengan sisa 305 px di bawah, dan tetap begitu setelah 4 detik | Belum diselidiki. Kemungkinan `scrollToEnd()` di FlatList dipanggil sebelum tinggi pesan baru terukur [PERLU DICEK] | Belum diperbaiki | **Belum diperbaiki**. Baru teramati di web; di HP belum dicek |
| 13 | Chat AI (DUPL-05, DUPL-07) | Jawaban AI kadang ditolak server dengan "Jawaban AI terpotong karena melebihi max_tokens", sehingga pengguna melihat "Terjadi kesalahan pada sistem, coba lagi nanti.". Ditemukan pada uji ulang 25 Des percobaan 1, terjadi 2 kali: pada balasan resep (DUPL-05 no. 10) dan pada permintaan menu pertama akun `tes-dupl-5` (DUPL-07 no. 12). Tidak terjadi pada percobaan 2 | `max_tokens: 4000` di `server/services/openrouter.ts`. Komentar di kode yang sama menyebut token berpikir model ikut dihitung di `max_tokens`. Pada diagnosis 23 Des, satu jawaban model cadangan memakai 791–3.627 token keluaran, sehingga jawaban yang lebih panjang (misalnya resep) bisa melewati batas 4.000 | `max_tokens` dinaikkan menjadi 10.000, dan jawaban yang terpotong diminta ulang satu kali, dengan model lain didahulukan (commit `580a3b9`, 1 Jan 2027; digabung ke `main` oleh pemilik proyek) | Sudah diperbaiki (uji 1 Jan 2027 petang: balasan resep DUPL-05 no. 10 lengkap di 2 dari 2 percobaan, tanpa minta ulang). Kegagalan lama juga tidak selalu terjadi, jadi 2 percobaan belum memastikan bug ini tidak muncul lagi |
| 14 | Registrasi (DUPL-01) | Password "Password#123" ditolak dengan pesan "Password minimal 8 karakter, harus mengandung huruf besar, huruf kecil, dan angka.", padahal ketiga syarat itu terpenuhi, sehingga pengguna tidak tahu bahwa tanda # penyebabnya. Dilaporkan pemilik proyek 1 Jan 2027 | Dari membaca kode: pola password `[a-zA-Z\d@$!%*?&]{8,}` (di client dan server) hanya membolehkan simbol @ $ ! % * ? &, tetapi pesan errornya tidak menyebut batasan simbol | Sesuai pilihan pemilik proyek, simbol apa pun boleh dipakai (tanpa spasi, 8–64 karakter). Setiap syarat diperiksa sendiri, dan pesan hanya menyebut syarat yang belum terpenuhi. Aturan yang sama ada di `server/utils/password.ts` dan `client/utils/validation.ts` (commit `c4aff35`) | Sudah diperbaiki (DUPL-01 no. 24–27) |
| 15 | Login (DUPL-01) | Tombol Log In tidak menampilkan loading dan masih bisa ditekan berkali-kali selama request login berjalan. Dilaporkan pemilik proyek 1 Jan 2027 sebagai tugas perbaikan; tidak diuji dengan skrip sebelum diperbaiki | Dari membaca kode: `LoginFooter` menerima `isLoading` dari `login.tsx` tetapi tidak memakainya, sehingga tombol tidak pernah nonaktif dan tidak ada tanda loading. `handleLogin` juga tidak menolak ketukan saat login masih berjalan | Tombol menampilkan spinner dan nonaktif selama request. `login.tsx` menolak ketukan berikutnya, termasuk yang datang sebelum layar diperbarui (commit `561c54c`) | Sudah diperbaiki (DUPL-01 no. 34–35) |
| 16 | Send Feedback (DUPL-13) | Setelah tap Send feedback, aplikasi menampilkan "Feedback kamu sudah terkirim." padahal pesannya tidak disimpan di mana pun. Dilaporkan pemilik proyek 2 Jan 2027 sebagai tugas perbaikan; tidak diuji dengan skrip sebelum diperbaiki | Dari membaca kode: `sendFeedback` di `app/feedback.tsx` hanya menunggu 800 ms (masih TODO), dan server belum punya route feedback. Dialognya memakai `Alert.alert`, yang menurut komentar di `utils/confirm.ts` tidak tampil di web | `sendFeedback` memanggil `POST /api/feedback` (route baru, wajib login) yang menyimpan ke tabel `feedback`. Dialog diganti `showMessage`/`showError`. Kolom `rating` ditambahkan lewat migrasi 006 (commit `36156ae`) | Sudah diperbaiki (DUPL-13 no. 1–12 lolos 2 Jan 2027 sore) |
| 17 | Notifikasi (DUPL-14) | Pengingat kedaluwarsa tetap tampil setelah bahannya dihapus. Ditemukan 2 Jan 2027 23.15–23.16 dengan skrip: bahan "Tomat" dihapus (200), tetapi "Tomat expires tomorrow" masih ada di daftar. Dari membaca kode, pengingat di HP yang sudah dijadwalkan untuk bahan itu juga tidak dibatalkan | `sinkronkanNotifikasi()` di server hanya menambah dan memperbarui notifikasi, tidak pernah menghapus yang sudah tidak berlaku. `handleDeleteIngredient` di Home tidak menyentuh notifikasi | Saat sinkronisasi, server menghapus pengingat yang bahannya sudah dihapus atau tanggalnya sudah diubah. Home memuat ulang jumlah notifikasi dan membatalkan jadwal di HP untuk bahan itu (commit `6d5d6a3`) | Sudah diperbaiki (DUPL-14 no. 14, 15, 17). Pembatalan jadwal di HP baru diuji lewat Jest |
| 18 | Notifikasi (DUPL-14) | Notifikasi otomatis yang dihapus muncul lagi dengan status belum dibaca. Ditemukan 2 Jan 2027 23.15–23.16 dengan skrip: notifikasi minum id 186 yang sudah dibaca dihapus, lalu muncul lagi sebagai id 255 | `DELETE /api/notifications/:id` menghapus barisnya, sehingga sinkronisasi berikutnya menganggap notifikasi itu belum pernah dibuat | Notifikasi yang dihapus hanya ditandai di kolom baru `dihapus_pada` (migrasi 008) dan tidak ditampilkan lagi (commit `6d5d6a3`) | Sudah diperbaiki (DUPL-14 no. 13 dan 18) |
| 19 | Notifikasi di HP (DUPL-14) | Setelah logout, pengingat harian dan pengingat bahan di HP tetap berbunyi. Ditemukan 2 Jan 2027 dari membaca kode; tidak dicoba di HP sebelum diperbaiki | `app/_layout.tsx` tidak membatalkan jadwal apa pun saat sesi berakhir | Semua jadwal dibatalkan saat logout. Pengingat bahan dijadwalkan ulang setelah login dan saat switch Notifications dinyalakan lagi (commit `6d5d6a3`) | Sudah diperbaiki di kode. Fungsi pembatalan dan penjadwalan ulang lolos uji Jest; **di HP belum dicek** |
| 20 | Notifikasi di HP (DUPL-14) | Notifikasi yang sama bisa tampil dua kali di HP: (a) bahan yang kedaluwarsa besok atau hari ini dikirim saat disimpan, lalu dikirim lagi saat notifikasi disinkronkan; (b) "Lunch picks are ready" dan "Time to drink water" dikirim pengingat harian, lalu dikirim lagi saat aplikasi dibuka. Ditemukan 2 Jan 2027 dari membaca kode; tidak dicoba di HP sebelum diperbaiki | Pengingat bahan, pengingat harian, dan sinkronisasi tidak saling mencatat apa yang sudah dikirim | Pengingat bahan dan sinkronisasi memakai daftar terkirim yang sama. Sinkronisasi melewati notifikasi yang judulnya sama dengan pengingat harian (commit `6d5d6a3`) | Sudah diperbaiki di kode dan lolos uji Jest; **di HP belum dicek** |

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
| (23 Des) DUPL-10 no. 1 gagal: chip filter "All" dianggap tidak aktif | Skrip mencari atribut `aria-selected`, padahal React Native Web tidak menuliskannya. Chip aktif kini dikenali dari warna latarnya (oranye `#FF6418`) |
| (23 Des) Uji meals berhenti (timeout) setelah branch `success-popup` digabung | Kartu sukses yang baru muncul setelah "Add to …" menutupi tombol lain. Skrip kini menutup kartu dengan OK, dan ditambah butir untuk tombol OK dan Cancel (DUPL-03 no. 2 dan 15) |
| (23 Des) Skrip diagnosis AI berhenti dengan `429 Rate limit exceeded: free-models-per-day` | Kuota harian model gratis OpenRouter habis karena banyaknya permintaan uji pada hari itu. Uji AI dilanjutkan pada uji ulang 25 Des setelah kuota reset |
| (1 Jan 2027 malam) DUPL-01 no. 38 gagal pada percobaan `lupa` 18.40: halaman Reset Password belum tampil saat diperiksa | Screenshot saat itu menunjukkan "Bundling… app/reset-password.tsx": Metro (mode development) baru mem-bundle halaman baru saat pertama kali dibuka. Skrip kini menunggu tombol Reset Password muncul (paling lama 120 detik). Percobaan 18.41–18.42 lolos 17 dari 17 |
| (1 Jan 2027 malam) `navigasi` berhenti dengan "fetch failed" sekitar 3 detik setelah mulai, pada uji 18.43–18.45 | Terjadi saat skrip memanggil API untuk membuat akun uji (`akunBaru`), sebelum layar aplikasi dibuka. Server uji masih hidup dan log-nya tidak berisi error. Penyebab pastinya tidak diketahui [PERLU DICEK]; kemungkinan besar sama dengan baris "fetch failed" 2 Jan larut malam di bawah. Diulang sendiri 18.46–18.47: 7 dari 7 lolos, dan lolos lagi pada uji regresi 19.15 |
| (1 Jan 2027 malam) Skrip `perangkat` berhenti pada percobaan 19.03–19.06: halaman "Verify It's You" tidak muncul dalam 120 detik | Kemungkinan besar server web uji (dijalankan dengan `CI=1` sebelum OTP login perangkat baru ditambahkan) masih memakai kode Login lama, karena Metro tidak memuat ulang file (sama dengan "Tes form hidrasi memakai kode lama" di atas) [PERLU DICEK: isi bundle halaman Login tidak diperiksa langsung]. Setelah server web uji dijalankan ulang tanpa perubahan kode, lolos 10 dari 10 (19.08–19.10) |
| (2 Jan 2027 pagi) DUPL-01 no. 55–57 gagal pada percobaan `perangkat` 05.55–05.56: login di no. 55 tidak mengirim kode login baru | Login no. 55 terjadi kurang dari 60 detik setelah kode no. 51 dikirim, sehingga terkena jeda kirim ulang 60 detik. Pada 1 Jan jarak kedua langkah itu lebih dari 60 detik. No. 56 dan 57 bergantung pada kode dari no. 55. Lewat API teramati HTTP 403 `PERLU_KODE_LOGIN` dengan `berlakuDetik` 0. Skrip kini memundurkan `dibuat_pada` 61 detik sebelum no. 55, seperti butir lain (commit `9a480cc`); logika aplikasi tidak diubah. Diulang 05.56–05.57: 10 dari 10 lolos |
| (2 Jan 2027 pagi) `ingredients` berhenti dengan "fetch failed" sekitar 5 detik setelah mulai, pada uji regresi 06.06 | Berhenti sebelum butir pertama tercatat; langkah pertama skrip itu adalah membuat akun uji lewat API. Mirip `navigasi` 1 Jan malam: log server uji tidak berisi error, dan penyebab pastinya tidak diketahui [PERLU DICEK]; kemungkinan besar sama dengan baris "fetch failed" 2 Jan larut malam di bawah. Diulang 06.07–06.08: 4 dari 4 lolos |
| (2 Jan 2027 sore) Skrip `feedback` berhenti pada percobaan pertama 17.23–17.24: tombol Send feedback tidak ditemukan dalam 25 detik | Skrip mencari tombol dengan role `button`, padahal di web `TouchableOpacity` halaman Feedback berupa `div` tanpa role. Skrip diubah untuk mencari tombol dari posisinya (tepat setelah kolom teks); aplikasinya tidak diubah. Setelah itu lolos 12 dari 12 |
| (2 Jan 2027 sore) `navigasi` berhenti setelah DUPL-10 no. 3 pada uji regresi 17.31–17.33: membuka ulang Home (`page.goto`) tidak selesai dalam 25 detik | Terjadi saat skrip membuka ulang Home dari halaman Feedback. Log server uji tidak berisi error. Penyebab pastinya tidak diketahui [PERLU DICEK]. Diulang sendiri 17.34–17.36: 7 dari 7 lolos |
| (2 Jan 2027 sore) `navigasi` berhenti dengan "fetch failed" sekitar 4 detik setelah mulai, pada uji 17.37 (tepat setelah `feedback`) | Mirip `navigasi` 1 Jan malam dan `ingredients` 2 Jan pagi: berhenti saat membuat akun uji lewat API, dan log server uji tidak berisi error. Dugaan bahwa skrip memakai ulang koneksi yang baru saja ditutup server dicoba dengan 18 pasang request ke `/health` berjeda 4,9–5,1 detik: semuanya berhasil, jadi saat itu dugaannya tidak terbukti. Percobaan itu memakai jeda biasa, padahal di skrip uji jedanya membekukan skrip (lihat baris "fetch failed" 2 Jan larut malam di bawah). Kemungkinan besar penyebabnya sama, tetapi kode error saat itu tidak tercatat [PERLU DICEK]. Diulang sendiri 17.42–17.43: 7 dari 7 lolos |
| (2 Jan 2027 larut malam) "fetch failed" berulang: `lupa` dan `navigasi` sebelum butir pertama pada uji 21.45–22.02, `lupa` setelah 10 butir saat diulang 22.02–22.05, lalu `navigasi` (22.23) dan `perangkat` (22.24) sebelum butir pertama pada uji 22.17–22.31 | Pada uji 22.17–22.31 penyebab tiap kegagalan `fetch` dicatat: `ECONNRESET` saat skrip mendaftarkan akun uji, tepat setelah skrip sebelumnya menghapus akunnya. Fungsi `db()` di skrip uji memakai `execFileSync`, yang membekukan skrip selama query berjalan. Server menutup koneksi yang menganggur 5 detik, dan skrip yang sedang beku tidak mengetahuinya, sehingga request berikutnya memakai koneksi yang sudah mati. Ditiru dengan percobaan terpisah (server Express kecil dengan pengaturan bawaan, 6 kali tiap kondisi): beku 6,5 detik gagal 3 dari 6, semuanya `ECONNRESET`; beku 2 detik, menunggu biasa 2 detik, dan menunggu biasa 6,5 detik masing-masing berhasil 6 dari 6. Jadi kegagalannya tidak selalu muncul, sama seperti di skrip uji. Aplikasi dan skrip uji tidak diubah. Diulang sendiri 22.31–22.33: `navigasi` 7 dari 7 dan `perangkat` 10 dari 10; `lupa` lolos 17 dari 17 pada uji 22.17–22.31 |
| (2 Jan 2027 larut malam) `navigasi` berhenti setelah DUPL-10 no. 3 saat diulang 22.05–22.07: membuka ulang Home (`page.goto`) tidak selesai dalam 25 detik | Sama dengan kejadian 17.31–17.33. Sesudahnya teramati memori laptop yang bebas hanya 0,5 GB dari 7,4 GB dan halaman depan server web uji baru terjawab dalam 9,3 detik, jadi kemungkinan besar laptop kelebihan beban [PERLU DICEK]. Setelah server web uji dijalankan ulang, lolos 7 dari 7 (22.31–22.32) |
| (2 Jan 2027 23.31–23.32) DUPL-14 no. 15 gagal pada percobaan pertama: titik di lonceng tetap tampil setelah bahan dihapus | Pengingat Bayam memang sudah hilang. Karena tidak ada lagi bahan yang hampir kedaluwarsa, server membuat pengingat lain yang belum dibaca, "Don't forget to log your meals", sehingga titiknya benar tetap tampil. Skrip kini menyiapkan pengingat itu sebagai sudah dibaca; logika aplikasi tidak diubah. Diulang 23.35–23.36: 15 dari 15 lolos |

---

## 6. Pengujian yang Masih Gagal

| Kelas Uji | Butir Uji | Kesimpulan |
|---|---|---|
| Integrasi: DUPL-08 Target Hidrasi | Menutup form dengan menggeser ke bawah memakai mouse di browser, saat teks ikut terseleksi (DUPL-08 no. 22). Diuji ulang 21 Des: tetap gagal. Masih gagal pada semua uji 2 Jan 2027 sejak `BottomSheet` diubah di branch `weight-update`, terakhir pada uji 23.36–23.50 | Ditolak, hanya di web dengan mouse. Dengan sentuhan, form tertutup dengan benar (no. 21) |

Selain butir di atas, tidak ada butir uji fungsional yang masih gagal. Butir baru DUPL-01 no. 12–33 (OTP, aturan password, batas login gagal) semuanya lolos pada uji pertamanya, 1 Jan 2027. Butir baru DUPL-01 no. 34–60 (tombol Log In, Forgot Password, OTP login perangkat baru) semuanya lolos pada uji 1 Jan 2027 malam; kegagalan yang sempat muncul berasal dari skrip atau lingkungan uji (bagian 5.1). Butir baru DUPL-12 no. 1–12 (onboarding) semuanya lolos pada uji 2 Jan 2027 pagi, dan no. 13–17 (preferensi makanan, alergi, dan keyboard) pada uji 2 Jan 2027 larut malam. Butir baru DUPL-13 no. 1–12 (Send Feedback) semuanya lolos pada uji 2 Jan 2027 sore; kegagalan yang sempat muncul berasal dari skrip atau lingkungan uji (bagian 5.1). Butir baru DUPL-14 no. 1–24 (Notifikasi) semuanya lolos pada uji 2 Jan 2027 23.32–23.50, setelah bug no. 17 dan 18 diperbaiki. DUPL-07 no. 19, yang sebelumnya tercatat di sini, lolos sejak 1 Jan 2027 setelah bug no. 8 diperbaiki. DUPL-05 no. 10 dan 11, yang juga sebelumnya tercatat di sini, lolos di kedua percobaan uji 1 Jan 2027 petang, setelah perubahan chat AI `580a3b9` memperbaiki bug no. 11 dan 13. Pengujian unit (15 jalur white box dan 38 kasus uji kelas) semuanya lolos, juga saat diulang 25 Des.

---

## 7. Belum Diuji

| Butir | Alasan |
|---|---|
| Semua fitur di HP fisik atau emulator Android/iOS (rasa gestur geser, keyboard, penyimpanan sesi `expo-secure-store`, tampilan native) | Pengujian hanya dijalankan di versi web lewat Chrome. Pengguna sempat mencoba Chat AI di HP Android (laporan bug no. 10 dan percobaan setelah kuota reset), tetapi itu bukan pengujian terskrip |
| Pengujian unit untuk modul lain: white box hanya untuk `validasiLog`, uji kelas hanya untuk `Ingredient`. Belum ada untuk model server (`Kebutuhan_Nutrisi`, `Sistem_AI`), fungsi validasi route lain, dan komponen React (`@testing-library/react-native`) | Cakupan yang diminta satu fungsi dan satu kelas. Server belum punya framework tes |
| System test dan User Acceptance Test (bagian 2.3–2.4 template) | Tidak dikerjakan di sesi ini |
| Calendar: geser kartu untuk ganti bulan, panah ganti tanggal, warna titik status (goal met / partial), tanggal yang akan datang | Tes Calendar hanya membuka popup Menu Details |
| Calendar dan riwayat per tanggal: kasus data salah | Belum dibuat butir ujinya |
| Kartu progres Protein/Carbs/Fats di Meals dan ring di Home setelah mencatat makanan | Tidak ada butir yang memeriksa angkanya |
| Update Weight: memilih tanggal lain dan riwayat berat. Sejak 2 Jan 2027 tanggal dipilih dari deretan 12 minggu terakhir yang digeser ke samping (branch `weight-update`) | Yang diuji lewat layar hanya mengubah berat hari ini dengan ruler (DUPL-07 no. 23). Kelas `WeekRange` untuk deretan tanggal itu hanya diuji lewat Jest (file tes dari anggota tim, 4 kasus) |
| Perilaku baru pop up bawah (`BottomSheet`) dari branch `weight-update`: pop up Update Weight tidak bisa ditutup selama menyimpan dan tingginya mengikuti isi; pop up yang tertutup tidak lagi dirender | Tidak ada butir yang memeriksanya. Skrip uji yang membuka pop up tetap lolos pada uji 2 Jan malam, tetapi perilaku buka-tutupnya tidak diperiksa khusus. Geser ke bawah untuk menutup hanya diuji di web (DUPL-08 no. 21–22) |
| Health: tombol cepat +100 / +250 / +500 ml dan validasi kolom Log (1–2000 ml) | Tes hanya mencatat 350 ml lewat kolom Log |
| Food Preferences di Profile | Pop up-nya tidak diuji. Pilihan dan kolom yang sama hanya diuji lewat onboarding (DUPL-12 no. 13–15) |
| Personal Details: mengubah kolom selain Age, Gender, Diet Goal, dan Activity Level (nama, no HP, tinggi, berat, Calories Goal) lewat form di UI | Kolom-kolom itu hanya diuji lewat API `PUT /api/profile` dan tampilan nilainya (DUPL-07 no. 5) |
| Target kalori otomatis di halaman Meals dan Calendar, serta perubahan tinggi, usia, gender, atau Activity Level lewat form | Lewat layar hanya dicek Home (no. 23) dan Personal Details (no. 24). Meals dan Calendar memakai data `goal` yang sama, yang diuji lewat API (no. 20–22 dan 25–28) |
| Pilihan Gender di layar yang lebih sempit dari 390 px | Hanya dilihat di 390×844 |
| Send Feedback di HP: dialog sukses di atas halaman sebelumnya, keyboard, dan tombol back Android | Hanya diuji di web |
| Pilihan kategori dan rating lewat layar | Halaman Feedback belum punya pilihan itu (tampilannya sengaja belum diubah). Kategori dan rating hanya diuji lewat API (DUPL-13 no. 7–12) |
| Batas 1000 karakter di kolom teks halaman Feedback | Kolom teks punya `maxLength` 1000, tetapi yang diuji hanya batas di server lewat API (DUPL-13 no. 9–10) |
| Send Feedback saat sesi login sudah berakhir (401) atau server menjawab 500, misalnya database belum diberi migrasi 006 | Yang diuji hanya server tidak bisa dihubungi (DUPL-13 no. 4). Menurut kode, pada 401 sesi dihapus dan halaman Login muncul, sehingga teks yang sudah diketik ikut hilang |
| Batas jumlah feedback per pengguna (spam) | Server belum membatasinya |
| Ingredients: edit bahan, filter kategori, tanggal kedaluwarsa, validasi selain kategori | Lewat layar hanya tambah dan hapus yang diuji. Mengubah tanggal kedaluwarsa hanya diuji lewat API (DUPL-14 no. 14) |
| Validasi format nama dan email di form Register (UI) | Validasi password di layar sudah diuji (DUPL-01 no. 27); nama dan email hanya divalidasi, tidak ada butir ujinya |
| Pengiriman email OTP sungguhan oleh skrip uji, SMTP menolak login (misalnya App Password salah), dan email yang masuk folder Spam | Skrip uji menulis email ke folder (`EMAIL_FOLDER`). Jalur SMTP hanya dicek dengan server SMTP palsu lokal dan port SMTP tertutup. Pengiriman ke inbox sungguhan hanya dicoba pemilik proyek, untuk kode verifikasi email (lihat DUPL-01). Kode reset password dan kode login belum dicoba lewat SMTP sungguhan |
| Halaman kode OTP di HP (Verify Your Email, Verify It's You, Reset Password): keyboard angka, menempel kode, isi otomatis kode, dan penyimpanan token perangkat di `expo-secure-store` | Hanya diuji di web, tempat token perangkat disimpan di `localStorage` |
| Tebakan kode OTP yang dikirim bersamaan (paralel) | Kode server sudah mengambil jatah percobaan sebelum mencocokkan kode, tetapi belum diuji dengan request paralel |
| Ketukan berulang pada tombol Send Code, Reset Password, dan Verify | Hanya tombol Log In yang diuji diketuk 3 kali (DUPL-01 no. 34–35) |
| Resend Code lewat layar di halaman Reset Password dan Verify It's You, serta tautan "Back to Log In" di halaman Forgot Password, Reset Password, dan Verify It's You | Kirim ulang kode reset dan kode login hanya diuji lewat API (DUPL-01 no. 44 dan 58). "Back to Log In" hanya diuji di halaman Verify Your Email (no. 3) |
| Halaman Reset Password saat isinya lebih panjang dari layar | Di DUPL-01_39 (390×844, dua pesan error tampil), tautan "Back to Log In" berada di bawah batas layar. Apakah halamannya bisa digulir belum dicek, dan layar yang lebih kecil dari 390 px belum dicoba |
| Tanda tantangan login yang lewat 15 menit, dan token perangkat yang lewat 30 hari tanpa memundurkan waktu | Token perangkat kedaluwarsa hanya diuji dengan memundurkan `kedaluwarsa_pada` (DUPL-01 no. 56). Tantangan kedaluwarsa tidak diuji, karena waktunya ada di dalam tanda yang ditandatangani server dan tidak bisa dimundurkan dari database |
| Login akun `demo@example.com` dari perangkat baru | Alamat `@example.com` tidak bisa menerima email. Belum dicoba bagaimana kode login untuk akun demo didapat, misalnya dari isi email di terminal server saat SMTP tidak diisi |
| Login dari perangkat kedua kurang dari 60 detik setelah kode login terakhir dikirim | Kode baru belum dikirim karena jeda kirim ulang, jadi pengguna harus menunggu lalu menekan Resend. Lewat API teramati `berlakuDetik` 0 (bagian 5.1, 2 Jan pagi), tetapi tampilan halaman kodenya dalam keadaan ini belum diperiksa |
| Onboarding di HP: keyboard angka, isian Birthday, tombol back Android, perbaikan angka tinggi dan berat yang tampil dobel di Android (commit `8691b44` dari anggota tim), dan perbaikan kolom isian yang hilang saat keyboard terbuka di sebagian Android, misalnya Samsung A55 (commit `fa29f33` dari anggota tim) | Hanya diuji di web. Keyboard HP hanya ditiru dengan memendekkan layar browser (DUPL-12 no. 16–17), sedangkan hitungan ruang keyboard untuk Android (`keyboardSpace`) hanya diuji lewat Jest (4 kasus dari anggota tim) |
| Onboarding: salah satu dari dua penyimpanan gagal (misalnya preferensi tersimpan, tetapi profil gagal), Disliked Ingredients yang lebih dari 50 karakter, dan kembali ke langkah preferensi makanan setelah memilih | Yang diuji hanya semua request gagal (DUPL-12 no. 7) dan Allergens yang terlalu panjang (no. 14) |
| Chat AI menghindari alergi yang diisi lewat onboarding | Yang diperiksa hanya isi tabel `preferensi`; skrip `ai` tidak dijalankan pada uji 2 Jan larut malam |
| Onboarding: tujuan selain "Lose Weight", gender Female beserta rumus target perempuan, dan Activity Level yang sudah terisi | Skrip hanya memilih Lose Weight dan Male untuk akun yang belum punya Activity Level |
| Akun yang belum pernah memverifikasi email lalu memakai Forgot Password: langsung Home tanpa onboarding | Perilaku sesuai keputusan pemilik proyek (2 Jan 2027), tetapi belum ada butir ujinya |
| Chat: riwayat chat setelah halaman ditutup atau aplikasi dimuat ulang, dan tampilan pesan saat kuota AI habis (429) | Tombol Recipe sudah diuji (DUPL-05 no. 9–10). Timeout dan jawaban terpotong teramati (bug no. 10 dan 13), tetapi kuota habis hanya teramati di skrip diagnosis 23 Des, tidak lewat layar |
| Chat AI memakai makanan yang sudah dicatat hari ini, data tubuh dari profil, dan sumber target (ditambahkan di commit `580a3b9`) | Skrip `ai` hanya memeriksa kartu menu, tombol Recipe, dan target protein. Isi prompt, dan apakah jawaban AI memperhitungkan data itu, tidak diperiksa |
| Minta ulang ke model lain saat jawaban AI rusak atau terlalu lama (commit `580a3b9`) | Pada uji 1 Jan 2027 petang semua permintaan terjawab pada percobaan pertama, jadi jalur minta ulang tidak terpakai |
| Notifikasi di HP sungguhan: permintaan izin, bunyi pada jamnya, banner, angka di ikon aplikasi, berhenti setelah logout (bug no. 19), tidak tampil dua kali (bug no. 20), dan switch Notifications yang dimatikan lalu dinyalakan | Di web bagian ini tidak berjalan. Fungsi di `deviceNotifications.ts` hanya diuji lewat Jest dengan modul tiruan (18 kasus). Pemanggilannya saat logout, login, dan hapus bahan hanya diperiksa dengan membaca kode |
| Mengetuk banner notifikasi di HP, terutama saat aplikasi sedang tertutup | Yang diuji lewat Jest hanya pemilihan halaman tujuan. Dari membaca kode, ketukan baru didengarkan setelah sesi login dimuat, jadi ketukan yang membuka aplikasi dari keadaan tertutup mungkin tidak berpindah halaman [PERLU DICEK] |
| Ikon notifikasi Android di aplikasi yang sudah di-build | `app.json` memakai `assets/images/icon.png`, logo berwarna 756×152, padahal dokumentasi Expo meminta gambar 96×96 serba putih dengan latar transparan. Aplikasi belum pernah di-build di sesi ini |
| Notifikasi selain yang ada di DUPL-14: bahan yang kedaluwarsa dalam 2–3 hari atau sudah lewat sehari, "Breakfast picks are ready", dan "Daily calorie goal on track" | Skrip hanya memeriksa bahan yang kedaluwarsa besok dan hari ini, notifikasi minum, serta makan siang; "Dinner picks are ready" dan "Don't forget to log your meals" terlihat di screenshot |
| Halaman Notification dengan lebih dari 50 notifikasi, dan menarik layar untuk memuat ulang | Tidak ada butir yang memeriksanya. Server mengirim paling banyak 50 notifikasi |
| Splash screen saat aplikasi dibuka (`AppSplash`, dari branch `splash-screen`) | Tidak ada butir uji. Skrip uji hanya menunggu sampai halaman tujuan muncul |
| Kartu sukses ditutup dengan tombol back Android atau ketuk di luar kartu | Hanya tombol OK dan Cancel yang diuji |
| Token login kedaluwarsa (JWT expired) | Hanya token palsu yang diuji (DUPL-02 no. 6) |
| Performa, beban banyak pengguna, dan aksesibilitas | Tidak diuji |
| Tampilan awal halaman Meals, Health, Calendar, dan Home saat dibuat 13–17 Des | Saat dibuat hanya dicek dengan typecheck dan lint; tampilannya baru terlihat di tangkapan layar tes 20–21 Des |

---

## Lampiran

**Screenshot butir uji.** Ada 163 file di [docs/screenshots/](screenshots/), dengan keterangannya di [screenshots/daftar-screenshot.md](screenshots/daftar-screenshot.md). Semuanya diambil pada uji ulang 25 Des 10:18–10:36 pada kode `cffa5df`, menggantikan screenshot 21 Des. Pengecualian: enam screenshot DUPL-11 diambil ulang 25 Des 20.08–20.09 pada kode `7f5df1a`, setelah Gender ditambahkan. DUPL-07_19 diganti dan DUPL-07_23, DUPL-07_24, DUPL-07_24b ditambahkan dari uji 1 Jan 2027 (kode `98a957a`). Dari uji 1 Jan 2027 sore 16.47–16.49 (kode `c4aff35`), DUPL-01_02 dan _03 diganti karena alurnya berubah, dan 9 screenshot DUPL-01 baru (no. 12, 13, 14, 17, 18, 19, 27, 27b, 30) ditambahkan. Tujuh screenshot DUPL-01 lainnya juga diambil ulang saat itu, tetapi hasilnya sama persis (byte per byte) dengan screenshot 25 Des. Dari uji 1 Jan 2027 malam 19.08–19.12 (kode `561c54c`), 12 screenshot DUPL-01 baru (no. 34, 36–41, dan 51–55) ditambahkan. Screenshot DUPL-01 lama tidak diganti (lihat catatan uji 1 Jan 2027 malam di atas). Dari uji 2 Jan 2027 pagi 05.51–05.54 (kode `fce53fc`), 11 screenshot DUPL-12 ditambahkan, dan DUPL-01_02 serta _27b diganti karena alur Register berubah. Dari uji 2 Jan 2027 sore 17.30–17.31 (kode `36156ae`), 6 screenshot DUPL-13 ditambahkan; DUPL-13_02 dan _05 diganti lagi dari uji 18.10 (dialog sukses digambar ulang). Dari uji 2 Jan 2027 malam 18.22 (kode `c721c36`), DUPL-10_03 diganti, karena screenshot 25 Des menangkap layar "Bundling… app/feedback.tsx" sebelum halaman Feedback selesai dimuat. Dari uji 2 Jan 2027 larut malam 22.17–22.20 (kode `51a6732`), 14 screenshot DUPL-12 ditambahkan, dan delapan screenshot DUPL-12 lama (_01, _02, _04, _05, _07, _08, _10, _12a) diganti karena onboarding kini enam langkah. Dari uji 2 Jan 2027 23.33–23.49 (kode `6d5d6a3`), 6 screenshot DUPL-14 ditambahkan, dan DUPL-10_01 serta _01b diganti karena halaman Notification sekarang berisi notifikasi.

**Dokumen pengujian unit:**
- [whitebox.md](whitebox.md): white box `validasiLog()`, berisi flowgraph, V(G) = 15, dan 15 jalur independen.
- [unit-test.md](unit-test.md): pengujian kelas `Ingredient` dengan Jest (38 kasus, semuanya lolos), dengan output terminal di [unit-test-output.txt](unit-test-output.txt).

**Screenshot lama dari sesi 20–21 Des malam** (tidak dipakai di dokumen ini) masih ada di folder sementara `C:\Users\Muhammad Haiqal\AppData\Local\Temp\claude\c1bc9f346f900656\815a0e4b-435a-4c4a-a362-3b302b2ca164\scratchpad\pw\`. Satu-satunya yang tidak bisa diambil ulang adalah bukti bug no. 1 sebelum diperbaiki: `2-edit.png` (tab terpotong) dan `2-edit-360.png` (sesudah diperbaiki). Folder ini bisa terhapus, jadi salin dulu jika ingin dipakai.

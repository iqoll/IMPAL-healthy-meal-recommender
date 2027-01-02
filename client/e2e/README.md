# Uji UI (end-to-end)

Skrip ini membuka aplikasi versi web di Chrome dengan ukuran layar HP (390×844, sebagian 360×740 dan 360×640). Skrip lalu mengisi form, menekan tombol, dan menggeser item, kemudian memeriksa hasil di layar dan di database. Untuk tiap butir uji, skrip juga mengambil screenshot. Kode butirnya sama dengan `docs/log-uji.md` (misalnya `DUPL-04_02`).

## Persiapan (sekali)

1. `npm install` di folder `client/`. Ini memasang `playwright-core`; browser-nya memakai Google Chrome yang sudah ada di laptop.
2. Folder `server/` sudah `npm install` dan `server/.env` sudah terisi.

## Menjalankan

Nyalakan dulu tiga hal ini:

| Yang dijalankan | Perintah | Alamat default |
|---|---|---|
| MySQL/MariaDB | XAMPP Control Panel → Start MySQL | port di `server/.env` |
| Server API | `cd server && npm run dev`, dengan `EMAIL_FOLDER` (lihat di bawah) | http://localhost:5000 |
| Aplikasi web | `cd client && npx expo start --web` | http://localhost:8081 |

**Email OTP.** Fitur `auth`, `otp`, `lupa`, `perangkat`, dan `onboarding` membaca kode OTP dari email. Karena itu server harus menulis email ke folder, bukan mengirimnya: isi `EMAIL_FOLDER` di `server/.env` (misalnya `EMAIL_FOLDER=../client/e2e/hasil/email`, dihitung dari folder `server/`), atau nyalakan server dengan `EMAIL_FOLDER=... npm run dev`. Skrip uji otomatis membaca folder yang sama dari `server/.env`. Kalau diatur lewat variabel lingkungan, atur juga saat menjalankan skrip uji. Fitur lain tidak butuh ini, karena akun ujinya langsung ditandai terverifikasi dan diberi perangkat tepercaya di database (jadi login tidak meminta kode).

Lalu, dari folder `client/`:

```
npm run e2e -- --list          # daftar fitur
npm run e2e -- meals           # satu fitur
npm run e2e -- DUPL-08         # berdasarkan kode DUPL
npm run e2e -- meals target    # beberapa fitur
npm run e2e                    # semua fitur
npm run e2e -- meals --docs    # screenshot langsung menimpa docs/screenshots
```

| Fitur | Butir DUPL | Isi |
|---|---|---|
| `auth` | DUPL-01 | Registrasi, kode OTP di layar, login (butuh `EMAIL_FOLDER`) |
| `otp` | DUPL-01 no. 15–33 | Kirim ulang & kedaluwarsa kode OTP, batas salah, aturan password, batas login gagal (butuh `EMAIL_FOLDER`) |
| `lupa` | DUPL-01 no. 34–50 | Tombol Log In (loading, tidak dobel), Forgot Password dengan kode OTP (butuh `EMAIL_FOLDER`) |
| `perangkat` | DUPL-01 no. 51–60 | Kode OTP login dari perangkat baru, perangkat diingat 30 hari, dicabut saat reset password (butuh `EMAIL_FOLDER`) |
| `onboarding` | DUPL-12 | Onboarding akun baru setelah kode OTP: isi, Back, Skip, target kalori (butuh `EMAIL_FOLDER`) |
| `navigasi` | DUPL-10 | Lonceng (Notification), profil, Feedback, tab |
| `feedback` | DUPL-13 | Send Feedback tersimpan di tabel `feedback`, tombol diketuk dua kali, server mati (teks tetap ada), nilai tidak valid lewat API |
| `profil` | DUPL-11 | Personal Details: Age, Gender, Diet Goal, Activity Level (validasi, simpan, muat ulang, kosongkan) |
| `meals` | DUPL-03, 04, 06 | Catat, edit, hapus makanan; riwayat per tanggal & Calendar |
| `target` | DUPL-07, 08 | Target kalori & nutrisi, target hidrasi & catat minum |
| `otomatis` | DUPL-07 no. 20–28 | Target kalori otomatis dari profil (berat, tinggi, usia, gender, Activity Level), termasuk setelah Update Weight |
| `ai` | DUPL-05, DUPL-07 no. 12, 19 | Rekomendasi AI → Daily Meals. **Memanggil AI sungguhan** (perlu `OPENROUTER_API_KEY`, ±1–2 menit) |
| `ingredients` | DUPL-09 | Bahan makanan |
| `notifikasi` | DUPL-14 no. 1–15 | Halaman Notification: isi, filter, tandai dibaca, hapus, serta pengingat bahan yang diubah atau dihapus |
| `whitebox` | — | 15 jalur independen `validasiLog()` (`docs/whitebox.md`) lewat API |

## Hasil

- Di terminal tiap butir ditandai `OK` atau `BEDA`, lalu di akhir muncul ringkasan per fitur.
- Detailnya disimpan di `e2e/hasil/<fitur>.json`, screenshot di `e2e/hasil/screenshots/`. Folder `hasil/` tidak ikut di-commit.
- `BEDA` artinya hasil tidak sesuai harapan. Bisa karena bug, bisa juga karena tampilan sengaja diubah sehingga skripnya perlu disesuaikan. `DUPL-08_22` memang masih `BEDA`, karena itu bug yang sudah tercatat di `log-uji.md`.

## Data yang dipakai

- Skrip membuat **akun sementara** (`tes-…@example.com`) dan menghapusnya lagi setelah fitur selesai. Data akun lain tidak disentuh: skrip menolak menghapus email yang tidak berbentuk `tes-…@example.com`, sehingga akun demo yang juga memakai `@example.com` tetap aman.
- Database yang dipakai adalah database di `server/.env`. Kalau tidak ingin menyentuh database utama, jalankan server dan skrip dengan database lain, misalnya salinan di port 3307:

  ```
  # terminal server
  PORT=5055 DB_PORT=3307 EMAIL_FOLDER=../client/e2e/hasil/email npx tsx index.ts
  # terminal client
  EXPO_PUBLIC_API_URL=http://localhost:5055 npx expo start --web --port 8099
  # terminal uji
  E2E_APP=http://localhost:8099 E2E_API=http://localhost:5055 DB_PORT=3307 EMAIL_FOLDER=../client/e2e/hasil/email npm run e2e -- meals
  ```

  (Contoh di atas memakai sintaks Git Bash. Di PowerShell: `$env:DB_PORT=3307; npm run e2e -- meals`.)

## Variabel lingkungan

| Variabel | Default | Fungsi |
|---|---|---|
| `E2E_APP` | `http://localhost:8081` | Alamat aplikasi web |
| `E2E_API` | `http://localhost:5000` | Alamat server API (harus sama dengan yang dipakai aplikasi) |
| `E2E_SHOTS` | `e2e/hasil/screenshots` | Folder screenshot (`--docs` = `docs/screenshots`) |
| `DB_PORT`, `DB_HOST`, … | dari `server/.env` | Menimpa koneksi database untuk pemeriksaan data |
| `CHROME_PATH` | Chrome terpasang | Lokasi `chrome.exe` kalau tidak ditemukan otomatis |
| `E2E_SIMPAN_AKUN=1` | — | Akun sementara tidak dihapus (untuk melihat datanya) |
| `EMAIL_FOLDER` | dari `server/.env` | Folder email OTP yang ditulis server (harus sama dengan server) |

## Setelah memperbaiki UI

1. Jalankan fitur yang terdampak, misalnya `npm run e2e -- meals`. Tambahkan `auth` atau `navigasi` sebagai pengaman.
2. Kalau hasilnya sesuai, jalankan lagi dengan `--docs` untuk memperbarui screenshot di `docs/screenshots/`.
3. Perbarui baris butir yang diuji ulang di `docs/log-uji.md`.

Kalau tampilan sengaja diubah (teks tombol, placeholder, urutan elemen), sesuaikan pencarian elemen di `e2e/spesifikasi/<fitur>.js`. Fungsi bersama seperti `buka`, `shot`, `swipeLeft`, dan `akunBaru` ada di `e2e/lib/helper.js`.

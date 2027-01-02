/* global __dirname */
// Runner uji UI (end-to-end) per fitur. Cara pakai lengkap: e2e/README.md
//   npm run e2e                    semua fitur
//   npm run e2e -- meals           satu fitur
//   npm run e2e -- DUPL-04 auth    berdasarkan kode DUPL atau beberapa fitur sekaligus
//   npm run e2e -- meals --docs    screenshot langsung menimpa docs/screenshots
//   npm run e2e -- --list          daftar fitur
const path = require('path');

const FITUR = {
  auth: { dupl: ['DUPL-01'], ket: 'Registrasi, kode OTP di layar, login (butuh EMAIL_FOLDER)' },
  otp: { dupl: ['DUPL-01'], ket: 'Kode OTP, aturan password, batas login gagal (DUPL-01 no. 15-33, butuh EMAIL_FOLDER)' },
  lupa: { dupl: ['DUPL-01'], ket: 'Tombol Log In (loading), Forgot Password dengan kode OTP (DUPL-01 no. 34-50, butuh EMAIL_FOLDER)' },
  perangkat: { dupl: ['DUPL-01'], ket: 'Kode OTP login dari perangkat baru, perangkat diingat 30 hari (DUPL-01 no. 51-60, butuh EMAIL_FOLDER)' },
  onboarding: { dupl: ['DUPL-12'], ket: 'Onboarding akun baru setelah kode OTP (butuh EMAIL_FOLDER)' },
  navigasi: { dupl: ['DUPL-10'], ket: 'Navigasi header, profil, tab' },
  feedback: { dupl: ['DUPL-13'], ket: 'Send Feedback: tersimpan di tabel feedback, server mati, nilai tidak valid (API)' },
  profil: { dupl: ['DUPL-11'], ket: 'Personal Details: Age, Gender, Diet Goal, Activity Level' },
  meals: { dupl: ['DUPL-03', 'DUPL-04', 'DUPL-06'], ket: 'Catat, edit, hapus makanan; riwayat & Calendar' },
  target: { dupl: ['DUPL-07', 'DUPL-08'], ket: 'Target kalori & nutrisi, target hidrasi' },
  otomatis: { dupl: ['DUPL-07'], ket: 'Target kalori otomatis dari profil (DUPL-07 no. 20-28)' },
  ai: { dupl: ['DUPL-05'], ket: 'Rekomendasi AI -> Daily Meals, + DUPL-07 no. 12 dan 19 (memakai AI sungguhan)' },
  ingredients: { dupl: ['DUPL-09'], ket: 'Bahan makanan' },
  notifikasi: { dupl: ['DUPL-14'], ket: 'Notifikasi: pengingat makan, minum air, kedaluwarsa, filter & tandai dibaca' },
  whitebox: { dupl: [], ket: '15 jalur independen validasiLog() lewat API' },
};

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);

if (flag('--list') || flag('--help')) {
  console.log('Fitur yang tersedia:\n');
  for (const [n, f] of Object.entries(FITUR)) console.log(`  ${n.padEnd(12)} ${(f.dupl.join(', ') || '-').padEnd(26)} ${f.ket}`);
  console.log('\nContoh: npm run e2e -- meals   |   npm run e2e -- DUPL-08   |   npm run e2e -- meals --docs');
  process.exit(0);
}
if (flag('--docs')) process.env.E2E_SHOTS = path.resolve(__dirname, '../../docs/screenshots');

// Nama fitur atau kode DUPL -> daftar fitur yang dijalankan
const pilihan = args.filter((a) => !a.startsWith('--'));
const dipilih = new Set();
for (const a of pilihan) {
  const k = a.toLowerCase();
  if (FITUR[k]) { dipilih.add(k); continue; }
  const kode = a.toUpperCase().replace(/^DUPL-?(\d+).*$/, (_, n) => 'DUPL-' + n.padStart(2, '0'));
  const cocok = Object.keys(FITUR).filter((n) => FITUR[n].dupl.includes(kode));
  if (!cocok.length) { console.error(`Fitur atau kode "${a}" tidak dikenal. Lihat: npm run e2e -- --list`); process.exit(2); }
  cocok.forEach((n) => dipilih.add(n));
}
const jalankan = dipilih.size ? [...dipilih] : Object.keys(FITUR);

const h = require('./lib/helper');

async function cekServer(nama, url) {
  try { await fetch(url, { signal: AbortSignal.timeout(15000) }); }
  catch {
    console.error(`${nama} tidak bisa dihubungi di ${url}. Jalankan dulu (lihat e2e/README.md), atau atur alamatnya lewat variabel lingkungan.`);
    process.exit(2);
  }
}

(async () => {
  await cekServer('Server API (E2E_API)', h.API);
  await cekServer('Aplikasi web Expo (E2E_APP)', h.APP);
  console.log(`Aplikasi: ${h.APP} | API: ${h.API} | Screenshot: ${h.SHOTS}\n`);

  const ringkasan = [];
  for (const nama of jalankan) {
    console.log(`== ${nama} (${FITUR[nama].dupl.join(', ') || FITUR[nama].ket})`);
    h.mulai();
    const t0 = Date.now();
    let error = '';
    try {
      await require(`./spesifikasi/${nama}`)(h);
    } catch (e) {
      error = e.message.split('\n')[0].slice(0, 300);
      console.log('  ERROR', error);
    }
    const hasil = await h.selesai({ simpanAkun: process.env.E2E_SIMPAN_AKUN === '1' });
    h.simpanJson(`${nama}.json`, { fitur: nama, waktu: new Date().toISOString(), error: error || null, hasil });
    ringkasan.push({ nama, ok: hasil.filter((x) => x.lolos).length, beda: hasil.filter((x) => !x.lolos).map((x) => x.kode), error, detik: Math.round((Date.now() - t0) / 1000) });
    console.log('');
  }

  console.log('Ringkasan:');
  for (const r of ringkasan) {
    console.log(`  ${r.nama.padEnd(12)} OK ${String(r.ok).padStart(2)}  BEDA ${String(r.beda.length).padStart(2)}  ${String(r.detik).padStart(4)} dtk` +
      (r.beda.length ? `  (${r.beda.join(', ')})` : '') + (r.error ? `  ERROR: ${r.error}` : ''));
  }
  console.log(`\nHasil lengkap: e2e/hasil/<fitur>.json`);
  process.exit(ringkasan.some((r) => r.beda.length || r.error) ? 1 : 0);
})();

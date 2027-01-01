// DUPL-01 no. 51-60: kode OTP login dari perangkat baru. Password benar dari perangkat yang belum
// dikenal -> kode login dikirim ke email; kode benar -> perangkat diingat 30 hari.
// Kode OTP dibaca dari EMAIL_FOLDER. Supaya tidak perlu menunggu jeda kirim ulang 60 detik,
// kolom waktu kode di database dimundurkan.
const crypto = require('crypto');

module.exports = async (h) => {
  const PW = 'Password123', PW_BARU = 'PasswordBaru#1';
  const PESAN = 'Login dari perangkat baru. Masukkan kode yang dikirim ke email kamu.';
  const HABIS = 'Sesi login sudah habis. Silakan login ulang.';
  const login = (email, password = PW, perangkat) => h.api('POST', '/api/auth/login', { email, password, perangkat });
  const verifLogin = (tantangan, kode) => h.api('POST', '/api/auth/login/verify', { tantangan, kode });
  const resendLogin = (tantangan) => h.api('POST', '/api/auth/login/resend', { tantangan });
  const id = (email) => h.db(`select id_pengguna id from pengguna where email='${email}'`)[0]?.id;
  const kodeLogin = (email) => h.db(`select * from kode_otp where id_pengguna=${id(email)} and tujuan='login' order by id_kode desc limit 1`)[0];
  const mundurkan = (email, detik) => h.db(`update kode_otp set dibuat_pada = dibuat_pada - interval ${detik} second where id_pengguna=${id(email)} and tujuan='login'`);
  const jumlahPerangkat = (email) => h.db(`select count(*) n from perangkat_tepercaya where id_pengguna=${id(email)}`)[0].n;
  const sesiBrowser = (p) => p.evaluate(() => localStorage.getItem('maseh.session'));
  const lain = (kode) => String((Number(kode) + 1) % 1e6).padStart(6, '0');
  const perlu = (r) => r.status === 403 && r.json?.code === 'PERLU_KODE_LOGIN';
  const j = (r) => `${r.status} ${r.json?.code ?? ''} ${r.json?.message ?? ''}`.replace(/ +/g, ' ');
  const HEX64 = /^[0-9a-f]{64}$/;

  // ================= Lewat layar =================
  const E = 'tes-perangkat-1@example.com';
  const { perangkat: pE } = await h.akunBaru(E, 'Tes Perangkat'); // perangkat lain milik E (bukan browser ini)
  const n0 = h.jumlahEmail(E);
  let s = await h.buka(); let { p, T, P, L, wait } = s;
  await p.goto(h.APP + '/login', { timeout: 200000 }); await T('Welcome back').waitFor({ timeout: 180000 }); await wait(800);
  await P('e.g janedoe@gmail.com').fill(E); await P('****************').fill(PW); await T('Log In').last().click();
  // Halaman kode bisa di-bundle ulang oleh Metro saat pertama kali dibuka (mode development)
  await T("Verify It's You").waitFor({ timeout: 120000 }); await wait(1200);
  const o51 = await h.kodeOtp(E, { setelah: n0 });
  const b51 = await s.body(), url51 = decodeURIComponent(p.url());
  h.ok('DUPL-01_51', 'browser baru, password benar -> halaman "Verify It\'s You", email kode login terkirim, belum masuk',
    url51.includes('/verify-email') && url51.includes('tujuan=login') && !/tantangan|eyJ/.test(url51) &&
      b51.includes("You're logging in from a new device.") && b51.includes(E) && b51.includes(PESAN) &&
      /Code expires in (10:00|9:5\d)/.test(b51) && /Resend in (1:00|0:5\d)/.test(b51) &&
      /^Kode login MASEH: \d{6}$/.test(o51.email.subjek) && /dari perangkat baru/.test(o51.email.teks) && /ganti password/.test(o51.email.teks) &&
      o51.jumlah === n0 + 1 && (await sesiBrowser(p)) === null,
    `url ${p.url().replace(h.APP, '')} | tanda tantangan di URL: ${/tantangan|eyJ/.test(url51)} | subjek "${o51.email.subjek}" | email baru: ${o51.jumlah - n0} | sesi tersimpan: ${(await sesiBrowser(p)) !== null}`);
  await s.shot('DUPL-01_51');

  await L('Verification code').fill(lain(o51.kode)); await wait(1500);
  const b52 = await s.body();
  h.ok('DUPL-01_52', 'kode login salah -> pesan sisa percobaan, kotak kode dikosongkan, tetap di halaman kode',
    b52.includes('Kode salah. Sisa 4 percobaan.') && await L('Verification code').inputValue() === '' &&
      p.url().includes('/verify-email') && (await sesiBrowser(p)) === null,
    `pesan: "${(b52.match(/Kode salah[^.]*\.[^.]*\./) || [''])[0]}" | kotak kode kosong: ${await L('Verification code').inputValue() === ''} | url ${p.url().replace(h.APP, '')}`);
  await s.shot('DUPL-01_52');

  await L('Verification code').fill(o51.kode);
  await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1200);
  const token53 = (await s.perangkatTersimpan())[E];
  const baris53 = HEX64.test(token53 ?? '') ? h.db(`select timestampdiff(hour, dibuat_pada, kedaluwarsa_pada) jam,
      (select count(*) from perangkat_tepercaya where token_hash='${token53}') mentah
    from perangkat_tepercaya where token_hash=sha2('${token53}', 256)`) : [];
  h.ok('DUPL-01_53', 'kode benar -> masuk Home; browser menyimpan token perangkat, database hanya menyimpan hash-nya, berlaku 30 hari',
    (await s.body()).includes('Tes Perangkat') && HEX64.test(token53 ?? '') && baris53.length === 1 &&
      Number(baris53[0].jam) === 720 && Number(baris53[0].mentah) === 0 && !!kodeLogin(E).dipakai_pada && jumlahPerangkat(E) === 2,
    `url ${p.url().replace(h.APP, '')} | token tersimpan: ${HEX64.test(token53 ?? '')} | baris di database: ${baris53.length}, berlaku ${baris53[0]?.jam} jam, token asli tersimpan: ${Number(baris53[0]?.mentah) > 0} | perangkat E: ${jumlahPerangkat(E)}`);
  await s.shot('DUPL-01_53');

  // Logout lewat Profile, lalu login lagi dari browser yang sama
  await p.goto(h.APP + '/profile', { timeout: 200000 }); await T('Log out').first().waitFor({ timeout: 150000 }); await wait(800);
  s.dlg = ''; await T('Log out').first().click();
  await T('Welcome back').waitFor({ timeout: 30000 }); await wait(800);
  const dlg54 = s.dlg, token54 = (await s.perangkatTersimpan())[E];
  const n54 = h.jumlahEmail(E), verif54 = s.hit['POST /api/auth/login/verify'] || 0;
  await P('e.g janedoe@gmail.com').fill(E); await P('****************').fill(PW); await T('Log In').last().click();
  await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1000);
  h.ok('DUPL-01_54', 'logout lalu login lagi dari browser yang sama -> langsung Home, tanpa kode dan tanpa email baru',
    /Log out from your account\?/.test(dlg54) && token54 === token53 && (await s.body()).includes('Tes Perangkat') &&
      h.jumlahEmail(E) === n54 && (s.hit['POST /api/auth/login/verify'] || 0) === verif54,
    `dialog logout: "${dlg54}" | token perangkat masih ada setelah logout: ${token54 === token53} | url ${p.url().replace(h.APP, '')} | email baru: ${h.jumlahEmail(E) - n54}`);
  await s.shot('DUPL-01_54');
  await s.b.close();

  // Browser baru lagi: halaman kode dimuat ulang -> tanda tantangan (hanya di memori) hilang
  s = await h.buka(); ({ p, T, P, L, wait } = s);
  // Jeda kirim ulang 60 detik sejak kode no. 51 dilewati, supaya login ini mengirim kode baru
  // (tanpa ini, hasilnya bergantung pada lama langkah 51-54)
  mundurkan(E, 61);
  const n55 = h.jumlahEmail(E);
  await p.goto(h.APP + '/login', { timeout: 200000 }); await T('Welcome back').waitFor({ timeout: 180000 }); await wait(800);
  await P('e.g janedoe@gmail.com').fill(E); await P('****************').fill(PW); await T('Log In').last().click();
  await T("Verify It's You").waitFor({ timeout: 120000 }); await wait(800);
  const di55 = p.url().includes('/verify-email');
  await p.reload(); await T('Welcome back').waitFor({ timeout: 120000 }); await wait(1000);
  const isi55 = await P('e.g janedoe@gmail.com').inputValue();
  h.ok('DUPL-01_55', 'halaman kode login dimuat ulang -> kembali ke Login dengan email terisi, belum masuk',
    di55 && p.url().includes('/login') && isi55 === E && (await sesiBrowser(p)) === null && h.jumlahEmail(E) === n55 + 1,
    `sebelum dimuat ulang di halaman kode: ${di55} | sesudah: ${p.url().replace(h.APP, '')} | email terisi: ${isi55} | email kode login baru: ${h.jumlahEmail(E) - n55}`);
  await s.shot('DUPL-01_55');
  await s.b.close();

  // ================= Lewat API =================
  const F = 'tes-perangkat-2@example.com';
  const { perangkat: pF } = await h.akunBaru(F, 'Tes Perangkat Dua');
  const n56 = h.jumlahEmail(E);
  const acak = crypto.randomBytes(32).toString('hex');
  const hash53 = h.db(`select token_hash h from perangkat_tepercaya where token_hash=sha2('${token53}', 256)`)[0]?.h;
  h.db(`update perangkat_tepercaya set kedaluwarsa_pada = now() - interval 1 second where token_hash=sha2('${token53}', 256)`);
  const r56 = {
    tanpa: await login(E), acak: await login(E, PW, acak), milikF: await login(E, PW, pF), hash: await login(E, PW, hash53),
    rusak: await login(E, PW, 'abc'), kedaluwarsa: await login(E, PW, token53), valid: await login(E, PW, pE),
  };
  const ditolak56 = ['tanpa', 'acak', 'milikF', 'hash', 'rusak', 'kedaluwarsa'];
  h.ok('DUPL-01_56', 'token perangkat kosong/acak/milik akun lain/hash dari database/format salah/kedaluwarsa -> tetap minta kode login (kode aktif dipakai lagi); token aktif -> 200',
    ditolak56.every((k) => perlu(r56[k]) && r56[k].json.message === PESAN && r56[k].json.email === E && !!r56[k].json.tantangan &&
      r56[k].json.berlakuDetik > 0 && r56[k].json.berlakuDetik < 600 && !r56[k].json.token) &&
      r56.valid.status === 200 && !!r56.valid.json.token && !r56.valid.json.perangkat && h.jumlahEmail(E) === n56,
    `${ditolak56.map((k) => `${k}: ${r56[k].status} ${r56[k].json.code}, berlaku ${r56[k].json.berlakuDetik}`).join(' | ')} | token aktif: ${r56.valid.status} | email baru: ${h.jumlahEmail(E) - n56}`);

  const n57 = h.jumlahEmail(E);
  const r57a = await login(E, 'Salah12345');
  const t57 = r56.acak.json.tantangan, sesi57 = r56.valid.json.token;
  const rusak57 = t57.slice(0, -3) + (t57.endsWith('AAA') ? 'BBB' : 'AAA');
  const kode57 = (await h.kodeOtp(E, { setelah: n57 - 1 })).kode; // kode login aktif (dari DUPL-01_55)
  const tolak57 = {
    resendTanpa: await resendLogin(undefined), resendRusak: await resendLogin(rusak57), resendSesi: await resendLogin(sesi57),
    verifSesi: await verifLogin(sesi57, kode57), verifRusak: await verifLogin(rusak57, kode57),
  };
  const bearer57 = await h.api('GET', '/api/profile', undefined, t57);
  const belumDipakai57 = !kodeLogin(E).dipakai_pada && Number(kodeLogin(E).percobaan_gagal) === 0;
  const r57b = await verifLogin(t57, kode57);
  h.ok('DUPL-01_57', 'password salah -> 401 tanpa email kode; tanda tantangan kosong/diubah/token sesi ditolak 401; tantangan tidak bisa jadi token sesi',
    r57a.status === 401 && h.jumlahEmail(E) === n57 &&
      Object.values(tolak57).every((r) => r.status === 401 && r.json.code === 'TANTANGAN_TIDAK_BERLAKU' && r.json.message === HABIS) &&
      bearer57.status === 401 && belumDipakai57 && r57b.status === 200 && !!r57b.json.token && HEX64.test(r57b.json.perangkat ?? ''),
    `password salah: ${j(r57a)}, email baru ${h.jumlahEmail(E) - n57} | ${Object.entries(tolak57).map(([k, r]) => `${k}: ${r.status} ${r.json.code}`).join(' | ')} | tantangan sebagai Bearer: ${bearer57.status} | kode belum terpakai: ${belumDipakai57} | tantangan asli + kode: ${r57b.status}`);

  const nF = h.jumlahEmail(F);
  const r58a = await login(F); const o58a = await h.kodeOtp(F, { setelah: nF });
  const tF = r58a.json.tantangan;
  const r58b = await resendLogin(tF);
  mundurkan(F, 61);
  const r58c = await resendLogin(tF); const o58c = await h.kodeOtp(F, { setelah: nF + 1 });
  const r58d = await verifLogin(tF, o58a.kode), r58e = await verifLogin(tF, o58c.kode), r58f = await verifLogin(tF, o58c.kode);
  const r58g = await login(F, PW, r58e.json.perangkat);
  h.ok('DUPL-01_58', 'kirim ulang kode login: ditolak sebelum 60 detik, sesudahnya kode baru; kode lama salah, kode baru masuk, kode terpakai ditolak',
    perlu(r58a) && r58a.json.berlakuDetik === 600 && r58a.json.kirimUlangDetik === 60 && /^Kode login MASEH: \d{6}$/.test(o58a.email.subjek) &&
      r58b.status === 429 && /^Tunggu \d+ detik sebelum meminta kode baru\.$/.test(r58b.json.message) &&
      r58c.status === 200 && r58c.json.message === 'Kode baru sudah dikirim ke email kamu.' && o58c.jumlah === nF + 2 && o58c.kode !== o58a.kode &&
      r58d.status === 400 && r58d.json.message === 'Kode salah. Sisa 4 percobaan.' &&
      r58e.status === 200 && !!r58e.json.token && r58e.json.user?.email === F && HEX64.test(r58e.json.perangkat ?? '') &&
      r58f.status === 400 && r58f.json.message === 'Kode tidak berlaku lagi. Minta kode baru.' && r58g.status === 200,
    `login: ${r58a.status} ${r58a.json.code} | kirim ulang langsung: ${j(r58b)} | setelah 60 detik: ${j(r58c)}, email ${o58c.jumlah - nF} | kode lama: ${j(r58d)} | kode baru: ${r58e.status} | dipakai lagi: ${j(r58f)} | login dengan token baru: ${r58g.status}`);

  const G = 'tes-perangkat-3@example.com';
  h.catatAkun(G);
  const r59a = await h.api('POST', '/api/auth/register', { nama: 'Tes Perangkat Tiga', email: G, password: PW });
  const o59 = await h.kodeOtp(G);
  const r59b = await h.api('POST', '/api/auth/otp/verify', { email: G, kode: o59.kode });
  const r59c = await login(G, PW, r59b.json.perangkat), r59d = await login(G, PW);
  h.ok('DUPL-01_59', 'verifikasi email saat daftar juga mengingat perangkat -> login berikutnya dari perangkat itu tanpa kode login',
    r59a.status === 201 && r59b.status === 200 && !!r59b.json.token && HEX64.test(r59b.json.perangkat ?? '') && r59c.status === 200 && perlu(r59d),
    `daftar: ${r59a.status} | verifikasi: ${r59b.status}, token perangkat ${HEX64.test(r59b.json.perangkat ?? '') ? 'ada' : 'tidak ada'} | login dengan token: ${r59c.status} | tanpa token: ${r59d.status} ${r59d.json.code}`);

  const nF60 = h.jumlahEmail(F), sebelum60 = jumlahPerangkat(F);
  await h.api('POST', '/api/auth/password/forgot', { email: F }); const o60 = await h.kodeOtp(F, { setelah: nF60 });
  const r60a = await h.api('POST', '/api/auth/password/reset', { email: F, kode: o60.kode, password: PW_BARU });
  const sesudah60 = jumlahPerangkat(F);
  const r60b = await login(F, PW_BARU, pF), r60c = await login(F, PW_BARU, r58e.json.perangkat), r60d = await login(F, PW_BARU, r60a.json.perangkat);
  h.ok('DUPL-01_60', 'reset password -> semua perangkat lama harus memasukkan kode login lagi; perangkat yang mereset tetap dipercaya',
    sebelum60 === 2 && r60a.status === 200 && HEX64.test(r60a.json.perangkat ?? '') && sesudah60 === 1 && perlu(r60b) && perlu(r60c) && r60d.status === 200,
    `perangkat sebelum reset: ${sebelum60}, sesudah: ${sesudah60} | reset: ${r60a.status} | perangkat lama 1: ${r60b.status} ${r60b.json.code} | perangkat lama 2: ${r60c.status} ${r60c.json.code} | perangkat yang mereset: ${r60d.status}`);
};

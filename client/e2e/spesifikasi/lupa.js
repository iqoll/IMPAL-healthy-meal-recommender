// DUPL-01 no. 34-50: tombol Log In (loading, tidak bisa ditekan berkali-kali) dan Forgot Password
// dengan kode OTP. Kode OTP dibaca dari EMAIL_FOLDER. Supaya tidak perlu menunggu 1-10 menit,
// kolom waktu kode di database dimundurkan (jeda kirim ulang, kedaluwarsa).
module.exports = async (h) => {
  const PW = 'Password123', PW_BARU = 'PasswordBaru#1';
  const PESAN = 'Kalau email ini terdaftar, kode reset password sudah dikirim ke email tersebut.';
  const PESAN_BARU = 'Kalau email ini terdaftar, kode baru sudah dikirim ke email tersebut.';
  const forgot = (email) => h.api('POST', '/api/auth/password/forgot', { email });
  const resend = (email) => h.api('POST', '/api/auth/password/resend', { email });
  const reset = (email, kode, password = PW_BARU) => h.api('POST', '/api/auth/password/reset', { email, kode, password });
  // perangkat = token perangkat tepercaya; tanpa token, login benar meminta kode login (403 PERLU_KODE_LOGIN)
  const login = (email, password = PW, perangkat) => h.api('POST', '/api/auth/login', { email, password, perangkat });
  const id = (email) => h.db(`select id_pengguna id from pengguna where email='${email}'`)[0]?.id;
  const kodeReset = (email) => h.db(`select * from kode_otp where id_pengguna=${id(email)} and tujuan='reset_password' order by id_kode desc limit 1`)[0];
  const mundurkan = (email, detik) => h.db(`update kode_otp set dibuat_pada = dibuat_pada - interval ${detik} second where id_pengguna=${id(email)} and tujuan='reset_password'`);
  const hashPw = (email) => h.db(`select password_hash h from pengguna where email='${email}'`)[0]?.h;
  const lain = (kode) => String((Number(kode) + 1) % 1e6).padStart(6, '0');
  const j = (r) => `${r.status} ${r.json?.message ?? ''}`;

  // ================= Tombol Log In =================
  const E = 'tes-reset-1@example.com';
  const { perangkat: pE } = await h.akunBaru(E, 'Tes Reset');
  let s = await h.buka({ perangkat: { [E]: pE } }); let { p, T, L, wait } = s;
  let jumlahDialog = 0; p.on('dialog', () => { jumlahDialog++; });
  await p.goto(h.APP + '/login', { timeout: 200000 }); await T('Welcome back').waitFor({ timeout: 180000 }); await wait(800);
  const tombolLogin = p.getByRole('button', { name: 'Log In' });
  // Tiga ketukan: dua langsung berturut-turut (sebelum layar sempat diperbarui), satu lagi 150 ms kemudian
  const ketuk3 = async () => {
    const b = await tombolLogin.boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await p.mouse.click(x, y); await p.mouse.click(x, y); await wait(150); await p.mouse.click(x, y);
  };
  s.delay = 1500; s.delayOn = (m, u) => m === 'POST' && u.endsWith('/api/auth/login');

  // Password salah: tetap satu request dan satu dialog, lalu tombol kembali normal
  await s.P('e.g janedoe@gmail.com').fill(E); await s.P('****************').fill('Salah12345');
  s.dlg = ''; jumlahDialog = 0;
  await ketuk3(); await wait(2500);
  const kirim35 = s.hit['POST /api/auth/login'] || 0;
  const normal35 = await T('Log In').count() === 1 && await tombolLogin.getAttribute('aria-disabled') !== 'true';
  h.ok('DUPL-01_35', 'password salah, Log In diketuk 3 kali -> 1 request, 1 dialog, tombol kembali bisa ditekan',
    kirim35 === 1 && jumlahDialog === 1 && /Gagal Login/.test(s.dlg) && normal35,
    `request login: ${kirim35} | dialog: ${jumlahDialog} "${s.dlg.replace(/\n/g, ' / ')}" | tombol normal lagi: ${normal35}`);

  // Password benar: spinner selama request berjalan, tombol nonaktif, lalu masuk Home
  await s.P('****************').fill(PW);
  await ketuk3(); await wait(300);
  const spinner = await s.V(p.locator('[role=progressbar]')).count();
  const nonaktif = await tombolLogin.getAttribute('aria-disabled');
  const teksSaatLoading = await T('Log In').count();
  await s.shot('DUPL-01_34');
  await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1000);
  const kirim34 = (s.hit['POST /api/auth/login'] || 0) - kirim35;
  h.ok('DUPL-01_34', 'Log In diketuk 3 kali -> spinner, tombol nonaktif, hanya 1 request, lalu masuk Home',
    spinner >= 1 && nonaktif === 'true' && teksSaatLoading === 0 && kirim34 === 1 && (await s.body()).includes('Tes Reset'),
    `spinner: ${spinner} | aria-disabled: ${nonaktif} | teks "Log In" saat loading: ${teksSaatLoading} | request login: ${kirim34} | url ${p.url()}`);
  await s.b.close();

  // ================= Forgot Password lewat layar =================
  s = await h.buka(); ({ p, T, L, wait } = s);
  await p.goto(h.APP + '/login', { timeout: 200000 }); await T('Welcome back').waitFor({ timeout: 180000 }); await wait(800);
  await s.P('e.g janedoe@gmail.com').fill(E);
  await T('Forgot password?').click(); await T('Forgot Password').waitFor(); await wait(600);
  const isi36 = await L('Email Address').inputValue();
  h.ok('DUPL-01_36', 'Forgot password? di Login -> halaman Forgot Password, email ikut terisi',
    p.url().includes('/forgot-password') && isi36 === E, `url ${p.url()} | email: ${isi36}`);
  await s.shot('DUPL-01_36');

  await L('Email Address').fill('bukan-email'); await p.getByRole('button', { name: 'Send Code' }).click(); await wait(600);
  const b37 = await s.body(), kirim37 = s.hit['POST /api/auth/password/forgot'] || 0;
  h.ok('DUPL-01_37', 'email tidak valid -> pesan di bawah kolom, tidak ada request',
    b37.includes('Format email tidak valid. Contoh: nama@email.com') && kirim37 === 0, `pesan tampil: ${b37.includes('Format email tidak valid')} | request: ${kirim37}`);
  await s.shot('DUPL-01_37');

  const n0 = h.jumlahEmail(E); // email verifikasi dari akunBaru
  const hashLama = hashPw(E);
  await L('Email Address').fill(E); await p.getByRole('button', { name: 'Send Code' }).click();
  // Halaman baru di-bundle Metro saat pertama kali dibuka (mode development), jadi tunggu sampai tampil
  await p.waitForURL(/reset-password/, { timeout: 30000 });
  await p.getByRole('button', { name: 'Reset Password' }).waitFor({ timeout: 120000 }); await wait(1200);
  const o38 = await h.kodeOtp(E, { setelah: n0 });
  const b38 = await s.body();
  h.ok('DUPL-01_38', 'Send Code -> halaman Reset Password, email kode reset password terkirim',
    b38.includes(E) && b38.includes(PESAN) && /Code expires in (10:00|9:5\d)/.test(b38) && /Resend in (1:00|0:5\d)/.test(b38) &&
      /^Kode reset password MASEH: \d{6}$/.test(o38.email.subjek) && /tidak meminta reset password/.test(o38.email.teks) && o38.jumlah === n0 + 1,
    `url ${p.url()} | "${(b38.match(/Code expires in \d+:\d\d/) || [''])[0]}", "${(b38.match(/Resend in \d:\d\d/) || [''])[0]}" | subjek "${o38.email.subjek}" | email baru: ${o38.jumlah - n0}`);
  await s.shot('DUPL-01_38');

  const tombolReset = p.getByRole('button', { name: 'Reset Password' });
  await L('Verification code').fill(o38.kode);
  await L('New Password').fill('password1'); await L('Confirm New Password').fill('password2');
  await tombolReset.click(); await wait(600);
  const b39 = await s.body(), kirim39 = s.hit['POST /api/auth/password/reset'] || 0;
  h.ok('DUPL-01_39', 'password baru lemah dan konfirmasi tidak cocok -> ditolak di layar, kode tidak dikirim',
    b39.includes('Password harus mengandung huruf besar.') && b39.includes('Password dan konfirmasi password tidak cocok.') && kirim39 === 0,
    `pesan huruf besar: ${b39.includes('Password harus mengandung huruf besar.')} | pesan tidak cocok: ${b39.includes('tidak cocok')} | request reset: ${kirim39}`);
  await s.shot('DUPL-01_39');

  await L('New Password').fill(PW_BARU); await L('Confirm New Password').fill(PW_BARU);
  await L('Verification code').fill(lain(o38.kode)); await tombolReset.click(); await wait(1500);
  const b40 = await s.body();
  h.ok('DUPL-01_40', 'kode salah -> pesan sisa percobaan, kotak kode dikosongkan, password belum berubah',
    b40.includes('Kode salah. Sisa 4 percobaan.') && await L('Verification code').inputValue() === '' && hashPw(E) === hashLama,
    `pesan: "${(b40.match(/Kode salah[^.]*\.[^.]*\./) || [''])[0]}" | kotak kode kosong: ${await L('Verification code').inputValue() === ''} | password di database berubah: ${hashPw(E) !== hashLama}`);
  await s.shot('DUPL-01_40');

  s.dlg = '';
  await L('Verification code').fill(o38.kode); await tombolReset.click();
  await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1200);
  const perangkat41 = (await s.perangkatTersimpan())[E];
  const lama41 = await login(E, PW), baru41 = await login(E, PW_BARU, perangkat41), lain41 = await login(E, PW_BARU, pE);
  h.ok('DUPL-01_41', 'kode benar + password baru -> "Password Diubah", langsung masuk Home; password lama tidak berlaku, perangkat lain harus memasukkan kode login lagi',
    /Password Diubah/.test(s.dlg) && /Password berhasil diubah\./.test(s.dlg) && (await s.body()).includes('Tes Reset') &&
      hashPw(E) !== hashLama && lama41.status === 401 && baru41.status === 200 && lain41.status === 403 && lain41.json.code === 'PERLU_KODE_LOGIN' &&
      !!kodeReset(E).dipakai_pada,
    `dialog: "${s.dlg.replace(/\n/g, ' / ')}" | url ${p.url()} | login password lama: ${lama41.status} | password baru di browser ini: ${baru41.status} | password baru dengan token perangkat sebelum reset: ${lain41.status} ${lain41.json.code}`);
  await s.shot('DUPL-01_41');
  await s.b.close();

  // ================= Forgot Password lewat API =================
  const B = 'tes-reset-2@example.com';
  const { perangkat: pB } = await h.akunBaru(B, 'Tes Reset Dua');
  const nB = h.jumlahEmail(B);
  const r43a = await forgot(B); const o43 = await h.kodeOtp(B, { setelah: nB });
  const r43b = await forgot(B);
  h.ok('DUPL-01_43', 'minta kode dua kali -> kode yang masih berlaku dipakai lagi, tidak ada email kedua',
    r43a.status === 200 && r43a.json.message === PESAN && r43a.json.berlakuDetik === 600 && r43a.json.kirimUlangDetik === 60 &&
      r43b.status === 200 && r43b.json.message === PESAN && r43b.json.berlakuDetik > 590 && r43b.json.berlakuDetik <= 600 && h.jumlahEmail(B) === nB + 1,
    `ke-1: ${j(r43a)}, berlaku ${r43a.json.berlakuDetik}, kirim ulang ${r43a.json.kirimUlangDetik} | ke-2: ${r43b.status}, berlaku ${r43b.json.berlakuDetik} | email reset: ${h.jumlahEmail(B) - nB}`);

  const X = 'tes-reset-x@example.com';
  h.catatAkun(X);
  const r42a = await forgot(X), r42b = await resend(X), r42c = await reset(X, '123456');
  h.ok('DUPL-01_42', 'email tidak terdaftar -> jawaban sama dengan email terdaftar, tidak ada email dikirim',
    r42a.status === 200 && r42a.json.message === r43a.json.message && r42a.json.berlakuDetik === 600 && r42a.json.kirimUlangDetik === 60 &&
      r42b.status === 200 && r42b.json.message === PESAN_BARU && r42c.status === 400 && r42c.json.message === 'Kode tidak berlaku lagi. Minta kode baru.' &&
      h.jumlahEmail(X) === 0 && !id(X),
    `minta kode: ${j(r42a)} | kirim ulang: ${j(r42b)} | reset: ${j(r42c)} | email: ${h.jumlahEmail(X)} | akun: ${id(X) ? 'ada' : 'tidak ada'}`);

  const r44a = await resend(B);
  mundurkan(B, 61);
  const r44b = await resend(B); const o44 = await h.kodeOtp(B, { setelah: nB + 1 });
  const r44c = await reset(B, o43.kode);
  h.ok('DUPL-01_44', 'kirim ulang sebelum 60 detik ditolak; sesudahnya kode baru dikirim dan kode lama tidak berlaku',
    r44a.status === 429 && /^Tunggu \d+ detik sebelum meminta kode baru\.$/.test(r44a.json.message) && r44b.status === 200 &&
      r44b.json.message === PESAN_BARU && o44.jumlah === nB + 2 && o44.kode !== o43.kode && r44c.status === 400 && r44c.json.message === 'Kode salah. Sisa 4 percobaan.',
    `langsung: ${j(r44a)} | setelah 60 detik: ${j(r44b)} | email reset: ${o44.jumlah - nB} | kode lama: ${j(r44c)}`);

  const coba45a = kodeReset(B).percobaan_gagal;
  const r45 = await reset(B, o44.kode, 'abc');
  const coba45b = kodeReset(B).percobaan_gagal;
  h.ok('DUPL-01_45', 'password baru tidak memenuhi aturan -> ditolak tanpa memakai jatah percobaan kode',
    r45.status === 400 && r45.json.field === 'password' && r45.json.message === 'Password harus minimal 8 karakter, serta mengandung huruf besar dan angka.' &&
      coba45a === coba45b && hashPw(B) !== null,
    `${j(r45)} | field ${r45.json.field} | percobaan gagal sebelum ${coba45a}, sesudah ${coba45b}`);

  h.db(`update kode_otp set kedaluwarsa_pada = now() - interval 1 second where id_kode=${kodeReset(B).id_kode}`);
  const r46 = await reset(B, o44.kode);
  h.ok('DUPL-01_46', 'kode kedaluwarsa ditolak, walaupun kodenya benar',
    r46.status === 410 && r46.json.message === 'Kode sudah kedaluwarsa. Minta kode baru.' && (await login(B, PW, pB)).status === 200,
    `${j(r46)} | login password lama masih berlaku`);

  mundurkan(B, 61);
  await resend(B); const o47 = await h.kodeOtp(B, { setelah: nB + 2 });
  const jawab47 = [];
  for (let i = 0; i < 5; i++) jawab47.push(await reset(B, lain(o47.kode)));
  const r47 = await reset(B, o47.kode);
  h.ok('DUPL-01_47', 'kode salah 5 kali -> kode itu tidak bisa dipakai lagi',
    jawab47.slice(0, 4).map((r) => r.json.message).join('|') ===
      'Kode salah. Sisa 4 percobaan.|Kode salah. Sisa 3 percobaan.|Kode salah. Sisa 2 percobaan.|Kode salah. Sisa 1 percobaan.' &&
      jawab47[4].status === 429 && jawab47[4].json.message === 'Kode salah 5 kali. Minta kode baru.' && r47.status === 429 && (await login(B, PW, pB)).status === 200,
    jawab47.map(j).join(' / ') + ` | kode benar sesudahnya: ${j(r47)}`);

  mundurkan(B, 61);
  await resend(B); const o48 = await h.kodeOtp(B, { setelah: nB + 3 });
  const r48a = await reset(B, o48.kode), r48b = await reset(B, o48.kode, 'PasswordLain#2');
  const lama48 = await login(B, PW), baru48 = await login(B, PW_BARU, r48a.json.perangkat);
  h.ok('DUPL-01_48', 'kode yang sudah dipakai tidak bisa dipakai lagi',
    r48a.status === 200 && !!r48a.json.token && r48b.status === 400 && r48b.json.message === 'Kode tidak berlaku lagi. Minta kode baru.' &&
      lama48.status === 401 && baru48.status === 200,
    `pertama: ${j(r48a)} token ${r48a.json.token ? 'ada' : 'tidak ada'} | kedua: ${j(r48b)} | login password lama: ${lama48.status}, baru: ${baru48.status}`);

  // Login yang sedang dikunci ikut dibuka setelah password direset
  const C = 'tes-reset-3@example.com';
  await h.akunBaru(C, 'Tes Reset Tiga');
  const gagal49 = [];
  for (let i = 0; i < 5; i++) gagal49.push(await login(C, 'Salah12345'));
  const nC = h.jumlahEmail(C);
  await forgot(C); const o49 = await h.kodeOtp(C, { setelah: nC });
  const r49 = await reset(C, o49.kode), login49 = await login(C, PW_BARU, r49.json.perangkat);
  const sisa49 = h.db(`select count(*) n from login_gagal where email='${C}'`)[0].n;
  h.ok('DUPL-01_49', 'akun yang login-nya dikunci -> reset password membuka kunci, password baru langsung bisa dipakai',
    gagal49[4].status === 429 && gagal49[4].json.code === 'LOGIN_DIKUNCI' && r49.status === 200 && login49.status === 200 && sisa49 === 0,
    `gagal ke-5: ${j(gagal49[4])} | reset: ${j(r49)} | login password baru: ${login49.status} | baris login_gagal: ${sisa49}`);

  // Akun yang emailnya belum diverifikasi: kode verifikasi tidak bisa dipakai untuk reset; kode reset ikut memverifikasi email
  const D = 'tes-reset-4@example.com';
  h.catatAkun(D);
  const reg50 = await h.api('POST', '/api/auth/register', { nama: 'Tes Reset Empat', email: D, password: PW });
  const o50v = await h.kodeOtp(D);
  await forgot(D); const o50r = await h.kodeOtp(D, { setelah: 1 });
  const r50a = await reset(D, o50v.kode), r50b = await reset(D, o50r.kode);
  const verif50 = h.db(`select email_terverifikasi_pada is not null v from pengguna where email='${D}'`)[0].v;
  const login50 = await login(D, PW_BARU, r50b.json.perangkat);
  h.ok('DUPL-01_50', 'akun belum terverifikasi: kode verifikasi ditolak untuk reset; kode reset benar -> password diganti dan email terverifikasi',
    reg50.status === 201 && /^Kode verifikasi MASEH/.test(o50v.email.subjek) && /^Kode reset password MASEH/.test(o50r.email.subjek) &&
      r50a.status === 400 && r50a.json.message === 'Kode salah. Sisa 4 percobaan.' && r50b.status === 200 && Number(verif50) === 1 && login50.status === 200,
    `kode verifikasi dipakai untuk reset: ${j(r50a)} | kode reset: ${j(r50b)} | terverifikasi: ${verif50} | login password baru: ${login50.status}`);
};

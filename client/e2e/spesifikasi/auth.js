// DUPL-01 Registrasi & Login (akun sementara tes-login-1, dibuat lewat layar Register).
// Sign Up -> Login -> kode OTP -> onboarding -> Home. Kodenya dibaca dari email yang ditulis
// server ke EMAIL_FOLDER (lihat e2e/README.md).
module.exports = async (h) => {
  const E = 'tes-login-1@example.com';
  h.catatAkun(E);
  const terverifikasi = () => h.db(`select email_terverifikasi_pada v from pengguna where email='${E}'`)[0]?.v ?? null;
  const isi = async ({ P }) => {
    await P('e.g. Jane Doe').fill('Tes Login'); await P('e.g. janedoe@gmail.com').fill(E);
    await P('Min. 8 chars, A-Z, a-z, 0-9').fill('Password123'); await P('Re-enter your password').fill('Password123');
  };

  let s = await h.buka(); let { p, T, P, L, wait } = s;
  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Welcome back').waitFor({ timeout: 180000 }); await wait(1000);
  h.ok('DUPL-01_01', 'tanpa sesi -> halaman Login', p.url().endsWith('/login'), p.url()); await s.shot('DUPL-01_01');

  s.dlg = ''; await T('Log In').last().click(); await wait(600);
  h.ok('DUPL-01_06', 'Log In dengan isian kosong', /tidak boleh kosong/.test(s.dlg), s.dlg); await s.shotDlg('DUPL-01_06');

  await T('Sign Up').last().click(); await T('Create Account').waitFor();
  await isi(s); s.dlg = ''; s.offline = true; await T('Sign Up').last().click(); await wait(1000);
  const masih = await T('Create Account').count() === 1 && await P('e.g. Jane Doe').inputValue() === 'Tes Login';
  h.ok('DUPL-01_07', 'Sign Up saat server mati', /Gagal terhubung/.test(s.dlg) && masih, s.dlg + ' | tetap di Register & isian utuh: ' + masih);
  await s.shotDlg('DUPL-01_07'); s.offline = false;

  // Sign Up berhasil -> Login, kode dikirim ke email
  s.dlg = ''; await T('Sign Up').last().click(); await T('Welcome back').waitFor(); await wait(800);
  const otp = await h.kodeOtp(E);
  h.ok('DUPL-01_02', 'Register berhasil -> halaman Login + email kode terkirim',
    p.url().includes('/login') && /Registrasi Berhasil/.test(s.dlg) && /^\d{6}$/.test(otp.kode ?? '') && terverifikasi() === null,
    `url ${p.url()} | dialog: ${s.dlg.replace(/\n+/g, ' / ')} | email terkirim: ${otp.jumlah}, subjek "${otp.email.subjek}" | terverifikasi: ${terverifikasi()}`);
  await s.shot('DUPL-01_02');

  const em = await P('e.g janedoe@gmail.com').inputValue();
  h.ok('DUPL-01_03', 'sesudah Register, email di Login terisi otomatis', em === E, em);
  await P('e.g janedoe@gmail.com').focus(); await s.shot('DUPL-01_03');

  // Login dengan password benar, tetapi email belum diverifikasi
  await P('****************').fill('Password123'); await T('Log In').last().click();
  await T('Verify Your Email').waitFor(); await wait(800);
  h.ok('DUPL-01_12', 'login akun belum verifikasi -> halaman kode, tidak masuk Home',
    p.url().includes('/verify-email') && !(await s.body()).includes('Log Ingredients') && h.jumlahEmail(E) === 1,
    `url ${p.url()} | jumlah email OTP: ${h.jumlahEmail(E)} (kode lama masih berlaku, tidak dikirim ulang)`);
  await s.shot('DUPL-01_12');

  const salah = String((Number(otp.kode) + 1) % 1e6).padStart(6, '0');
  await L('Verification code').fill(salah); await wait(1500);
  const b13 = await s.body();
  h.ok('DUPL-01_13', 'kode salah -> pesan sisa percobaan, isian dikosongkan',
    /Kode salah\. Sisa 4 percobaan\./.test(b13) && await L('Verification code').inputValue() === '' && terverifikasi() === null,
    (b13.match(/Kode salah[^.]*\.[^.]*\./) || [''])[0]);
  await s.shot('DUPL-01_13');

  // Akun baru melewati onboarding dulu (isinya diuji di spesifikasi onboarding)
  await L('Verification code').fill(otp.kode);
  await T('Tell me about yourself!').waitFor({ timeout: 90000 }); await wait(500);
  for (let i = 0; i < 5; i++) { await T('Skip').click(); await wait(800); }
  await T('Next').click(); await T('Start Now').click();
  await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1500);
  // Kode OTP benar -> browser ini jadi perangkat tepercaya (login berikutnya tanpa kode login)
  const perangkat1 = await s.perangkatTersimpan();
  h.ok('DUPL-01_14', 'kode benar -> email terverifikasi, onboarding, lalu masuk Home, perangkat diingat',
    (await s.body()).includes('Tes Login') && terverifikasi() !== null && /^[0-9a-f]{64}$/.test(perangkat1[E] ?? ''),
    `url ${p.url()} | terverifikasi: ${terverifikasi()} | token perangkat tersimpan: ${/^[0-9a-f]{64}$/.test(perangkat1[E] ?? '')}`);
  await s.shot('DUPL-01_14');
  await s.b.close();

  // Browser baru tanpa sesi, tetapi dengan token perangkat dari browser pertama (perangkat yang sama
  // setelah logout). Login dari perangkat baru (kode login) diuji di spesifikasi perangkat.
  s = await h.buka({ perangkat: perangkat1 }); ({ p, T, P, wait } = s);
  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Welcome back').waitFor({ timeout: 180000 }); await wait(800);
  await T('Sign Up').last().click(); await T('Create Account').waitFor(); await isi(s); s.dlg = '';
  await T('Sign Up').last().click(); await wait(1500);
  h.ok('DUPL-01_08', 'Register email yang sudah terverifikasi', /Gagal Registrasi/.test(s.dlg) && /sudah terdaftar/.test(s.dlg), s.dlg);
  await s.shotDlg('DUPL-01_08');

  await T('Log In').last().click(); await T('Welcome back').waitFor(); await P('e.g janedoe@gmail.com').fill(E);
  await P('****************').fill('Salah12345'); s.dlg = ''; await T('Log In').last().click(); await wait(1500);
  h.ok('DUPL-01_09', 'password salah', /Gagal Login/.test(s.dlg) && await T('Welcome back').count() === 1, s.dlg); await s.shotDlg('DUPL-01_09');

  await P('****************').fill('Password123'); await T('Log In').last().click();
  await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1500);
  h.ok('DUPL-01_04', 'login benar (sudah verifikasi, perangkat yang sama) -> Home', (await s.body()).includes('Tes Login'), p.url()); await s.shot('DUPL-01_04');

  await p.reload(); await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1500);
  h.ok('DUPL-01_05', 'muat ulang -> tetap login', !p.url().includes('login') && (await s.body()).includes('Tes Login'), p.url()); await s.shot('DUPL-01_05');
  await s.b.close();
};

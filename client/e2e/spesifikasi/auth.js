// DUPL-01 Registrasi & Login (akun sementara tes-login-1, dibuat lewat layar Register)
module.exports = async (h) => {
  const E = 'tes-login-1@example.com';
  h.catatAkun(E);
  const s = await h.buka(); const { p, T, P, wait } = s;
  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Welcome back').waitFor({ timeout: 180000 }); await wait(1000);
  h.ok('DUPL-01_01', 'tanpa sesi -> halaman Login', p.url().endsWith('/login'), p.url()); await s.shot('DUPL-01_01');

  s.dlg = ''; await T('Log In').last().click(); await wait(600);
  h.ok('DUPL-01_06', 'Log In dengan isian kosong', /tidak boleh kosong/.test(s.dlg), s.dlg); await s.shotDlg('DUPL-01_06');

  await T('Sign Up').last().click(); await T('Create Account').waitFor();
  const isi = async () => {
    await P('e.g. Jane Doe').fill('Tes Login'); await P('e.g. janedoe@gmail.com').fill(E);
    await P('Min. 8 chars, A-Z, a-z, 0-9').fill('Password123'); await P('Re-enter your password').fill('Password123');
  };
  await isi(); s.dlg = ''; s.offline = true; await T('Sign Up').last().click(); await wait(1000);
  const masih = await T('Create Account').count() === 1 && await P('e.g. Jane Doe').inputValue() === 'Tes Login';
  h.ok('DUPL-01_07', 'Sign Up saat server mati', /Gagal terhubung/.test(s.dlg) && masih, s.dlg + ' | tetap di Register & isian utuh: ' + masih);
  await s.shotDlg('DUPL-01_07'); s.offline = false;

  await T('Sign Up').last().click(); await T('Welcome back').waitFor(); await wait(800);
  const sukses = await s.V(p.getByText(/Registrasi berhasil/)).allInnerTexts();
  h.ok('DUPL-01_02', 'Register berhasil -> Login + pesan sukses', sukses.length === 1, sukses.join(' / ') + ' | url ' + p.url()); await s.shot('DUPL-01_02');
  const em = await P('e.g janedoe@gmail.com').inputValue();
  h.ok('DUPL-01_03', 'email terisi otomatis', em === E, em);
  await P('e.g janedoe@gmail.com').focus(); await s.shot('DUPL-01_03');

  await T('Sign Up').last().click(); await T('Create Account').waitFor(); await isi(); s.dlg = '';
  await T('Sign Up').last().click(); await wait(1500);
  h.ok('DUPL-01_08', 'Register email yang sama', /Gagal Registrasi/.test(s.dlg), s.dlg); await s.shotDlg('DUPL-01_08');

  await T('Log In').last().click(); await T('Welcome back').waitFor(); await P('e.g janedoe@gmail.com').fill(E);
  await P('****************').fill('Salah12345'); s.dlg = ''; await T('Log In').last().click(); await wait(1500);
  h.ok('DUPL-01_09', 'password salah', /Gagal Login/.test(s.dlg) && await T('Welcome back').count() === 1, s.dlg); await s.shotDlg('DUPL-01_09');

  await P('****************').fill('Password123'); await T('Log In').last().click();
  await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1500);
  h.ok('DUPL-01_04', 'login benar -> Home', (await s.body()).includes('Tes Login'), p.url()); await s.shot('DUPL-01_04');

  await p.reload(); await p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await wait(1500);
  h.ok('DUPL-01_05', 'muat ulang -> tetap login', !p.url().includes('login') && (await s.body()).includes('Tes Login'), p.url()); await s.shot('DUPL-01_05');
  await s.b.close();
};

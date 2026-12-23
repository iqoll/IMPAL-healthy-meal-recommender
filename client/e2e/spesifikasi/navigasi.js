// DUPL-10 Navigasi: header (lonceng, profil), Profile -> Feedback, tab Health & Meals (akun sementara tes-nav-1)
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-nav-1@example.com', 'Tes Navigasi');
  const s = await h.buka({ sesi }); const { p, T, wait } = s;
  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Log Ingredients').waitFor({ timeout: 180000 }); await wait(1500);

  await p.mouse.click(390 - 42, 46); await T('Notification').waitFor({ timeout: 60000 }); await wait(800);
  // Chip filter dicari yang terlihat saja (tab bar di belakang juga punya teks "Meals").
  // Di web tidak ada atribut aria-selected, jadi chip aktif dikenali dari latar oranye (#FF6418).
  const chipEl = (n) => s.V(p.getByRole('button', { name: n, exact: true }));
  const chip = async (n) => (await chipEl(n).evaluate((e) => getComputedStyle(e).backgroundColor)) === 'rgb(255, 100, 24)';
  h.ok('DUPL-10_01', 'ikon lonceng -> Notification, filter All aktif', p.url().endsWith('/notification') && await chip('All'), p.url()); await s.shot('DUPL-10_01');
  await chipEl('Meals').click(); await wait(400);
  h.ok('DUPL-10_01b', 'chip Meals -> aktif, All tidak', await chip('Meals') && !(await chip('All')), (await s.body()).slice(0, 120)); await s.shot('DUPL-10_01b');
  await s.L('Go back').click(); await T('Log Ingredients').waitFor({ timeout: 60000 }); await wait(800);
  h.ok('DUPL-10_01c', 'tombol kembali -> Home', !p.url().includes('notification'), p.url());
  await p.mouse.click(42, 46); await T('Personal Details').first().waitFor({ timeout: 60000 }); await wait(800);
  h.ok('DUPL-10_02', 'ikon profil -> Profile', true, p.url()); await s.shot('DUPL-10_02');
  await T('Feedback').first().click(); await wait(2500);
  h.ok('DUPL-10_03', 'Profile -> Feedback', p.url().endsWith('/feedback'), p.url()); await s.shot('DUPL-10_03');
  await p.goto(h.APP + '/'); await p.getByText('Log Ingredients').waitFor({ timeout: 60000 }); await wait(800);
  await s.go('Health'); await p.getByText(/Hydration/i).first().waitFor({ timeout: 60000 }); await wait(1200);
  h.ok('DUPL-10_04', 'tab Health', (await s.body()).includes('Hydration'), p.url()); await s.shot('DUPL-10_04');
  await s.go('Meals'); await T('My meals of the day').waitFor({ timeout: 60000 }); await wait(1200);
  h.ok('DUPL-10_05', 'tab Meals', true, p.url()); await s.shot('DUPL-10_05');
  await s.b.close();
};

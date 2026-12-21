// DUPL-07 Target kalori & nutrisi, DUPL-08 Target hidrasi & minum (akun sementara tes-dupl-3)
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-dupl-3@example.com', 'Tes Dupl Tiga');
  const W = 390;
  const s = await h.buka({ sesi }); const { p, T, L, wait } = s;
  const puts = () => Object.entries(s.hit).filter(([k]) => k.startsWith('PUT ')).reduce((a, [, n]) => a + n, 0);
  const cal = async (d) => { const q = await T('kcal per day').boundingBox(); await p.mouse.click(d > 0 ? W - 61 : 61, q.y - 10); await wait(150); };
  const mac = async (n, d) => { const q = await T(n).last().boundingBox(); await p.mouse.click(d > 0 ? W - 34 : W - 34 - 88, q.y + 10); await wait(150); };
  const sheetVal = async () => { const t = await s.body(); const i = t.lastIndexOf('Set your daily calories and macros'); const m = t.slice(i).match(/macros \D*(\d+) kcal per day.*?Protein \d+% of calories \D*([\d.]+) g.*?Carbs \d+% of calories \D*([\d.]+) g.*?Fats \d+% of calories \D*([\d.]+) g/); return m ? m.slice(1).join('/') : '?' + t.slice(i, i + 160); };
  const open9 = () => T('Edit Calories & Nutrients').waitFor();

  // ---------- DUPL-07
  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Log Ingredients').waitFor({ timeout: 150000 }); await p.getByText('/2000 Kcal').first().waitFor();
  await L('Edit calories and nutrients target').click(); await open9(); await wait(600);
  h.ok('DUPL-07_01', 'ring kalori -> form berisi target server', await sheetVal() === '2000/75/300/56', await sheetVal()); await s.shot('DUPL-07_01');
  await cal(1); await cal(1); const v1 = await sheetVal();
  h.ok('DUPL-07_02', '+ kalori dua kali', v1 === '2100/79/315/58', v1); await s.shot('DUPL-07_02');
  s.offline = true; s.dlg = ''; await T('Save').last().click(); await wait(1000);
  h.ok('DUPL-07_14', 'Save saat server mati', /Gagal/.test(s.dlg) && await sheetVal() === v1, s.dlg + ' | isian: ' + await sheetVal()); await s.shotDlg('DUPL-07_14'); s.offline = false;
  let n0 = puts(); s.delay = 1500; s.delayOn = (m) => m === 'PUT';
  const sb = await T('Save').last().boundingBox(); await p.mouse.click(sb.x + 10, sb.y + 5); await p.mouse.click(sb.x + 10, sb.y + 5); await wait(300);
  const saving = await T('Saving...').count(); await s.shot('DUPL-07_03a'); await wait(2200); s.delay = 0;
  h.ok('DUPL-07_03', 'Save dua kali cepat', saving === 1 && puts() - n0 === 1 && await T('Edit Calories & Nutrients').count() === 0 && (await s.body()).includes('/2100 Kcal'), `Saving... tampil: ${saving}, PUT: ${puts() - n0}`);
  await s.shot('DUPL-07_03');

  await s.go('Meals'); await L('Edit calorie goal').waitFor({ timeout: 60000 }); await wait(900);
  await L('Edit calorie goal').click(); await open9(); await wait(600);
  await mac('Protein', 1); await mac('Protein', 1); const v2 = await sheetVal();
  await p.mouse.click(W / 2, 20); await wait(800); await L('Edit calorie goal').click(); await open9(); await wait(600);
  h.ok('DUPL-07_13', 'ubah protein lalu tutup tanpa Save', await sheetVal() === v1, `diubah ke ${v2}, dibuka lagi: ${await sheetVal()}`); await s.shot('DUPL-07_13');
  await mac('Protein', 1); await mac('Protein', 1); const v3 = await sheetVal(); await T('Save').last().click(); await wait(1600);
  const [k, pr] = v3.split('/'); const m = await s.body();
  h.ok('DUPL-07_04', 'Meals: Protein +10 g -> Save', m.includes(`/${k} Kcal`) && m.includes(`/${pr} g`), `${v1} -> ${v3}`); await s.shot('DUPL-07_04');
  await s.go('Home'); await wait(800); const home = (await s.body()).includes(`/${k} Kcal`);
  await s.go('Calendar'); await p.getByText('View menu details').waitFor({ timeout: 60000 }); await wait(1000);
  const calOk = ((await s.body()).match(new RegExp('/' + k + ' Kcal', 'g')) || []).length;
  h.ok('DUPL-07_04x', 'Home & Calendar ikut target baru', home && calOk >= 3, `Home: ${home}, Calendar: ${calOk} kartu`);
  await p.goto(h.APP + '/profile'); await T('Personal Details').first().waitFor({ timeout: 60000 }); await wait(800); await T('Personal Details').first().click(); await wait(1800);
  const pd = (await s.body()).includes(`${k} kcal`) || (await p.locator('input').evaluateAll((e) => e.map((x) => x.value))).includes(k);
  h.ok('DUPL-07_05', 'Personal Details: Calories Goal', pd, `${k} kcal`); await s.shot('DUPL-07_05');

  // ---------- DUPL-08
  await p.goto(h.APP + '/health'); await L('Edit hydration target').waitFor({ timeout: 60000 }); await p.getByText('/ 2.000 ml').waitFor();
  const inp = () => s.V(p.locator('input')).last();
  const openH = async () => { await L('Edit hydration target').click(); await T('Edit Hydration Target').waitFor(); await wait(900); };
  await openH(); h.ok('DUPL-08_01', 'pensil -> form berisi target', await inp().inputValue() === '2000', await inp().inputValue()); await s.shot('DUPL-08_01');
  await T('+').click(); h.ok('DUPL-08_02', '+ sekali', await inp().inputValue() === '2250', await inp().inputValue()); await s.shot('DUPL-08_02');
  await T('−').click(); await T('−').click(); h.ok('DUPL-08_03', '− dua kali', await inp().inputValue() === '1750', await inp().inputValue()); await s.shot('DUPL-08_03');
  await T('3.000').click(); h.ok('DUPL-08_04', 'tombol cepat 3.000', await inp().inputValue() === '3000', await inp().inputValue()); await s.shot('DUPL-08_04');
  await inp().fill('400'); await wait(200); n0 = puts(); await T('Simpan Target').click({ force: true }); await wait(500);
  const batas = (await s.body()).match(/Target harus antara[^.]*?ml/)?.[0];
  h.ok('DUPL-08_16', 'target 400 -> pesan, tidak tersimpan', !!batas && puts() === n0, `${batas} | PUT: ${puts() - n0}`); await s.shot('DUPL-08_16');
  await inp().fill('2600'); s.dlg = ''; s.offline = true; await T('Simpan Target').click(); await wait(1000);
  h.ok('DUPL-08_17', 'Simpan saat server mati', /Gagal/.test(s.dlg) && await inp().inputValue() === '2600', s.dlg); await s.shotDlg('DUPL-08_17'); s.offline = false;
  n0 = puts(); s.delay = 1500; s.delayOn = (mm) => mm === 'PUT';
  const hb = await T('Simpan Target').boundingBox(); await p.mouse.click(hb.x + 10, hb.y + 5); await p.mouse.click(hb.x + 10, hb.y + 5); await wait(300);
  const menyimpan = await T('Menyimpan...').count(); await s.shot('DUPL-08_05a'); await wait(2200); s.delay = 0;
  const b5 = await s.body();
  h.ok('DUPL-08_05', '2600 -> Simpan dua kali cepat', menyimpan === 1 && puts() - n0 === 1 && await T('Edit Hydration Target').count() === 0 && b5.includes('/ 2.600 ml') && b5.includes('2.600 ml left'), `Menyimpan... tampil: ${menyimpan}, PUT: ${puts() - n0}`);
  await s.shot('DUPL-08_05');
  await L('Water amount in ml').fill('350'); await L('Water amount in ml').press('Enter'); await wait(1300);
  h.ok('DUPL-08_06', 'catat minum 350 ml', (await s.body()).includes('2.250 ml left')); await s.shot('DUPL-08_06');
  await openH(); h.ok('DUPL-08_07', 'buka form lagi', await inp().inputValue() === '2600', await inp().inputValue()); await s.shot('DUPL-08_07');
  await p.mouse.click(W / 2, 20); await wait(700);
  h.ok('DUPL-08_19', 'tap di luar form -> tertutup', await T('Edit Hydration Target').count() === 0); await s.shot('DUPL-08_19');
  await p.addStyleTag({ content: '*{user-select:none !important}' }); await openH(); await T('3.500').click();
  const tb = await T('Edit Hydration Target').boundingBox(); await p.mouse.move(W / 2, tb.y + 8); await p.mouse.down(); await p.mouse.move(W / 2, tb.y + 90, { steps: 6 }); await p.mouse.move(W / 2, tb.y + 200, { steps: 6 }); await p.mouse.up(); await wait(800);
  h.ok('DUPL-08_20', 'pilih 3.500 lalu geser judul ke bawah (mouse, seleksi teks mati)', await T('Edit Hydration Target').count() === 0 && (await s.body()).includes('/ 2.600 ml')); await s.shot('DUPL-08_20');
  await p.goto(h.APP + '/health'); await p.getByText('/ 2.600 ml').waitFor({ timeout: 60000 }); await wait(800);
  h.ok('DUPL-08_08', 'muat ulang Health -> target tetap', true); await s.shot('DUPL-08_08');

  s.offline = true; await p.goto(h.APP + '/health'); await L('Edit hydration target').waitFor({ timeout: 60000 }); await wait(800); s.dlg = '';
  await L('Edit hydration target').click(); await wait(900);
  h.ok('DUPL-08_18', 'server mati sejak awal -> pensil', /Gagal terhubung/.test(s.dlg) && await T('Edit Hydration Target').count() === 0, s.dlg); await s.shotDlg('DUPL-08_18');
  s.offline = false; await openH(); h.ok('DUPL-08_18b', 'server hidup -> form benar', await inp().inputValue() === '2600', await inp().inputValue()); await s.shot('DUPL-08_18b');
  s.offline = true; await p.goto(h.APP + '/'); await T('Log Ingredients').waitFor({ timeout: 60000 }); await wait(800); s.dlg = '';
  await L('Edit calories and nutrients target').click(); await wait(900);
  h.ok('DUPL-07_15', 'server mati sejak awal -> ring kalori', /Gagal terhubung/.test(s.dlg) && await T('Edit Calories & Nutrients').count() === 0, s.dlg); await s.shotDlg('DUPL-07_15');
  s.offline = false; await L('Edit calories and nutrients target').click(); await open9(); await wait(700);
  h.ok('DUPL-07_15b', 'server hidup -> form benar', (await sheetVal()).startsWith(k + '/'), await sheetVal()); await s.shot('DUPL-07_15b');
  await s.b.close();

  // ---------- DUPL-08 no. 9 (360x640)
  const s2 = await h.buka({ sesi, width: 360, height: 640 });
  await s2.p.goto(h.APP + '/health'); await s2.p.getByText('/ 2.600 ml').waitFor({ timeout: 90000 });
  await s2.L('Edit hydration target').click(); await s2.T('Edit Hydration Target').waitFor(); await s2.wait(900);
  const i2 = s2.V(s2.p.locator('input')).last(); await i2.fill('10000'); await s2.wait(300);
  const ukur = await i2.evaluate((e) => { const r = e.getBoundingClientRect(); return { potong: e.scrollWidth > e.clientWidth, lebar: e.clientWidth, kanan: Math.round(r.right) }; });
  const ml = await s2.T('ml').last().boundingBox();
  h.ok('DUPL-08_09', 'isi 10000 di 360x640', !ukur.potong, `terpotong: ${ukur.potong}, lebar input: ${ukur.lebar}px, jarak "ml" dari tepi kanan input: ${Math.round(ml.x - ukur.kanan)}px`);
  await s2.shot('DUPL-08_09'); await s2.b.close();

  // ---------- DUPL-08 no. 21 (touch) & 22 (mouse, seleksi teks aktif)
  for (const mode of ['touch', 'mouse']) {
    const s3 = await h.buka({ sesi, touch: mode === 'touch' });
    const q = s3.p; await q.goto(h.APP + '/health'); await q.getByText('/ 2.600 ml').waitFor({ timeout: 90000 }); await s3.wait(600);
    const pencil = s3.L('Edit hydration target'), title = s3.T('Edit Hydration Target');
    const cdp = await s3.ctx.newCDPSession(q);
    const drag = async (x, y0, y1) => {
      if (mode === 'mouse') { await q.mouse.move(x, y0); await q.mouse.down(); for (let j = 1; j <= 12; j++) { await q.mouse.move(x, y0 + (y1 - y0) * j / 12); await q.waitForTimeout(16); } await q.mouse.up(); }
      else { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] }); for (let j = 1; j <= 12; j++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * j / 12 }] }); await q.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    };
    const kasus = mode === 'touch' ? [['DUPL-08_21', 'dari handle, jauh', -21, 220], ['DUPL-08_21b', 'dari judul, jauh', 8, 220], ['DUPL-08_21c', 'dari handle, sedikit', -21, 50]] : [['DUPL-08_22', 'dari judul, jauh (mouse)', 8, 220]];
    for (const [kode, nama, dy, jarak] of kasus) {
      if (!(await title.count())) { await pencil.click(); await title.waitFor(); }
      await s3.wait(900); const t = await title.boundingBox();
      await drag(nama.includes('judul') ? t.x + t.width / 2 : 195, t.y + dy, t.y + dy + jarak); await s3.wait(900);
      const terbuka = await title.count();
      const ket = terbuka ? `tetap terbuka (y judul ${Math.round(t.y)} -> ${Math.round((await title.boundingBox()).y)})` : 'tertutup';
      const harap = nama.includes('sedikit') ? !!terbuka : !terbuka;
      h.ok(kode, `${mode}: ${nama}`, harap, ket + (mode === 'mouse' ? ` | teks terseleksi: "${await q.evaluate(() => String(getSelection()).slice(0, 40))}"` : ''));
      await s3.shot(kode);
    }
    await s3.b.close();
  }
};

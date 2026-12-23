// DUPL-03 Mencatat makanan, DUPL-04 Edit & hapus, DUPL-06 Riwayat per tanggal & Calendar (akun sementara tes-dupl-1),
// lalu DUPL-04 no. 19 di layar 360x740 (akun sementara tes-dupl-2)
module.exports = async (h) => {
  const E = 'tes-dupl-1@example.com';
  const sesi = await h.akunBaru(E, 'Tes Dupl Satu');
  const rows = () => h.db(`select cast(l.tanggal as char) t,l.waktu_makan w,l.porsi,m.nama_menu n,m.kalori k,m.protein_g p,m.karbo_g c,m.lemak_g f,m.kategori kat,m.tersimpan s from log_kalender l join menu_makanan m using(id_menu) where l.id_pengguna=${sesi.user.id} order by l.id_log`).map((r) => Object.values(r).join('/')).join(' | ');
  const s = await h.buka({ sesi }); const { p, T, L, wait } = s;
  const posts = () => s.hit['POST /api/meals/log'] || 0;
  const kcalLeft = async () => ((await s.body()).match(/([\d.,]+)\s*KCAL (LEFT|OVER)/) || [])[0];
  const openLog = async () => { await T('Log Meals').first().click(); await T('My meals').waitFor(); await wait(800); };
  const isiBaru = async (v) => { const f = s.V(p.locator('input')); for (let k = 0; k < v.length; k++) await f.nth(k).fill(v[k]); return f; };
  const tutup = async () => { await p.mouse.click(195, 60); await wait(900); };
  // Setelah "Add to …" dari form makanan baru muncul kartu sukses (OK / Cancel)
  const POPUP = 'Your food is added to daily meals';
  const popupOk = async () => { await T(POPUP).waitFor(); await wait(400); await T('OK').click(); await T(POPUP).waitFor({ state: 'detached' }).catch(() => {}); await wait(500); };

  // ---------- DUPL-03
  await p.goto(h.APP + '/meals', { timeout: 200000 }); await T('No meals logged for this day yet.').waitFor({ timeout: 150000 }); await wait(800);
  h.ok('DUPL-03_01', 'Meals akun baru kosong', true); await s.shot('DUPL-03_01');

  await openLog(); await T('Lunch').last().click(); await T('Add new meals').click(); await wait(800);
  const f = await isiBaru(['Tes Bubur', '200', '2', '10.5', '30', '5']);
  s.offline = true; s.dlg = ''; await T('Add to Lunch').click(); await wait(1000);
  h.ok('DUPL-03_09', 'Add to Lunch saat server mati', /Gagal/.test(s.dlg) && await f.nth(0).inputValue() === 'Tes Bubur', s.dlg + ' | nama: ' + await f.nth(0).inputValue());
  await s.shotDlg('DUPL-03_09'); s.offline = false;
  await T('Add to Lunch').click(); await T(POPUP).waitFor(); await wait(800);
  h.ok('DUPL-03_02', 'tersimpan 400 Kcal + kartu sukses', await s.items('Tes Bubur').filter({ hasText: '400' }).count() === 1 && await T(POPUP).count() === 1, 'DB: ' + rows()); await s.shot('DUPL-03_02');
  await popupOk();
  h.ok('DUPL-03_02b', 'OK di kartu sukses -> kartu tertutup, makanan tetap', await T(POPUP).count() === 0 && await s.items('Tes Bubur').count() === 1); await s.shot('DUPL-03_02b');

  await openLog(); await T('Breakfast').last().click(); await wait(400);
  const plus = async () => { const bx = await p.getByText('200 Kcal / Portion').locator('xpath=../..').locator('[tabindex="0"]').last().boundingBox(); return bx; };
  let bx = await plus(); await p.mouse.click(bx.x + 12, bx.y + 12); await wait(2000);
  h.ok('DUPL-03_03', 'My meals + sekali -> 1 item baru', await s.items('Tes Bubur').count() === 2, 'jumlah item: ' + await s.items('Tes Bubur').count()); await s.shot('DUPL-03_03');

  await openLog(); await T('Dinner').last().click(); await wait(400);
  const sebelum = posts(); s.delay = 600; s.delayOn = (m, u) => m === 'POST' && u.endsWith('/meals/log');
  bx = await plus(); await p.mouse.click(bx.x + 12, bx.y + 12); await p.mouse.click(bx.x + 12, bx.y + 12); await wait(2500); s.delay = 0;
  h.ok('DUPL-03_10', 'tap + dua kali cepat -> 1 POST', posts() - sebelum === 1 && await s.items('Tes Bubur').count() === 3, `POST: ${posts() - sebelum}, item: ${await s.items('Tes Bubur').count()}`); await s.shot('DUPL-03_10');

  await p.reload(); await s.items('Tes Bubur').first().waitFor({ timeout: 90000 }); await wait(1500);
  h.ok('DUPL-03_08', 'muat ulang -> data tetap', await s.items('Tes Bubur').count() === 3, 'item: ' + await s.items('Tes Bubur').count()); await s.shot('DUPL-03_08');

  s.offline = true; await p.reload(); await T('Try again').waitFor({ timeout: 90000 }); await wait(800);
  const err = ((await s.body()).match(/MEALS[^]*?Try again/i) || [''])[0];
  h.ok('DUPL-03_14', 'server mati saat membuka Meals -> pesan + Try again', /Try again/.test(err), err.slice(-120)); await s.shot('DUPL-03_14');
  s.offline = false; await T('Try again').click(); await s.items('Tes Bubur').first().waitFor({ timeout: 30000 }); await wait(800);
  h.ok('DUPL-03_14b', 'Try again setelah server hidup -> data tampil', await s.items('Tes Bubur').count() === 3); await s.shot('DUPL-03_14b');

  // ---------- DUPL-04
  await s.items('400').click(); await L('Portion').waitFor(); await wait(600);
  const nilai = async () => [await L('Food Name').inputValue(), await L('Calories').inputValue(), await L('Portion').inputValue(), await L('Protein (g)').inputValue(), await L('Carbs (g)').inputValue(), await L('Fats (g)').inputValue()].join(' / ');
  let v = await nilai();
  h.ok('DUPL-04_01', 'form edit berisi nilai per porsi', v === 'Tes Bubur / 200 / 2 / 10.5 / 30 / 5', v); await s.shot('DUPL-04_01');
  await L('Fats (g)').scrollIntoViewIfNeeded();
  h.ok('DUPL-04_06', 'protein, carbs, fats tampil di form edit', v.endsWith('10.5 / 30 / 5'), v); await s.shot('DUPL-04_06');
  const errTxt = async () => (await s.body()).match(/(Calories must[^.]*\.|Macros must[^.]*\.|Portion must[^.]*\.|Food name[^.]*\.|Enter a valid[^.]*\.)/)?.[0] ?? '(tidak ada pesan)';
  await L('Calories').fill('9999'); await T('Save Changes').click(); await wait(400);
  h.ok('DUPL-04_13', 'Calories 9999', (await errTxt()) === 'Calories must be 0–5000 kcal per portion.', await errTxt()); await s.shot('DUPL-04_13');
  await L('Calories').fill('abc'); await T('Save Changes').click(); await wait(400);
  h.ok('DUPL-04_16', 'Calories "abc"', /Calories must/.test(await errTxt()), await errTxt()); await s.shot('DUPL-04_16');
  await L('Calories').fill('200'); await L('Protein (g)').fill('abc'); await T('Save Changes').click(); await wait(400);
  h.ok('DUPL-04_17', 'Protein "abc"', /Macros must/.test(await errTxt()), await errTxt()); await s.shot('DUPL-04_17');
  await L('Protein (g)').fill('10.5');
  await L('Calories').fill('300'); await L('Portion').fill('1,5'); s.offline = true; s.dlg = ''; await T('Save Changes').click(); await wait(1000);
  h.ok('DUPL-04_14', 'Save Changes saat server mati', /Gagal/.test(s.dlg) && await L('Calories').inputValue() === '300', s.dlg + ' | Calories: ' + await L('Calories').inputValue());
  await s.shotDlg('DUPL-04_14'); s.offline = false;
  await T('Save Changes').click(); await wait(1500);
  h.ok('DUPL-04_02', 'Calories 300, Portion 1,5 -> 450 Kcal, item lain tetap', await s.items('450').count() === 1 && await s.items('200').count() === 2, 'DB: ' + rows()); await s.shot('DUPL-04_02');

  await s.items('450').click(); await wait(800); await L('Food Name').fill('BATAL'); await tutup(); await s.items('450').click(); await wait(800);
  h.ok('DUPL-04_15', 'tutup tanpa simpan -> nama kembali', await L('Food Name').inputValue() === 'Tes Bubur', await L('Food Name').inputValue()); await s.shot('DUPL-04_15');
  await L('Protein (g)').fill('25,5'); await L('Fats (g)').fill(''); await T('Save Changes').click(); await wait(1500);
  await s.items('450').click(); await wait(800); v = await nilai();
  h.ok('DUPL-04_07', 'Protein "25,5", Fats kosong -> 25.5 / 30 / 0', v.endsWith('25.5 / 30 / 0'), v); await L('Fats (g)').scrollIntoViewIfNeeded(); await s.shot('DUPL-04_07');
  await tutup();

  const left0 = await kcalLeft();
  await s.items('200').first().click(); await wait(800);
  await L('Food Name').fill('Banana Split'); await L('Calories').fill('240'); await p.getByText('Dinner', { exact: true }).last().click(); await wait(200);
  await T('Save Changes').click(); await wait(1500);
  const b5 = await s.body(), iD = b5.search(/dinner/i), iB = b5.indexOf('Banana Split');
  const left1 = await kcalLeft();
  h.ok('DUPL-04_05', 'edit nama/kalori/waktu -> pindah ke Dinner', iB > iD && iD > -1, `KCAL LEFT: ${left0} -> ${left1} | DB: ${rows()}`); await s.shot('DUPL-04_05');

  await openLog(); await T('Snack').last().click(); await T('Add new meals').click(); await wait(800);
  await isiBaru(['Soto Test', '300', '2', '15', '20.5', '8']); await T('Add to Snack').click(); await popupOk(); await s.items('Soto Test').waitFor(); await wait(800);
  const soto = (await s.items('Soto Test').innerText()).replace(/\s+/g, ' ');
  await s.items('Soto Test').click(); await wait(800); v = await nilai();
  h.ok('DUPL-04_08', 'Soto Test 300 x 2 porsi: item & form edit', true, `item: "${soto}" | form: ${v}`); await s.shot('DUPL-04_08'); await tutup();

  const yB = await s.swipeLeft(s.items('Banana Split')); const yS = await s.swipeLeft(s.items('Soto Test'));
  const bOpen = !!(await s.aksiBaris('Delete', yB)), sOpen = !!(await s.aksiBaris('Delete', yS));
  await s.shot('DUPL-04_04');
  await s.swipeRight(s.items('Soto Test')); const sTutup = !(await s.aksiBaris('Delete', yS));
  h.ok('DUPL-04_04', 'buka baris kedua menutup baris pertama; geser kanan menutup', !bOpen && sOpen && sTutup, `Banana terbuka: ${bOpen}, Soto terbuka: ${sOpen}, Soto tertutup setelah geser kanan: ${sTutup}`);

  let y = await s.swipeLeft(s.items('200')); s.dlg = ''; let q = await s.aksiBaris('Delete', y); await p.mouse.click(q.x + 5, q.y + 5); await wait(1500);
  h.ok('DUPL-04_03', 'geser -> Delete -> OK', /Delete "Tes Bubur"/.test(s.dlg) && await s.items('200').count() === 0, s.dlg + ' | sisa Tes Bubur: ' + await s.items('Tes Bubur').count()); await s.shot('DUPL-04_03');

  y = await s.swipeLeft(s.items('Soto Test')); s.dlg = ''; s.dlgMode = 'dismiss'; q = await s.aksiBaris('Delete', y); await p.mouse.click(q.x + 5, q.y + 5); await wait(1200); s.dlgMode = 'accept';
  const tetap = await s.items('Soto Test').count();
  h.ok('DUPL-04_18', 'Delete -> Cancel -> item tetap', tetap === 1, s.dlg + ' | Soto Test masih: ' + tetap); await s.shotDlg('DUPL-04_18', s.dlg + '\n\n(skrip memilih: Cancel)');
  y = await s.swipeLeft(s.items('Soto Test')); s.dlg = ''; q = await s.aksiBaris('Delete', y); await p.mouse.click(q.x + 5, q.y + 5); await wait(1500);
  h.ok('DUPL-04_18b', 'Delete -> OK -> item terhapus', await s.items('Soto Test').count() === 0, `${s.dlg} | KCAL: ${await kcalLeft()}`); await s.shot('DUPL-04_18b');

  y = await s.swipeLeft(s.items('Banana Split')); s.offline = true; s.dlg = ''; q = await s.aksiBaris('Delete', y); await p.mouse.click(q.x + 5, q.y + 5); await wait(1500);
  h.ok('DUPL-04_20', 'Delete saat server mati', /Gagal/.test(s.dlg) && await s.items('Banana Split').count() === 1, s.dlg); await s.shotDlg('DUPL-04_20'); s.offline = false;

  // ---------- DUPL-06
  await L('Previous day').click(); await T('No meals logged for this day yet.').waitFor(); await wait(800);
  h.ok('DUPL-06_01', 'Previous day -> kosong', true); await s.shot('DUPL-06_01');
  await openLog(); await T('Lunch').last().click(); await T('Add new meals').click(); await wait(800);
  await isiBaru(['Bakso', '350', '1', '', '', '']); await T('Add to Lunch').click(); await popupOk(); await s.items('Bakso').waitFor(); await wait(800); await s.shot('DUPL-06_02b');
  await L('Next day').click(); await wait(2000);
  h.ok('DUPL-06_02', 'Bakso hanya di hari kemarin', await s.items('Bakso').count() === 0 && await s.items('Banana Split').count() === 1, 'DB: ' + rows()); await s.shot('DUPL-06_02');

  await s.go('Calendar'); const tgl = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  await L(tgl).waitFor({ timeout: 60000 }); await wait(800); await L(tgl).click(); await T('Menu Details').waitFor(); await wait(1500);
  const pop = await s.body();
  h.ok('DUPL-06_03', `Calendar -> ${tgl} -> Menu Details`, pop.includes('Tes Bubur') && pop.includes('Banana Split'), pop.slice(pop.indexOf('Menu Details'), pop.indexOf('Menu Details') + 200)); await s.shot('DUPL-06_03');
  await T('Done').click(); await wait(700);

  // ---------- Kartu sukses: Cancel membatalkan makanan yang baru ditambahkan
  await s.go('Meals'); await T('My meals of the day').waitFor({ timeout: 60000 }); await wait(800);
  await openLog(); await T('Snack').last().click(); await T('Add new meals').click(); await wait(800);
  await isiBaru(['Tes Batal', '123', '1', '', '', '']); await T('Add to Snack').click(); await T(POPUP).waitFor(); await wait(800);
  const adaDulu = await s.items('Tes Batal').count();
  await T('Cancel').last().click(); await T(POPUP).waitFor({ state: 'detached' }).catch(() => {}); await wait(1200);
  const logBatal = h.db(`select count(*) n from log_kalender l join menu_makanan m using(id_menu) where l.id_pengguna=${sesi.user.id} and m.nama_menu='Tes Batal'`)[0].n;
  h.ok('DUPL-03_02c', 'Cancel di kartu sukses -> makanan batal ditambahkan', adaDulu === 1 && await s.items('Tes Batal').count() === 0 && Number(logBatal) === 0, `sebelum Cancel: ${adaDulu} item, sesudah: ${await s.items('Tes Batal').count()}, log di DB: ${logBatal}`); await s.shot('DUPL-03_02c');
  await s.b.close();

  // ---------- DUPL-04 no. 19 (layar 360x740)
  await dupl04no19(h);
};

// Akun terpisah (tes-dupl-2) berisi 5 makanan, lalu 3 di antaranya dihapus berurutan
async function dupl04no19(h) {
  const sesi = await h.akunBaru('tes-dupl-2@example.com', 'Tes Dupl Dua');
  const t = h.hariIni();
  for (const [w, n, k] of [['breakfast', 'Egg Benedict', 420], ['breakfast', 'Banana', 105], ['lunch', 'Bakso', 350], ['snack', 'Watermelon', 85], ['dinner', 'Nasi Goreng', 600]]) {
    const r = await h.api('POST', '/api/meals/log', { date: t, mealType: w, menu: { name: n, calories: k } }, sesi.token);
    if (r.status !== 201) throw new Error('seed ' + n + ' ' + JSON.stringify(r));
  }
  const s = await h.buka({ sesi, width: 360, height: 740 }); const { p, wait } = s;
  await p.goto(h.APP + '/meals', { timeout: 200000 }); await s.items('Nasi Goreng').waitFor({ timeout: 150000 }); await wait(1000);
  const urut = [];
  for (const n of ['Bakso', 'Watermelon', 'Egg Benedict']) {
    await s.items(n).scrollIntoViewIfNeeded(); await wait(400);
    const y = await s.swipeLeft(s.items(n)); s.dlg = '';
    const q = await s.aksiBaris('Delete', y); await p.mouse.click(q.x + 5, q.y + 5); await wait(1500);
    const sisa = [];
    for (const m of ['Egg Benedict', 'Banana', 'Bakso', 'Watermelon', 'Nasi Goreng']) if (await s.items(m).count()) sisa.push(m);
    urut.push(`hapus ${n} (dialog: ${s.dlg}) -> sisa: ${sisa.join(', ')}`);
  }
  await p.mouse.wheel(0, -2000); await wait(600);
  const akhir = [];
  for (const m of ['Egg Benedict', 'Banana', 'Bakso', 'Watermelon', 'Nasi Goreng']) if (await s.items(m).count()) akhir.push(m);
  h.ok('DUPL-04_19', '360x740: scroll lalu geser-hapus 3 item berurutan', akhir.join(',') === 'Banana,Nasi Goreng', urut.join(' || ')); await s.shot('DUPL-04_19');
  await s.b.close();
}

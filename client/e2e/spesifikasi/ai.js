// DUPL-05 Rekomendasi AI -> Daily Meals (tes-dupl-4) dan DUPL-07 no. 12 target protein di Chat AI (tes-dupl-5). Memakai AI sungguhan.
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-dupl-4@example.com', 'Tes Dupl Empat');
  const rows = () => h.db(`select cast(l.tanggal as char) t,l.waktu_makan w,l.porsi,m.nama_menu n,m.kalori k,m.protein_g p,m.karbo_g c,m.lemak_g f,m.kategori kat from log_kalender l join menu_makanan m using(id_menu) where l.id_pengguna=${sesi.user.id} order by l.id_log`).map((r) => Object.values(r).join('/')).join(' | ') || '(kosong)';
  let s = await h.buka({ sesi }); let { p, T, L, wait } = s;
  const posts = () => s.hit['POST /api/meals/log'] || 0;
  const kirim = async (teks) => {
    await L('NutriAI Chat').click(); const inp = s.V(p.locator('input,textarea')).first(); await inp.waitFor({ timeout: 60000 });
    await inp.fill(teks); await p.mouse.click(344, 786); await wait(700);
  };
  await p.goto(h.APP + '/meals', { timeout: 200000 }); await T('No meals logged for this day yet.').waitFor({ timeout: 150000 });
  await L('Previous day').click(); await wait(1200);
  await kirim('Rekomendasikan satu menu makan malam tinggi protein, saya tidak punya alergi');
  const add = p.getByText('Add to Daily Meals', { exact: true }); await add.waitFor({ timeout: 120000 }); await wait(800);
  const r = s.chatRecipe;
  h.ok('DUPL-05_01', 'chat -> kartu resep dengan Add to Daily Meals', !!r, JSON.stringify(r)); await s.shot('DUPL-05_01');

  s.offline = true; s.dlg = ''; await add.click(); await wait(1000);
  h.ok('DUPL-05_06', 'Add saat server mati -> tetap di Chat', /Gagal/.test(s.dlg) && p.url().includes('chat'), s.dlg + ' | url ' + p.url()); await s.shotDlg('DUPL-05_06'); s.offline = false;
  const n0 = posts(); await add.click(); await s.items(r.title).waitFor({ timeout: 60000 }); await wait(1000);
  const tgl = (await s.body()).match(/(Today|Yesterday|\w+, \d+ \w+)/)?.[0];
  const db1 = rows();
  h.ok('DUPL-05_02', 'Add -> Meals hari ini, tersimpan kategori AI', p.url().endsWith('/meals') && db1.startsWith(h.hariIni()) && /Rekomendasi AI/.test(db1), `url ${p.url()} | tanggal di layar: ${tgl} | DB: ${db1}`); await s.shot('DUPL-05_02');

  await s.items(r.title).click(); await L('Portion').waitFor(); await wait(700);
  const v = [await L('Food Name').inputValue(), await L('Calories').inputValue(), await L('Portion').inputValue(), await L('Protein (g)').inputValue(), await L('Carbs (g)').inputValue(), await L('Fats (g)').inputValue()].join(' / ');
  h.ok('DUPL-05_05', 'form edit menu AI terisi dari AI', v === [r.title, r.calories, 1, r.protein, r.carbs, r.fats].join(' / '), `form: ${v} | AI: ${r.title} / ${r.calories} / ${r.protein} / ${r.carbs} / ${r.fats}`); await s.shot('DUPL-05_05');
  await p.mouse.click(195, 60); await wait(900);

  await L('NutriAI Chat').click(); await wait(900); await p.getByText('Added to Daily Meals', { exact: true }).click(); await wait(1500);
  h.ok('DUPL-05_03', 'tap "Added to Daily Meals" -> tidak dobel', posts() - n0 === 1 && (await s.items(r.title).count()) <= 1, `POST total: ${posts() - n0} | url ${p.url()} | DB: ${rows()}`); await s.shot('DUPL-05_03');

  if (!p.url().endsWith('/meals')) { await s.go('Meals'); await wait(800); }
  await s.items(r.title).click(); await wait(800); await T('Delete Meal').last().click(); await wait(1500);
  await L('NutriAI Chat').click(); await wait(1000);
  h.ok('DUPL-05_04', 'menu AI dihapus -> tombol kembali Add to Daily Meals', await add.count() === 1, `DB: ${rows()}`); await s.shot('DUPL-05_04');
  await s.b.close();

  // ---------- DUPL-07 no. 12
  const s5 = await h.akunBaru('tes-dupl-5@example.com', 'Tes Dupl Lima');
  const g = await h.api('PUT', '/api/meals/goal', { calories: 2400, protein: 150, carbs: 270, fats: 80 }, s5.token);
  s = await h.buka({ sesi: s5 }); ({ p, T, L, wait } = s);
  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Log Ingredients').waitFor({ timeout: 150000 }); await wait(600);
  await kirim('Rekomendasikan satu menu makan malam tinggi protein, saya tidak punya alergi');
  await p.getByText('Add to Daily Meals', { exact: true }).waitFor({ timeout: 120000 }); await wait(800);
  const r2 = s.chatRecipe; const kartu = (await s.body()).match(/Hits \d+% of \w+ protein target \d+g \/ \d+g/)?.[0];
  h.ok('DUPL-07_12', 'target protein 150 g -> proteinTarget makan malam', r2?.proteinTarget === 45, `PUT goal: ${g.status} | kartu: ${kartu} | AI: ${JSON.stringify(r2)}`); await s.shot('DUPL-07_12'); await s.b.close();
};

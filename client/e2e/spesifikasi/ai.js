// DUPL-05 Rekomendasi AI -> Daily Meals dan tombol Recipe (tes-dupl-4), DUPL-07 no. 12 dan 19 target protein di Chat AI (tes-dupl-5, tes-dupl-4). Memakai AI sungguhan.
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-dupl-4@example.com', 'Tes Dupl Empat');
  const rows = () => h.db(`select cast(l.tanggal as char) t,l.waktu_makan w,l.porsi,m.nama_menu n,m.kalori k,m.protein_g p,m.karbo_g c,m.lemak_g f,m.kategori kat from log_kalender l join menu_makanan m using(id_menu) where l.id_pengguna=${sesi.user.id} order by l.id_log`).map((r) => Object.values(r).join('/')).join(' | ') || '(kosong)';
  let s = await h.buka({ sesi }); let { p, T, L, wait } = s;
  const hit = (k) => s.hit[k] || 0;
  const posts = () => hit('POST /api/meals/log');
  const POPUP = 'Your food is added to daily meals';
  const kirim = async (teks) => {
    await L('NutriAI Chat').click(); const inp = L('Message'); await inp.waitFor({ timeout: 60000 });
    await inp.fill(teks); await L('Send message').click(); await wait(700);
  };
  await p.goto(h.APP + '/meals', { timeout: 200000 }); await T('No meals logged for this day yet.').waitFor({ timeout: 150000 });
  await L('Previous day').click(); await wait(1200);
  await kirim('Rekomendasikan satu menu makan malam tinggi protein, saya tidak punya alergi');
  const add = p.getByText('Add to Daily Meals', { exact: true }); const added = p.getByText('Added to Daily Meals', { exact: true });
  await add.waitFor({ timeout: 120000 }); await wait(800);
  const r = s.chatRecipe;
  h.ok('DUPL-05_01', 'chat -> kartu resep dengan Add to Daily Meals', !!r, JSON.stringify(r)); await s.shot('DUPL-05_01');
  // DUPL-07 no. 19: akun ini belum punya target & profil -> target bawaan 75 g protein, dibagi per waktu makan
  const PORSI = { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 };
  const harapanProtein = r ? Math.max(1, Math.round(75 * PORSI[r.mealType])) : null;
  h.ok('DUPL-07_19', 'akun tanpa target -> proteinTarget dari target bawaan 75 g', !!r && r.proteinTarget === harapanProtein, `mealType ${r?.mealType}, proteinTarget ${r?.proteinTarget}, harapan ${harapanProtein}`);

  s.offline = true; s.dlg = ''; await add.click(); await wait(1000);
  h.ok('DUPL-05_06', 'Add saat server mati -> pesan gagal, tetap di Chat', /Gagal/.test(s.dlg) && p.url().includes('chat') && await T(POPUP).count() === 0, s.dlg + ' | url ' + p.url()); await s.shotDlg('DUPL-05_06'); s.offline = false;

  const n0 = posts(); await add.click(); await T(POPUP).waitFor({ timeout: 60000 }); await wait(800);
  const db1 = rows();
  h.ok('DUPL-05_02', 'Add -> tetap di Chat + kartu sukses, tersimpan hari ini kategori AI', p.url().endsWith('/chat') && db1.startsWith(h.hariIni()) && /Rekomendasi AI/.test(db1), `url ${p.url()} | DB: ${db1}`); await s.shot('DUPL-05_02');
  await T('OK').click(); await wait(900);
  h.ok('DUPL-05_02b', 'OK di kartu sukses -> kartu tertutup, tombol jadi Added', await T(POPUP).count() === 0 && await added.count() === 1 && p.url().endsWith('/chat'), `url ${p.url()}`); await s.shot('DUPL-05_02b');

  await added.click(); await wait(1500);
  h.ok('DUPL-05_03', 'tap "Added to Daily Meals" -> tidak dobel, tidak pindah halaman', posts() - n0 === 1 && await T(POPUP).count() === 0 && p.url().endsWith('/chat'), `POST total: ${posts() - n0} | url ${p.url()} | DB: ${rows()}`); await s.shot('DUPL-05_03');

  await L('Go back').click(); await s.items(r.title).waitFor({ timeout: 30000 }); await wait(1000);
  const tgl = (await s.body()).match(/(Today|Yesterday|\w+, \d+ \w+)/)?.[0];
  h.ok('DUPL-05_07', 'kembali ke Meals -> tampil hari ini (bukan hari sebelumnya) dengan menu AI', p.url().endsWith('/meals') && tgl === 'Today' && await s.items(r.title).count() === 1, `url ${p.url()} | tanggal di layar: ${tgl}`); await s.shot('DUPL-05_07');

  await s.items(r.title).click(); await L('Portion').waitFor(); await wait(700);
  const v = [await L('Food Name').inputValue(), await L('Calories').inputValue(), await L('Portion').inputValue(), await L('Protein (g)').inputValue(), await L('Carbs (g)').inputValue(), await L('Fats (g)').inputValue()].join(' / ');
  h.ok('DUPL-05_05', 'form edit menu AI terisi dari AI', v === [r.title, r.calories, 1, r.protein, r.carbs, r.fats].join(' / '), `form: ${v} | AI: ${r.title} / ${r.calories} / ${r.protein} / ${r.carbs} / ${r.fats}`); await s.shot('DUPL-05_05');
  await T('Delete Meal').last().click(); await wait(1500);
  await L('NutriAI Chat').click(); await wait(1000);
  h.ok('DUPL-05_04', 'menu AI dihapus -> tombol kembali Add to Daily Meals', await add.count() === 1, `DB: ${rows()}`); await s.shot('DUPL-05_04');

  const delAll = () => Object.entries(s.hit).filter(([k]) => k.startsWith('DELETE ')).reduce((a, [, n]) => a + n, 0);
  const d0 = delAll(); await add.click(); await T(POPUP).waitFor({ timeout: 60000 }); await wait(600);
  const db2 = rows(); await T('Cancel').click(); await T(POPUP).waitFor({ state: 'detached', timeout: 15000 }).catch(() => {}); await wait(900);
  h.ok('DUPL-05_08', 'Cancel di kartu sukses -> menu batal ditambahkan, tombol kembali Add', /Rekomendasi AI/.test(db2) && rows() === '(kosong)' && delAll() - d0 === 1 && await add.count() === 1 && p.url().endsWith('/chat'), `DB sebelum Cancel: ${db2} | sesudah: ${rows()} | DELETE: ${delAll() - d0}`); await s.shot('DUPL-05_08');

  // ---------- Tombol Recipe: kolom pesan terisi permintaan resep lalu terkirim otomatis
  const c0 = hit('POST /api/chat'); s.chatRecipe = 'belum';
  await T('Recipe').click(); await wait(150);
  const isi = await L('Message').inputValue();
  h.ok('DUPL-05_09', 'Recipe -> kolom pesan terisi permintaan resep', isi.includes(r.title) && /resep/i.test(isi), `isi kolom: ${isi}`); await s.shot('DUPL-05_09');
  await T(isi).waitFor({ timeout: 10000 }); await wait(300);
  const terkirim = hit('POST /api/chat') - c0, kosong = await L('Message').inputValue();
  await T('Typing...').waitFor({ state: 'detached', timeout: 150000 }); await wait(1200);
  const teks = await s.body(), balas = teks.slice(teks.lastIndexOf(isi) + isi.length);
  h.ok('DUPL-05_10', 'pesan terkirim otomatis -> AI membalas resep (bahan + langkah)', terkirim === 1 && kosong === '' && /Bahan/i.test(balas) && /Cara membuat/i.test(balas) && /1\..*2\./.test(balas) && s.chatRecipe === null && await add.count() === 1, `POST /api/chat: ${terkirim} | kolom setelah kirim: "${kosong}" | recipe: ${JSON.stringify(s.chatRecipe)} | balasan: ${balas.slice(0, 400)}`);
  await s.shot('DUPL-05_10');

  // Permintaan menu dengan kalimat santai tetap harus memunculkan kartu (bukan dianggap minta resep)
  await L('Message').fill('Buatkan dinner'); await L('Send message').click(); await wait(500);
  await T('Typing...').waitFor({ state: 'detached', timeout: 150000 }); await wait(1200);
  h.ok('DUPL-05_11', '"Buatkan dinner" -> kartu menu baru muncul', !!s.chatRecipe && await add.count() === 2, `recipe: ${JSON.stringify(s.chatRecipe)}`); await s.shot('DUPL-05_11');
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

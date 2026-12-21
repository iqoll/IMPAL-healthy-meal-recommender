// DUPL-09 Bahan makanan (Ingredients): tambah, validasi kategori, geser, hapus (akun sementara tes-dupl-2)
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-dupl-2@example.com', 'Tes Dupl Dua');
  const s = await h.buka({ sesi }); const { p, T, wait } = s;
  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Log Ingredients').waitFor({ timeout: 150000 }); await wait(800);
  await T('Log Ingredients').click(); await T('Add new ingredients').click(); await wait(900);
  const i = s.V(p.locator('input'));
  await i.nth(0).fill('Tes Bayam'); await i.nth(1).fill('2'); const puts0 = (s.hit['POST /api/ingredients'] || 0);
  await T('Save Ingredient').click(); await wait(800);
  const pesan = ((await s.body()).match(/(Choose a category|Ingredient name is required|Must be [^ ]+|Choose a unit)/g) || []).join(' / ');
  h.ok('DUPL-09_04', 'simpan tanpa kategori', /Choose a category/.test(pesan) && (s.hit['POST /api/ingredients'] || 0) === puts0, `pesan: ${pesan} | POST terkirim: ${(s.hit['POST /api/ingredients'] || 0) - puts0}`);
  await s.shot('DUPL-09_04');
  await T('Veggies').last().click(); await wait(200); await T('Save Ingredient').click(); await wait(1500);
  const row = p.locator('[role=button]', { hasText: 'Tes Bayam' });
  h.ok('DUPL-09_01', 'nama, jumlah, kategori Veggies -> tersimpan', await row.count() === 1, 'DB: ' + JSON.stringify(h.db(`select nama_bahan,jumlah,satuan,kategori from bahan_makanan where id_pengguna=${sesi.user.id}`)));
  await s.shot('DUPL-09_01');
  const r = await row.boundingBox(), y = r.y + r.height / 2;
  await p.mouse.move(r.x + 250, y); await p.mouse.down(); await p.mouse.move(r.x + 150, y, { steps: 8 }); await p.mouse.up(); await wait(600);
  const aksi = (await s.body()).match(/Tes Bayam.{0,80}/)?.[0];
  h.ok('DUPL-09_03', 'geser baris -> tombol aksi muncul', !!(await s.aksiBaris('Delete', y)) || /Delete/.test(aksi), aksi); await s.shot('DUPL-09_03');
  s.dlg = ''; await p.mouse.click(r.x + r.width - 20, y); await wait(1500);
  h.ok('DUPL-09_02', 'Delete -> OK -> terhapus', /Tes Bayam/.test(s.dlg) && await row.count() === 0, s.dlg + ' | DB: ' + h.db(`select count(*) n from bahan_makanan where id_pengguna=${sesi.user.id}`)[0].n);
  await s.shot('DUPL-09_02'); await s.b.close();
};

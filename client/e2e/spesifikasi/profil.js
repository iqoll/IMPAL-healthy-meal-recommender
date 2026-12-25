// DUPL-11 Personal Details (Profile): Age, Gender, Diet Goal, Activity Level tersimpan ke server, validasi,
// tetap ada setelah muat ulang, dan bisa dikosongkan lagi (akun sementara tes-pd-1)
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-pd-1@example.com', 'Tes Personal');
  const id = sesi.user.id;
  const dbProfil = () => h.db(`select usia, jenis_kelamin, tujuan, level_aktivitas from profil where id_pengguna=${id}`)[0] ?? {};
  const s = await h.buka({ sesi }); const { p, T, L, wait } = s;
  const puts = () => s.hit['PUT /api/profile'] || 0;
  const bukaSheet = async () => { await T('Personal Details').first().click(); await T('Edit').last().waitFor(); await wait(800); };
  const modeEdit = async () => { await T('Edit').last().click(); await T('Save Update').waitFor(); await wait(600); };
  const simpan = async () => { await T('Save Update').click(); await T('Edit').last().waitFor({ timeout: 30000 }); await wait(1000); };
  // Isi mode baca, mulai dari "Full Name"
  const tampilan = async () => { const t = await s.body(); return t.slice(t.lastIndexOf('Full Name')).slice(0, 260); };

  await p.goto(h.APP + '/profile', { timeout: 200000 }); await T('Personal Details').first().waitFor({ timeout: 150000 }); await wait(1500);
  await bukaSheet();
  let v = await tampilan();
  h.ok('DUPL-11_01', 'akun baru: Age, Gender, Diet Goal, Activity Level masih "-"', /Diet Goal - .*Age - Gender - Activity Level -/.test(v), v); await s.shot('DUPL-11_01');

  // ---- Validasi di form (tidak ada request ke server)
  await modeEdit();
  let n0 = puts();
  await L('Age').fill('9'); await T('Save Update').click(); await wait(500);
  h.ok('DUPL-11_02', 'Age 9 -> "Must be 10–120 yrs", tidak terkirim', (await s.body()).includes('Must be 10–120 yrs') && puts() === n0, `PUT: ${puts() - n0}`);
  // Pesan ada di bawah kolom Age, digulir dulu agar terlihat di screenshot
  await T('Must be 10–120 yrs').scrollIntoViewIfNeeded().catch(() => {}); await wait(300); await s.shot('DUPL-11_02');
  await L('Age').fill('25'); await L('Diet Goal').fill('x'.repeat(31)); await T('Save Update').click(); await wait(500);
  h.ok('DUPL-11_03', 'Diet Goal 31 karakter -> "Max 30 characters", tidak terkirim', (await s.body()).includes('Max 30 characters') && puts() === n0, `PUT: ${puts() - n0}`); await s.shot('DUPL-11_03');

  // ---- Simpan
  await L('Diet Goal').fill('Turun berat'); await T('Female').last().click(); await T('Medium').last().click(); await wait(300);
  await simpan(); v = await tampilan();
  let d = dbProfil();
  h.ok('DUPL-11_04', 'Age 25, Female, Diet Goal, Medium -> tampil & tersimpan (Female = "Wanita")', v.includes('Diet Goal Turun berat') && v.includes('Age 25 yrs') && v.includes('Gender Female') && v.includes('Activity Level Medium') && d.usia === 25 && d.jenis_kelamin === 'Wanita' && d.tujuan === 'Turun berat' && d.level_aktivitas === 'Sedang', `${v} | DB: ${JSON.stringify(d)}`);
  await s.shot('DUPL-11_04');

  await p.reload(); await T('Personal Details').first().waitFor({ timeout: 90000 }); await wait(1500); await bukaSheet(); v = await tampilan();
  h.ok('DUPL-11_05', 'muat ulang -> data tetap', v.includes('Diet Goal Turun berat') && v.includes('Age 25 yrs') && v.includes('Gender Female') && v.includes('Activity Level Medium'), v); await s.shot('DUPL-11_05');

  // ---- Lewat API
  const lama = await h.api('PUT', '/api/profile', { fullName: 'Tes Personal', email: 'tes-pd-1@example.com' }, sesi.token);
  d = dbProfil();
  h.ok('DUPL-11_06', 'klien lama (tanpa field baru) -> usia/jenis kelamin/tujuan/aktivitas tidak terhapus', lama.status === 200 && d.usia === 25 && d.jenis_kelamin === 'Wanita' && d.tujuan === 'Turun berat' && d.level_aktivitas === 'Sedang', `PUT ${lama.status} | DB: ${JSON.stringify(d)}`);
  h.db(`update profil set level_aktivitas='Ringan' where id_pengguna=${id}`);
  const get = await h.api('GET', '/api/profile', undefined, sesi.token);
  h.ok('DUPL-11_07', 'nilai lama "Ringan" di database -> activityLevel "low"', get.json?.profile?.activityLevel === 'low', JSON.stringify(get.json?.profile));
  const salah = await h.api('PUT', '/api/profile', { fullName: 'Tes Personal', email: 'tes-pd-1@example.com', activityLevel: 'extreme' }, sesi.token);
  h.ok('DUPL-11_08', 'activityLevel tidak dikenal -> 400', salah.status === 400, `${salah.status} ${salah.json?.message}`);

  // Profil.ts memakai rumus wanita untuk nilai apa pun selain persis 'Pria', jadi hanya male/female/kosong yang boleh
  const base = { fullName: 'Tes Personal', email: 'tes-pd-1@example.com' };
  const pria = await h.api('PUT', '/api/profile', { ...base, gender: 'male' }, sesi.token);
  const sesudahMale = dbProfil().jenis_kelamin;
  const tolak = [];
  for (const g of ['Pria', 'L', 'laki-laki', 'x', 1]) tolak.push((await h.api('PUT', '/api/profile', { ...base, gender: g }, sesi.token)).status);
  d = dbProfil();
  h.ok('DUPL-11_10', 'gender lewat API: male -> "Pria"; nilai lain -> 400, database tidak berubah', pria.status === 200 && pria.json?.profile?.gender === 'male' && sesudahMale === 'Pria' && tolak.every((st) => st === 400) && d.jenis_kelamin === 'Pria', `male: ${pria.status} DB "${sesudahMale}" | nilai lain: ${tolak.join(', ')} | DB akhir: "${d.jenis_kelamin}"`);

  // ---- Kosongkan lagi
  await p.reload(); await T('Personal Details').first().waitFor({ timeout: 90000 }); await wait(1500); await bukaSheet();
  await modeEdit(); await L('Age').fill(''); await L('Diet Goal').fill(''); await T('Male').last().click(); await T('Low').last().click(); await wait(300);
  await simpan(); v = await tampilan(); d = dbProfil();
  h.ok('DUPL-11_09', 'kosongkan Age & Diet Goal, batal pilih Male & Low -> "-" & NULL', /Diet Goal - .*Age - Gender - Activity Level -/.test(v) && d.usia === null && d.jenis_kelamin === null && d.tujuan === null && d.level_aktivitas === null, `${v} | DB: ${JSON.stringify(d)}`);
  await s.shot('DUPL-11_09');
  await s.b.close();
};

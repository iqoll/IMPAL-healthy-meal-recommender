// DUPL-07 no. 20–28 Target kalori otomatis dari profil (akun sementara tes-auto-1).
// Rumus: Profil.hitungKebutuhanNutrisi() (BMR Harris-Benedict × faktor aktivitas), makro 15/60/25%.
// Nilai harapan dihitung di sini, terpisah dari kode server.
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-auto-1@example.com', 'Tes Auto');
  const id = sesi.user.id;
  const base = { fullName: 'Tes Auto', email: 'tes-auto-1@example.com' };
  const FAKTOR = { low: 1.2, medium: 1.55, high: 1.725 };
  const harapan = ({ gender, kg, cm, usia, aktivitas }) => {
    const bmr = gender === 'male'
      ? 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * usia
      : 447.593 + 9.247 * kg + 3.098 * cm - 4.330 * usia;
    const k = Math.min(10000, Math.max(500, Math.round(bmr * (FAKTOR[aktivitas] ?? 1.2))));
    return `${k}/${Math.round((k * 0.15) / 4)}/${Math.round((k * 0.6) / 4)}/${Math.round((k * 0.25) / 9)}`;
  };
  const goal = async () => (await h.api('GET', `/api/meals/day?date=${h.hariIni()}`, undefined, sesi.token)).json?.goal ?? {};
  const teks = (g) => `${g.calories}/${g.protein}/${g.carbs}/${g.fats} ${g.source}`;
  const baris = () => Number(h.db(`select count(*) n from kebutuhan_nutrisi k join profil p using(id_profil) where p.id_pengguna=${id}`)[0]?.n ?? 0);
  const simpanProfil = (isi) => h.api('PUT', '/api/profile', { ...base, ...isi }, sesi.token);

  // ---- Profil belum lengkap -> bawaan 2000
  let g = await goal();
  let prof = (await h.api('GET', '/api/profile', undefined, sesi.token)).json?.profile;
  h.ok('DUPL-07_20', 'profil belum lengkap -> target bawaan 2000 kcal', teks(g) === '2000/75/300/56 default' && prof?.caloriesGoalAuto === null, `${teks(g)} | caloriesGoalAuto: ${prof?.caloriesGoalAuto}`);

  // ---- Profil lengkap -> otomatis, tanpa disimpan ke kebutuhan_nutrisi
  const pria = { gender: 'male', kg: 70, cm: 175, usia: 25, aktivitas: 'medium' };
  const isiPria = { gender: 'male', weightKg: 70, heightCm: 175, age: 25, activityLevel: 'medium', caloriesGoal: null };
  let r = await simpanProfil(isiPria); g = await goal();
  h.ok('DUPL-07_21', 'pria 70 kg, 175 cm, 25 th, Medium -> target otomatis', r.status === 200 && teks(g) === `${harapan(pria)} auto` && r.json?.profile?.caloriesGoal === null && r.json?.profile?.caloriesGoalAuto === g.calories && baris() === 0,
    `PUT ${r.status} | goal: ${teks(g)} | harapan: ${harapan(pria)} | profile.caloriesGoalAuto: ${r.json?.profile?.caloriesGoalAuto} | baris kebutuhan_nutrisi: ${baris()}`);

  // ---- Faktor aktivitas mengikuti Activity Level
  await simpanProfil({ ...isiPria, activityLevel: 'low' }); const gLow = await goal();
  await simpanProfil({ ...isiPria, activityLevel: 'high' }); const gHigh = await goal();
  await simpanProfil({ ...isiPria, activityLevel: null }); const gKosong = await goal();
  await simpanProfil(isiPria);
  h.ok('DUPL-07_22', 'Activity Level Low 1,2 / High 1,725 / kosong 1,2', teks(gLow) === `${harapan({ ...pria, aktivitas: 'low' })} auto` && teks(gHigh) === `${harapan({ ...pria, aktivitas: 'high' })} auto` && teks(gKosong) === teks(gLow),
    `Low: ${teks(gLow)} | High: ${teks(gHigh)} | kosong: ${teks(gKosong)}`);

  // ---- Update Weight di Home -> ring kalori ikut berubah tanpa muat ulang
  const s = await h.buka({ sesi }); const { p, T, wait } = s;
  const k70 = harapan(pria).split('/')[0]; const k80 = harapan({ ...pria, kg: 80 }).split('/')[0];
  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Log Ingredients').waitFor({ timeout: 150000 });
  await p.getByText(`/${k70} Kcal`).first().waitFor({ timeout: 30000 }); await wait(600);
  await T('Tap to update').click(); await T('Update').last().waitFor(); await wait(1200);
  // Ruler berat: 0,1 kg = 10 px dari 30 kg -> 80 kg = 5000 px
  await p.evaluate(() => {
    const el = [...document.querySelectorAll('div')].find((d) => d.scrollWidth > 10000 && d.scrollWidth > d.clientWidth);
    el.scrollLeft = (80 - 30) / 0.1 * 10;
    el.dispatchEvent(new Event('scroll'));
  });
  await T('80.0').waitFor({ timeout: 10000 }); await T('Update').last().click();
  await T('Update').waitFor({ state: 'detached', timeout: 20000 }).catch(() => {}); await wait(1500);
  const home = await s.body(); g = await goal();
  h.ok('DUPL-07_23', 'Update Weight 80 kg di Home -> ring kalori ikut target baru', home.includes(`/${k80} Kcal`) && home.includes('80.0 kg') && g.calories === Number(k80),
    `sebelum /${k70} Kcal, harapan /${k80} Kcal | di layar: ${home.match(/\/\d+ Kcal/)?.[0]} | goal: ${teks(g)}`);
  await s.shot('DUPL-07_23');

  // ---- Personal Details menampilkan target otomatis
  await p.goto(h.APP + '/profile'); await T('Personal Details').first().waitFor({ timeout: 60000 }); await wait(800);
  await T('Personal Details').first().click(); await T('Edit').last().waitFor(); await wait(1000);
  const baca = await s.body(); await s.shot('DUPL-07_24');
  await T('Edit').last().click(); await T('Save Update').waitFor(); await wait(600);
  const hint = (await s.body()).includes('Leave empty to calculate it from your weight, height, age & gender');
  const isiKolom = await p.getByLabel('Calories Goal (kcal)', { exact: true }).inputValue();
  h.ok('DUPL-07_24', 'Personal Details: Calories Goal "(auto)", kolom edit kosong + keterangan', baca.includes(`Calories Goal ${k80} kcal (auto)`) && hint && isiKolom === '',
    `mode baca: ${baca.match(/Calories Goal [^A-Z]*/)?.[0]} | keterangan: ${hint} | isi kolom: "${isiKolom}"`);
  await s.shot('DUPL-07_24b');
  await s.b.close();

  // ---- Target manual tidak ditimpa saat berat berubah
  r = await h.api('PUT', '/api/meals/goal', { calories: 2400, protein: 150, carbs: 270, fats: 80 }, sesi.token);
  const w = await h.api('PUT', `/api/weight/${h.hariIni()}`, { weightKg: 85 }, sesi.token); g = await goal();
  h.ok('DUPL-07_25', 'target manual 2400 kcal -> berat 85 kg tidak menimpanya', r.status === 200 && w.status === 200 && teks(g) === '2400/150/270/80 manual',
    `PUT goal ${r.status}, PUT weight ${w.status} | goal: ${teks(g)}`);

  // ---- Calories Goal dikosongkan -> kembali otomatis (dengan berat terbaru 85 kg)
  r = await simpanProfil({ ...isiPria, weightKg: 85 }); g = await goal();
  h.ok('DUPL-07_26', 'Calories Goal dikosongkan -> kembali otomatis', r.status === 200 && teks(g) === `${harapan({ ...pria, kg: 85 })} auto` && baris() === 0,
    `goal: ${teks(g)} | harapan: ${harapan({ ...pria, kg: 85 })} | baris kebutuhan_nutrisi: ${baris()}`);

  // ---- Gender kosong -> bawaan 2000 (BUKAN rumus wanita); wanita -> rumus wanita
  await simpanProfil({ ...isiPria, weightKg: 85, gender: null }); const gTanpa = await goal();
  const wanita = { gender: 'female', kg: 60, cm: 160, usia: 30, aktivitas: 'low' };
  await simpanProfil({ gender: 'female', weightKg: 60, heightCm: 160, age: 30, activityLevel: 'low', caloriesGoal: null }); const gW = await goal();
  h.ok('DUPL-07_27', 'Gender kosong -> bawaan 2000, bukan rumus wanita; Female -> rumus wanita', teks(gTanpa) === '2000/75/300/56 default' && teks(gW) === `${harapan(wanita)} auto`,
    `gender kosong: ${teks(gTanpa)} (rumus wanita akan memberi ${harapan({ ...pria, kg: 85, gender: 'female' }).split('/')[0]}) | wanita: ${teks(gW)}, harapan ${harapan(wanita)}`);

  // ---- Profil ekstrem -> dibatasi ke 500 kcal
  await simpanProfil({ gender: 'female', weightKg: 20, heightCm: 50, age: 120, activityLevel: 'low', caloriesGoal: null }); g = await goal();
  const mentah = Math.round((447.593 + 9.247 * 20 + 3.098 * 50 - 4.330 * 120) * 1.2);
  h.ok('DUPL-07_28', 'profil ekstrem (20 kg, 50 cm, 120 th) -> dibatasi 500 kcal', teks(g) === '500/19/75/14 auto', `rumus: ${mentah} kcal | goal: ${teks(g)}`);
};

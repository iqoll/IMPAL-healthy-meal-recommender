// DUPL-12 Onboarding akun baru: register -> login -> kode OTP -> splash -> onboarding -> Start Now -> Home.
// Butuh EMAIL_FOLDER (lihat e2e/README.md), karena onboarding hanya muncul setelah kode OTP benar.
module.exports = async (h) => {
  const PW = 'Password123';
  const profil = (email) => h.db(`select pr.usia, pr.jenis_kelamin, pr.tinggi_cm, pr.berat_kg, pr.tujuan
    from pengguna p left join profil pr on pr.id_pengguna = p.id_pengguna where p.email='${email}'`)[0];

  const makanan = (email) => h.db(`select f.jenis_diet, f.masakan_favorit, f.alergi, f.bahan_tidak_disukai
    from pengguna p left join preferensi f on f.id_pengguna = p.id_pengguna where p.email='${email}'`)[0];

  // Daftar lewat API, lalu login di layar sampai onboarding tampil
  const mulai = async (email, nama) => {
    h.catatAkun(email);
    await h.api('POST', '/api/auth/register', { nama, email, password: PW });
    const { kode } = await h.kodeOtp(email);
    const s = await h.buka();
    await s.p.goto(h.APP + '/login', { timeout: 200000 }); await s.T('Welcome back').waitFor({ timeout: 180000 }); await s.wait(800);
    await s.P('e.g janedoe@gmail.com').fill(email); await s.P('****************').fill(PW); await s.T('Log In').last().click();
    await s.T('Verify Your Email').waitFor(); await s.wait(600);
    await s.L('Verification code').fill(kode);
    // Splash: hanya logo, tanpa tombol apa pun, lalu langkah pertama
    s.splash = await s.L('MASEH').waitFor({ timeout: 90000 }).then(async () => await s.T('Skip').count() === 0, () => false);
    await s.shot('DUPL-12_01a');
    await s.T('Tell me about yourself!').waitFor({ timeout: 90000 }); await s.wait(500);
    return s;
  };

  // ================= Diisi lengkap =================
  const A = 'tes-onb-1@example.com';
  let s = await mulai(A, 'Tes Onboarding');
  h.ok('DUPL-12_01', 'kode OTP benar -> splash -> langkah pertama onboarding (tanpa tombol Back)',
    s.splash && s.p.url().endsWith('/onboarding') && await s.T('Back').count() === 0, `splash: ${s.splash} | ${s.p.url()}`);
  await s.shot('DUPL-12_01');

  await s.T('Next').click(); await s.wait(400);
  const b2 = await s.body();
  h.ok('DUPL-12_02', 'Next dengan isian kosong -> pesan di tiap kolom, tetap di langkah 1',
    b2.includes('Enter a valid date') && b2.includes('50–250 cm') && b2.includes('20–300 kg') && b2.includes('Tell me about yourself!'));
  await s.shot('DUPL-12_02');

  await s.L('Birthday').click(); await s.p.keyboard.type('31022000');
  await s.L('Height').fill('400'); await s.L('Weight').fill('60'); await s.T('Next').click(); await s.wait(400);
  const b3 = await s.body();
  h.ok('DUPL-12_03', 'tanggal 31/02/2000 dan tinggi 400 cm ditolak',
    await s.L('Birthday').inputValue() === '31/02/2000' && b3.includes('Enter a valid date') && b3.includes('50–250 cm') && !b3.includes('20–300 kg'));

  await s.L('Birthday').fill('28051996'); await s.L('Height').fill('178'); await s.L('Weight').fill('60,5');
  await s.L('Birthday').focus(); await s.wait(300);
  const isi = [await s.L('Birthday').inputValue(), await s.L('Height').inputValue(), await s.L('Weight').inputValue()].join(' | ');
  const b4 = await s.body();
  await s.shot('DUPL-12_04');
  await s.T('Next').click(); await s.T("What's your main goal?").waitFor();
  h.ok('DUPL-12_04', 'isian benar -> lanjut ke pilihan tujuan', isi === '28/05/1996 | 178 | 60,5' && b4.includes('178 cm') && b4.includes('60,5 kg'), isi);

  await s.T('Next').click({ force: true }); await s.wait(300);
  const tertahan = await s.T("What's your main goal?").count() === 1;
  await s.L('Lose Weight').click(); await s.shot('DUPL-12_05'); await s.T('Next').click(); await s.T('Identify your gender').waitFor();
  h.ok('DUPL-12_05', 'Next tidak aktif sebelum tujuan dipilih', tertahan);

  await s.T('Back').click(); await s.T("What's your main goal?").waitFor();
  const masihTerpilih = await s.L('Lose Weight').getAttribute('aria-checked');
  await s.T('Back').click(); await s.T('Tell me about yourself!').waitFor();
  h.ok('DUPL-12_06', 'Back -> jawaban sebelumnya masih ada',
    masihTerpilih === 'true' && await s.L('Birthday').inputValue() === '28/05/1996', `tujuan terpilih: ${masihTerpilih}`);
  await s.T('Next').click(); await s.T("What's your main goal?").waitFor(); await s.T('Next').click(); await s.T('Identify your gender').waitFor();

  await s.L('Male').click(); await s.shot('DUPL-12_07a'); await s.T('Next').click(); await s.T('What do you like to eat?').waitFor();

  // Preferensi makanan, alergi, dan bahan yang tidak disukai
  for (const c of ['Vegan', 'Keto', 'Keto', 'Indonesian', 'Thai']) await s.T(c).click(); // Keto ditekan 2x = batal
  await s.shot('DUPL-12_13'); await s.T('Next').click(); await s.T('Anything we should avoid?').waitFor();
  await s.L('Allergens').fill('x'.repeat(51)); await s.T('Next').click(); await s.wait(400);
  const b14 = await s.body();
  h.ok('DUPL-12_14', 'nama bahan lebih dari 50 karakter -> ditolak, tetap di langkah alergi',
    b14.includes('Each item max 50 characters') && b14.includes('Anything we should avoid?') && !s.hit['PUT /api/preferences']);
  await s.L('Allergens').fill('Udang, kacang tanah,, udang'); await s.L('Disliked Ingredients').fill('Pare');
  await s.shot('DUPL-12_07');
  s.dlg = ''; s.offline = true; await s.T('Next').click(); await s.wait(1200);
  h.ok('DUPL-12_07', 'server mati saat menyimpan -> pesan gagal, tetap di langkah alergi, data belum tersimpan',
    /Gagal terhubung/.test(s.dlg) && await s.T('Anything we should avoid?').count() === 1 && profil(A).usia === null && makanan(A).alergi === null, s.dlg);
  s.offline = false;

  await s.T('Next').dblclick(); await s.p.getByText('goal you are going to crush').waitFor(); await s.wait(600);
  const d = profil(A), b8 = await s.body();
  const usia = h.db(`select timestampdiff(year, '1996-05-28', curdate()) u`)[0].u;
  // Rumus pria (Algoritma 3.4.1 DPPL) x 1,2 karena Activity Level belum diisi
  const kkal = Math.round((88.362 + 13.397 * 60.5 + 4.799 * 178 - 5.677 * usia) * 1.2);
  const tampil = String(kkal).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  h.ok('DUPL-12_08', 'jawaban tersimpan di database dan target kalori tampil',
    d.usia === usia && d.jenis_kelamin === 'Pria' && Number(d.tinggi_cm) === 178 && Number(d.berat_kg) === 60.5 &&
      d.tujuan === 'Lose Weight' && b8.includes(tampil) && s.hit['PUT /api/profile'] === 1,
    `${JSON.stringify(d)} | target ${tampil} | PUT ${s.hit['PUT /api/profile']}x`);
  await s.shot('DUPL-12_08');
  const f = makanan(A);
  h.ok('DUPL-12_13', 'diets, cuisines, alergi, dan bahan tidak disukai tersimpan (duplikat dibuang)',
    f.jenis_diet === 'Vegan' && /^Indonesian,\s*Thai$/.test(f.masakan_favorit) && /^Udang,\s*kacang tanah$/.test(f.alergi) &&
      f.bahan_tidak_disukai === 'Pare' && s.hit['PUT /api/preferences'] === 1, `${JSON.stringify(f)} | PUT ${s.hit['PUT /api/preferences']}x`);

  // Aplikasi ditutup sebelum selesai: onboarding tampil lagi; setelah selesai tidak tampil lagi
  await s.p.reload(); await s.T('Tell me about yourself!').waitFor({ timeout: 90000 }); await s.wait(600);
  for (let i = 0; i < 5; i++) { await s.T('Skip').click(); await s.wait(700); }
  const masih = (await s.body()).includes(tampil) && profil(A).tujuan === 'Lose Weight' && makanan(A).alergi === f.alergi;
  await s.T('Next').click(); await s.T('Start Now').waitFor(); await s.shot('DUPL-12_09');
  const belumHome = s.p.url().endsWith('/onboarding');
  await s.T('Start Now').click(); await s.p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await s.wait(1000);
  const home = s.p.url();
  await s.p.reload(); await s.p.getByText('Log Ingredients').waitFor({ timeout: 90000 });
  await s.p.goto(h.APP + '/onboarding'); await s.p.getByText('Log Ingredients').waitFor({ timeout: 90000 });
  h.ok('DUPL-12_09', 'muat ulang sebelum selesai -> onboarding lagi (data tidak hilang); Start Now -> Home dan tidak tampil lagi',
    masih && belumHome && !home.includes('onboarding') && !s.p.url().includes('onboarding'), `${home} | ${s.p.url()}`);
  await s.b.close();

  // ================= Semua dilewati =================
  const B = 'tes-onb-2@example.com';
  s = await mulai(B, 'Tes Lewati');
  await s.L('Height').fill('999'); // isian langkah yang dilewati tidak boleh ikut tersimpan
  for (let i = 0; i < 5; i++) { await s.T('Skip').click(); await s.wait(800); }
  const b10 = await s.body(), dB = profil(B);
  await s.shot('DUPL-12_10');
  await s.T('Next').click(); await s.T('Start Now').click();
  await s.p.getByText('Log Ingredients').waitFor({ timeout: 90000 }); await s.wait(1000);
  h.ok('DUPL-12_10', 'semua langkah dilewati -> target bawaan 2.000, profil tetap kosong, masuk Home',
    b10.includes('2.000') && b10.includes('standard target') && dB.tinggi_cm === null && !s.hit['PUT /api/profile'] && !s.hit['PUT /api/preferences'],
    JSON.stringify(dB));
  await s.b.close();

  // ================= Akun lama =================
  const sesi = await h.akunBaru('tes-onb-3@example.com', 'Tes Akun Lama');
  s = await h.buka({ sesi });
  await s.p.goto(h.APP + '/', { timeout: 200000 }); await s.p.getByText('Log Ingredients').waitFor({ timeout: 90000 });
  h.ok('DUPL-12_11', 'sesi lama (sebelum ada onboarding) -> langsung Home', !s.p.url().includes('onboarding'), s.p.url());
  await s.b.close();

  // ================= Layar kecil =================
  s = await h.buka({ width: 360, height: 640, sesi: { ...sesi, needsOnboarding: true } });
  await s.p.goto(h.APP + '/', { timeout: 200000 }); await s.T('Skip').waitFor({ timeout: 90000 });
  await s.T('Skip').click(); await s.T("What's your main goal?").waitFor(); await s.wait(400);
  await s.shot('DUPL-12_12a');
  const kartu = await s.L('Build Muscle').boundingBox(), tombol = await s.T('Next').boundingBox();
  h.ok('DUPL-12_12', 'layar 360x640: kartu terakhir tidak tertutup tombol Next', kartu.y + kartu.height <= tombol.y,
    `kartu sampai ${Math.round(kartu.y + kartu.height)}, tombol mulai ${Math.round(tombol.y)}`);
  await s.T('Skip').click(); await s.T('Skip').click(); await s.T('What do you like to eat?').waitFor(); await s.wait(400);
  await s.shot('DUPL-12_12c');
  await s.T('Skip').click(); await s.T('Anything we should avoid?').waitFor(); await s.wait(400); await s.shot('DUPL-12_12d');
  // Hanya alergi yang diisi: data lain tidak ikut terkirim
  await s.L('Allergens').fill('Susu'); await s.T('Next').click(); await s.p.getByText('goal you are going to crush').waitFor();
  const f3 = makanan('tes-onb-3@example.com');
  h.ok('DUPL-12_15', 'hanya alergi yang diisi -> tersimpan, profil tidak diubah', f3.alergi === 'Susu' && !f3.jenis_diet && !s.hit['PUT /api/profile'], JSON.stringify(f3));
  await s.T('Next').click(); await s.T('Start Now').waitFor(); await s.shot('DUPL-12_12b');
  await s.b.close();

  // ================= Keyboard terbuka =================
  // Browser tidak punya keyboard HP, jadi layar dipendekkan saat kolom sedang aktif.
  // 370 = sisa layar Samsung A55 (832 dp) setelah dikurangi keyboard, status bar, dan tombol navigasi.
  s = await h.buka({ width: 384, height: 752, sesi: { ...sesi, needsOnboarding: true } });
  await s.p.goto(h.APP + '/', { timeout: 200000 }); await s.T('Skip').waitFor({ timeout: 90000 }); await s.wait(400);
  const ketik = async (label, isi, tinggi) => {
    await s.p.setViewportSize({ width: 384, height: 752 }); await s.wait(400);
    await s.L(label).click(); await s.p.setViewportSize({ width: 384, height: tinggi }); await s.wait(800);
    const kolom = await s.L(label).boundingBox(), skip = await s.T('Skip').boundingBox();
    // Benar-benar kelihatan: elemen teratas di tengah kolom adalah kolom itu sendiri
    const terlihat = await s.L(label).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [r.top + 2, r.bottom - 2].every((y) => document.elementFromPoint(r.left + 20, y) === el);
    });
    await s.shot(`DUPL-12_16_${label.split(' ')[0]}_${tinggi}`);
    await s.p.keyboard.type(isi);
    return { ok: terlihat && kolom.y > skip.y + skip.height, ket: `${label}@${tinggi}: y ${Math.round(kolom.y)}, terlihat ${terlihat}` };
  };
  const k1 = [];
  for (const tinggi of [370, 300]) for (const label of ['Birthday', 'Height', 'Weight']) k1.push(await ketik(label, '', tinggi));
  h.ok('DUPL-12_16', 'keyboard terbuka di langkah data tubuh -> kolom yang diketik tetap terlihat', k1.every((k) => k.ok), k1.map((k) => k.ket).join(' | '));
  await s.p.setViewportSize({ width: 384, height: 752 }); await s.wait(300);
  const next = await s.T('Next').boundingBox();
  for (let i = 0; i < 4; i++) { await s.T('Skip').click(); await s.wait(300); }
  await s.T('Anything we should avoid?').waitFor();
  const k2 = [];
  for (const tinggi of [370, 300]) for (const label of ['Allergens', 'Disliked Ingredients']) k2.push(await ketik(label, 'Susu', tinggi));
  h.ok('DUPL-12_17', 'keyboard terbuka di langkah alergi -> kolom yang diketik tetap terlihat, Next kembali ke bawah layar setelah keyboard ditutup',
    k2.every((k) => k.ok) && next.y > 600, k2.map((k) => k.ket).join(' | ') + ` | Next y ${Math.round(next.y)}`);
  await s.b.close();
};

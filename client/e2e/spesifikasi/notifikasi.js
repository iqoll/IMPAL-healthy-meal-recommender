// DUPL-14 Notifikasi: API sinkronisasi (water, meals, food expiry), filter (All/Meals/Water/Reminders),
// pengelompokan Today & Yesterday, dan tandai dibaca (akun sementara tes-notif-1)
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-notif-1@example.com', 'Tes Notifikasi');
  const token = sesi.token;

  const pad = (n) => String(n).padStart(2, '0');
  const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = new Date();
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const todayKey = toKey(today);
  const tomorrowKey = toKey(tomorrow);

  // 1. Uji proteksi auth (tanpa token -> 401)
  const noAuth = await h.api('GET', '/api/notifications');
  h.ok('NOTIF-01', 'API tanpa token ditolak (401)', noAuth.status === 401, `status=${noAuth.status}`);

  // 2. Siapkan data nyata: minum 600 ml hari ini + bahan Bayam kedaluwarsa besok
  const waterRes = await h.api('POST', '/api/hydration', { date: todayKey, amountMl: 600 }, token);
  const ingRes = await h.api(
    'POST',
    '/api/ingredients',
    { name: 'Bayam', category: 'Veggies', quantity: 2, unit: 'kg', expiryDate: tomorrowKey },
    token,
  );
  h.ok(
    'NOTIF-02',
    'setup data air 600 ml & bahan Bayam kedaluwarsa besok',
    waterRes.status === 201 && ingRes.status === 201,
    `water=${waterRes.status} ing=${ingRes.status}`,
  );

  // 3. Sinkronisasi notifikasi jam makan siang (hour=12)
  const listRes = await h.api('GET', `/api/notifications?date=${todayKey}&hour=12`, undefined, token);
  const items = listRes.json?.notifications || [];
  const hasWater = items.some((n) => n.title === 'Time to drink water' && n.message.includes('600 of 2000 ml'));
  const hasLunch = items.some((n) => n.title === 'Lunch picks are ready' && n.category === 'meals');
  const hasBayam = items.some(
    (n) => n.title === 'Bayam expires tomorrow' && n.message.includes("won't go to waste") && n.category === 'reminders',
  );
  h.ok(
    'NOTIF-03',
    'GET /api/notifications menghasilkan Water, Lunch picks, dan Bayam expires tomorrow',
    listRes.status === 200 && hasWater && hasLunch && hasBayam,
    items.map((n) => `${n.category}:${n.title}`).join(', '),
  );

  // 4. Filter API & validasi kategori tidak valid
  const mealsApi = await h.api('GET', `/api/notifications?date=${todayKey}&hour=12&category=meals`, undefined, token);
  const badCat = await h.api('GET', `/api/notifications?date=${todayKey}&hour=12&category=invalid`, undefined, token);
  h.ok(
    'NOTIF-04',
    'filter API category=meals hanya kembalikan meals & kategori salah -> 400',
    mealsApi.status === 200 &&
      mealsApi.json.notifications.every((n) => n.category === 'meals') &&
      badCat.status === 400,
    `meals=${mealsApi.json?.notifications?.length} bad=${badCat.status}`,
  );

  // 5. Deduplikasi & update dinamis: panggil ulang tidak menduplikasi; minum +200 ml -> jadi 800 ml
  const countBefore = items.length;
  await h.api('POST', '/api/hydration', { date: todayKey, amountMl: 200 }, token);
  const listAfterWater = await h.api('GET', `/api/notifications?date=${todayKey}&hour=12`, undefined, token);
  const waterNotif = listAfterWater.json.notifications.find((n) => n.key === `water:${todayKey}`);
  h.ok(
    'NOTIF-05',
    'tidak duplikat saat sync ulang & pesan air terbarui menjadi 800 of 2000 ml',
    listAfterWater.json.notifications.length === countBefore &&
      waterNotif?.message === "You've had 800 of 2000 ml today.",
    waterNotif?.message || '',
  );

  // 6. Tambah notifikasi kustom (Yesterday) di DB agar halaman menampilkan grup Today & Yesterday seperti desain
  h.db(`
    INSERT INTO notifikasi (id_pengguna, kunci_unik, kategori, tipe_ikon, judul, pesan, sudah_dibaca, dibuat_pada)
    VALUES
      (${sesi.user.id}, 'seed-yday-water', 'water', 'water', 'Time to drink water', 'You''ve had 600 of 2000 ml today.', 0, NOW() - INTERVAL 1 DAY),
      (${sesi.user.id}, 'seed-yday-lunch', 'meals', 'meal', 'Lunch picks are ready', '3 healthy meals based on your preferences.', 0, NOW() - INTERVAL 1 DAY - INTERVAL 1 HOUR)
  `);
  // Pastikan teks air hari ini tepat 600 ml untuk verifikasi visual yang rapi
  h.db(`UPDATE notifikasi SET pesan = 'You''ve had 600 of 2000 ml today.', dibuat_pada = NOW() - INTERVAL 10 MINUTE WHERE id_pengguna = ${sesi.user.id} AND kunci_unik = 'water:${todayKey}'`);
  h.db(`UPDATE notifikasi SET dibuat_pada = NOW() - INTERVAL 1 HOUR WHERE id_pengguna = ${sesi.user.id} AND kunci_unik = 'meal:lunch:${todayKey}'`);
  h.db(`UPDATE notifikasi SET dibuat_pada = NOW() - INTERVAL 1 HOUR - INTERVAL 5 MINUTE WHERE id_pengguna = ${sesi.user.id} AND kunci_unik LIKE 'expiry:%'`);

  // 7. Uji endpoint POST & DELETE notifikasi kustom
  const created = await h.api(
    'POST',
    '/api/notifications',
    { category: 'reminders', iconType: 'reminder', title: 'Custom reminder', message: 'Test custom notification' },
    token,
  );
  const delRes = await h.api('DELETE', `/api/notifications/${created.json?.notification?.id}`, undefined, token);
  h.ok(
    'NOTIF-06',
    'POST & DELETE /api/notifications berhasil',
    created.status === 201 && delRes.status === 200,
    `post=${created.status} del=${delRes.status}`,
  );

  // 8. Uji UI di browser mobile viewport (390x844)
  const s = await h.buka({ sesi });
  const { p, T, wait } = s;
  await p.goto(h.APP + '/', { timeout: 200000 });
  await T('Log Ingredients').waitFor({ timeout: 180000 });
  await wait(1200);

  // Buka halaman Notification dari tombol lonceng
  await p.mouse.click(390 - 42, 46);
  await T('Notification').waitFor({ timeout: 60000 });
  await T('Bayam expires tomorrow').waitFor({ timeout: 30000 });
  await wait(800);

  const bodyAll = await s.body();
  const hasSections = bodyAll.includes('Today') && bodyAll.includes('Yesterday');
  const hasCards =
    bodyAll.includes('Time to drink water') &&
    bodyAll.includes('Bayam expires tomorrow') &&
    bodyAll.includes('Lunch picks are ready');
  h.ok('NOTIF-07', 'UI menampilkan grup Today & Yesterday beserta kartu Water, Meals, Expiry', hasSections && hasCards, '');
  await s.shot('NOTIF-01-all');

  // Uji semua chip filter: All, Meals, Water, Reminders
  const chipEl = (n) => s.V(p.getByRole('button', { name: n, exact: true }));
  const chipActive = async (n) =>
    (await chipEl(n).evaluate((e) => getComputedStyle(e).backgroundColor)) === 'rgb(255, 100, 24)';

  await chipEl('Water').click();
  await wait(400);
  const bodyWater = await s.body();
  h.ok(
    'NOTIF-08',
    'chip Water aktif & hanya menampilkan notifikasi Water',
    (await chipActive('Water')) && bodyWater.includes('Time to drink water') && !bodyWater.includes('Bayam expires tomorrow'),
    '',
  );

  await chipEl('Reminders').click();
  await wait(400);
  const bodyRem = await s.body();
  h.ok(
    'NOTIF-09',
    'chip Reminders aktif & menampilkan Bayam expires tomorrow',
    (await chipActive('Reminders')) && bodyRem.includes('Bayam expires tomorrow') && !bodyRem.includes('Time to drink water'),
    '',
  );

  await chipEl('Meals').click();
  await wait(400);
  const bodyMeals = await s.body();
  h.ok(
    'NOTIF-10',
    'chip Meals aktif & menampilkan picks are ready',
    (await chipActive('Meals')) && bodyMeals.includes('picks are ready') && !bodyMeals.includes('Bayam expires tomorrow'),
    '',
  );

  await chipEl('All').click();
  await wait(400);

  // 9. Klik satu kartu belum dibaca -> titik oranye hilang & tersimpan sudah_dibaca=1 di DB
  const bayamRowBefore = h.db(
    `SELECT id_notifikasi, sudah_dibaca FROM notifikasi WHERE id_pengguna = ${sesi.user.id} AND judul = 'Bayam expires tomorrow' LIMIT 1`,
  )[0];
  await p.getByText('Bayam expires tomorrow').first().click();
  await wait(800);
  const bayamRowAfter = h.db(
    `SELECT id_notifikasi, sudah_dibaca FROM notifikasi WHERE id_notifikasi = ${bayamRowBefore.id_notifikasi}`,
  )[0];
  h.ok(
    'NOTIF-11',
    'ketuk kartu notifikasi -> sudah_dibaca tersimpan 1 di database',
    Number(bayamRowBefore.sudah_dibaca) === 0 && Number(bayamRowAfter.sudah_dibaca) === 1,
    `before=${bayamRowBefore.sudah_dibaca} after=${bayamRowAfter.sudah_dibaca}`,
  );
  await s.shot('NOTIF-02-after-read');

  // 10. Uji PATCH /api/notifications/read-all
  const readAllRes = await h.api('PATCH', '/api/notifications/read-all', {}, token);
  h.ok(
    'NOTIF-12',
    'PATCH /api/notifications/read-all membuat unreadCount = 0',
    readAllRes.status === 200 && readAllRes.json?.unreadCount === 0,
    `unreadCount=${readAllRes.json?.unreadCount}`,
  );

  await s.b.close();
};

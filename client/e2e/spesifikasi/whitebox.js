// White box: eksekusi 15 jalur independen validasiLog() lewat POST /api/meals/log
module.exports = async (h) => {
  const sesi = await h.akunBaru('tes-wb-1@example.com', 'Tes White Box');
  const T = h.hariIni();
  const menu = (n) => ({ name: n, calories: 200 });
  const kirim = async (body) => {
    const r = await h.api('POST', '/api/meals/log', body, sesi.token);
    let ringkas;
    if (r.status === 201) {
      const e = r.json.entry;
      const k = h.db(`select m.kategori from log_kalender l join menu_makanan m using(id_menu) where l.id_log=${Number(e.id)}`)[0]?.kategori;
      ringkas = `201 | entry: id_menu=${e.menuId ?? e.menu?.id ?? '?'}, mealType=${e.mealType ?? e.type}, portion=${e.portion}, calories=${e.calories}, kategori=${k}` + (r.json.savedMeal ? ` | savedMeal.id=${r.json.savedMeal.id}` : '');
    } else ringkas = `${r.status} | ${r.json?.message}`;
    return { r, ringkas };
  };
  const out = [];
  // harap: awal ringkasan hasil yang diharapkan (status + pesan/kategori), sesuai tabel di docs/whitebox.md
  const jalan = async (kode, body, harap) => {
    const x = await kirim(body);
    out.push([kode, JSON.stringify(body), x.ringkas]);
    h.ok('WB-' + kode.replace('Path ', 'P'), JSON.stringify(body).slice(0, 90), harap.every((s) => x.ringkas.includes(s)), x.ringkas);
    return x.r;
  };

  const p1 = await jalan('Path 1', { date: T, mealType: 'lunch', menu: menu('WB Path 1'), saveToMyMeals: true }, ["201","kategori=Manual","savedMeal.id="]);
  const idMenu = Number(p1.json.savedMeal.id);
  await jalan('Path 2', { date: '2026-02-30', mealType: 'lunch', menu: menu('WB Path 2') }, ["400 | Tanggal tidak valid."]);
  await jalan('Path 3', { date: T, mealType: 'brunch', menu: menu('WB Path 3') }, ["400 | Waktu makan tidak valid."]);
  await jalan('Path 4', { date: T, mealType: 'lunch', portion: 2, menu: menu('WB Path 4') }, ["201","portion=2","calories=400"]);
  await jalan('Path 5', { date: T, mealType: 'lunch', portion: 0, menu: menu('WB Path 5') }, ["400 | Porsi harus 0.1–20."]);
  await jalan('Path 6', { date: T, mealType: 'lunch', menuId: null, menu: menu('WB Path 6') }, ["201"]);
  await jalan('Path 7', { date: T, mealType: 'lunch' }, ["400 | Pilih salah satu: menu tersimpan atau makanan baru."]);
  await jalan('Path 8', { date: T, mealType: 'dinner', menuId: idMenu }, ["201","mealType=dinner"]);
  await jalan('Path 9', { date: T, mealType: 'dinner', menuId: 1.5 }, ["400 | Menu tidak ditemukan."]);
  await jalan('Path 10', { date: T, mealType: 'dinner', menuId: -3 }, ["400 | Menu tidak ditemukan."]);
  await jalan('Path 11', { date: T, mealType: 'snack', menu: menu('WB Path 11'), source: 'manual' }, ["201","kategori=Manual"]);
  await jalan('Path 12', { date: T, mealType: 'snack', menu: menu('WB Path 12'), source: 'ai' }, ["201","kategori=Rekomendasi AI"]);
  await jalan('Path 13', { date: T, mealType: 'snack', menu: menu('WB Path 13'), source: 'x' }, ["400 | Sumber makanan tidak valid."]);
  await jalan('Path 14', { date: T, mealType: 'snack', menu: { name: 'WB Path 14', calories: 9999 } }, ["400 | Kalori harus 0–5000 kcal per porsi."]);
  await jalan('Path 15', { date: T, mealType: 'dinner', menuId: idMenu, menu: null }, ["201","mealType=dinner"]);
  h.simpanJson('whitebox-jalur.json', out);
};

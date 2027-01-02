// DUPL-13 Mengirim Feedback: Profile -> Feedback -> Send feedback, disimpan di tabel feedback.
// No. 1-5 lewat layar (akun sementara tes-fb-1), no. 6-12 lewat API (akun tes-fb-2).
module.exports = async (h) => {
  const PH = "How can we improve for you? (If you're reporting a bug, how did it happen?)";
  const baris = (id) => h.db(`select kategori, rating, pesan from feedback where id_pengguna=${id} order by id_feedback`);
  const ringkas = (r) => r.map((x) => `${x.kategori ?? 'NULL'}/${x.rating ?? 'NULL'}/${x.pesan.length > 60 ? x.pesan.slice(0, 40) + `… (${x.pesan.length} karakter)` : x.pesan}`).join(' | ') || '(kosong)';

  // ---- Lewat layar
  const sesi = await h.akunBaru('tes-fb-1@example.com', 'Tes Feedback');
  const id1 = sesi.user.id;
  const s = await h.buka({ sesi }); const { p, T, P, wait } = s;
  // Tombol Send feedback (TouchableOpacity) di web berupa div tanpa role, tepat setelah kolom teks.
  // Saat mengirim, teksnya diganti spinner, jadi tombol dicari dari posisinya.
  const tombol = () => s.V(p.locator('textarea + div'));
  const nonaktif = async () => (await tombol().getAttribute('aria-disabled')) === 'true';
  const kirimApi = () => s.hit['POST /api/feedback'] || 0;
  const bukaFeedback = async () => {
    await T('Feedback').first().click();
    await P(PH).waitFor({ timeout: 60000 }); await wait(800);
  };

  await p.goto(h.APP + '/', { timeout: 200000 }); await T('Log Ingredients').waitFor({ timeout: 180000 }); await wait(1500);
  await p.mouse.click(42, 46); await T('Personal Details').first().waitFor({ timeout: 60000 }); await wait(800);
  await bukaFeedback();

  // 1. Hanya spasi: tombol tetap nonaktif, tidak ada request
  await P(PH).fill('   '); await wait(400);
  const mati1 = await nonaktif();
  await tombol().click({ force: true }); await wait(1000);
  h.ok('DUPL-13_01', 'isi hanya spasi -> tombol nonaktif, tidak dikirim',
    mati1 && kirimApi() === 0 && p.url().endsWith('/feedback') && baris(id1).length === 0,
    `aria-disabled=${mati1}, request=${kirimApi()}, url=${p.url()}, DB: ${ringkas(baris(id1))}`);
  await s.shot('DUPL-13_01');

  // 2. Kirim berhasil -> dialog terima kasih, kembali ke Profile, tersimpan di tabel feedback
  const M1 = 'Tes feedback: halaman Health mudah dipakai.';
  await P(PH).fill(M1); await wait(400);
  await s.shot('DUPL-13_02a');
  s.dlg = '';
  await tombol().click();
  await p.waitForURL(/\/profile$/, { timeout: 30000 }); await T('Personal Details').first().waitFor({ timeout: 30000 }); await wait(800);
  const r2 = baris(id1);
  h.ok('DUPL-13_02', 'kirim -> "sudah terkirim", kembali ke Profile, 1 baris di tabel',
    /Terima kasih!/.test(s.dlg) && /sudah terkirim/.test(s.dlg) && r2.length === 1 && r2[0].pesan === M1 && r2[0].kategori === null && r2[0].rating === null,
    `dialog="${s.dlg.replace(/\n+/g, ' / ')}", url=${p.url()}, DB: ${ringkas(r2)}`);
  // Di web dialog sukses menahan halaman sampai OK, jadi tidak bisa difoto saat tampil.
  // Teksnya digambar ulang di atas halaman tujuan (Profile) supaya hasil suksesnya terlihat.
  await s.shotDlg('DUPL-13_02');

  // 3. Tombol diketuk dua kali cepat saat request diperlambat -> hanya 1 request, 1 baris baru
  await bukaFeedback();
  const M2 = 'Tes feedback: double click.';
  await P(PH).fill(M2); await wait(400);
  s.delay = 2500; s.delayOn = (m, u) => m === 'POST' && u.endsWith('/api/feedback');
  const k3 = kirimApi();
  s.dlg = '';
  await tombol().dblclick();
  await wait(600);
  const spinner = await p.getByRole('progressbar').count() > 0;
  await s.shot('DUPL-13_03');
  await p.waitForURL(/\/profile$/, { timeout: 30000 }); await T('Personal Details').first().waitFor({ timeout: 30000 }); await wait(800);
  s.delay = 0; s.delayOn = null;
  const r3 = baris(id1);
  h.ok('DUPL-13_03', 'double click saat mengirim -> spinner, 1 request, 1 baris baru',
    spinner && kirimApi() - k3 === 1 && r3.length === 2 && r3[1].pesan === M2 && /sudah terkirim/.test(s.dlg),
    `spinner=${spinner}, request=${kirimApi() - k3}, dialog="${s.dlg.replace(/\n+/g, ' / ')}", DB: ${ringkas(r3)}`);

  // 4. Server mati -> pesan gagal, tetap di halaman Feedback, teks tidak hilang, tidak ada baris baru
  await bukaFeedback();
  const M3 = 'Tes feedback: dikirim saat server mati.';
  await P(PH).fill(M3); await wait(400);
  s.offline = true; s.dlg = '';
  await tombol().click(); await wait(2500);
  const isi4 = await P(PH).inputValue();
  const aktif4 = !(await nonaktif());
  const r4 = baris(id1);
  h.ok('DUPL-13_04', 'server mati -> "Gagal mengirim", teks tetap ada, tidak tersimpan',
    /Gagal mengirim/.test(s.dlg) && /Gagal terhubung ke server/.test(s.dlg) && p.url().endsWith('/feedback') && isi4 === M3 && aktif4 && r4.length === 2,
    `dialog="${s.dlg.replace(/\n+/g, ' / ')}", url=${p.url()}, isi="${isi4}", tombol aktif=${aktif4}, DB: ${ringkas(r4)}`);
  await s.shotDlg('DUPL-13_04');

  // 5. Server hidup lagi -> teks yang sama langsung dikirim ulang tanpa diketik lagi
  s.offline = false; s.dlg = '';
  await tombol().click();
  await p.waitForURL(/\/profile$/, { timeout: 30000 }); await T('Personal Details').first().waitFor({ timeout: 30000 }); await wait(800);
  const r5 = baris(id1);
  h.ok('DUPL-13_05', 'server hidup lagi -> kirim ulang teks yang sama, tersimpan',
    /sudah terkirim/.test(s.dlg) && r5.length === 3 && r5[2].pesan === M3,
    `dialog="${s.dlg.replace(/\n+/g, ' / ')}", url=${p.url()}, DB: ${ringkas(r5)}`);
  await s.shotDlg('DUPL-13_05');
  await s.b.close();

  // ---- Lewat API
  const sesi2 = await h.akunBaru('tes-fb-2@example.com', 'Tes Feedback API');
  const id2 = sesi2.user.id;
  const kirim = (body, token = sesi2.token) => h.api('POST', '/api/feedback', body, token);

  // 6. Tanpa login
  const r6 = await kirim({ pesan: 'Tanpa token' }, null);
  h.ok('DUPL-13_06', 'tanpa token -> 401, tidak tersimpan', r6.status === 401 && baris(id2).length === 0,
    `${r6.status} ${r6.json?.message} | DB: ${ringkas(baris(id2))}`);

  // 7-9. Nilai yang valid
  const r7 = await kirim({ pesan: 'Saran: tambah menu sarapan.', kategori: 'suggestion', rating: 5 });
  const d7 = baris(id2);
  h.ok('DUPL-13_07', "kategori 'suggestion', rating 5 -> 201, tersimpan",
    r7.status === 201 && d7.length === 1 && d7[0].kategori === 'suggestion' && d7[0].rating === 5,
    `${r7.status} ${JSON.stringify(r7.json)} | DB: ${ringkas(d7)}`);

  const r8 = await kirim({ pesan: '  Bug: angka kalori tidak berubah.  ', kategori: 'issue', rating: 1 });
  const d8 = baris(id2);
  h.ok('DUPL-13_08', "kategori 'issue', rating 1, spasi di awal/akhir -> 201, spasi dibuang",
    r8.status === 201 && d8.length === 2 && d8[1].kategori === 'issue' && d8[1].rating === 1 && d8[1].pesan === 'Bug: angka kalori tidak berubah.',
    `${r8.status} | DB: ${ringkas(d8)}`);

  const P1000 = 'Feedback panjang. '.repeat(60).slice(0, 1000);
  const r9 = await kirim({ pesan: P1000, kategori: null, rating: null });
  const d9 = baris(id2);
  h.ok('DUPL-13_09', 'pesan tepat 1000 karakter, kategori & rating null -> 201, disimpan NULL',
    r9.status === 201 && d9.length === 3 && d9[2].pesan.length === 1000 && d9[2].kategori === null && d9[2].rating === null,
    `${r9.status} | DB: ${ringkas(d9)}`);

  // 10-12. Nilai tidak valid -> semuanya 400 dan tidak ada baris baru
  const cekTolak = async (kode, nama, daftar) => {
    const sebelum = baris(id2).length;
    const hasil = [];
    let semua400 = true;
    for (const [ket, body] of daftar) {
      const r = await kirim(body);
      hasil.push(`${ket}: ${r.status} "${r.json?.message}"`);
      if (r.status !== 400) semua400 = false;
    }
    const sesudah = baris(id2).length;
    h.ok(kode, nama, semua400 && sesudah === sebelum, hasil.join('; ') + ` | baris ${sebelum} -> ${sesudah}`);
  };
  await cekTolak('DUPL-13_10', 'pesan tidak valid -> 400', [
    ['tanpa pesan', { kategori: 'issue' }],
    ['pesan ""', { pesan: '' }],
    ['pesan spasi', { pesan: '   ' }],
    ['pesan 1001 karakter', { pesan: P1000 + 'x' }],
    ['pesan angka 123', { pesan: 123 }],
  ]);
  await cekTolak('DUPL-13_11', 'kategori tidak valid -> 400', [
    ["kategori 'bug'", { pesan: 'Tes kategori', kategori: 'bug' }],
    ["kategori 'Issue'", { pesan: 'Tes kategori', kategori: 'Issue' }],
    ['kategori angka 1', { pesan: 'Tes kategori', kategori: 1 }],
  ]);
  await cekTolak('DUPL-13_12', 'rating tidak valid -> 400', [
    ['rating 0', { pesan: 'Tes rating', rating: 0 }],
    ['rating 6', { pesan: 'Tes rating', rating: 6 }],
    ['rating 3.5', { pesan: 'Tes rating', rating: 3.5 }],
    ['rating "5"', { pesan: 'Tes rating', rating: '5' }],
    ['rating true', { pesan: 'Tes rating', rating: true }],
  ]);
};

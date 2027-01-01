// DUPL-01 no. 15-33: OTP verifikasi email, aturan password, dan batas login gagal.
// Kode OTP dibaca dari EMAIL_FOLDER. Supaya tidak perlu menunggu 1-60 menit, kolom waktu di
// database dimundurkan (jeda kirim ulang, kedaluwarsa kode, batas 1 jam, kunci login).
module.exports = async (h) => {
  const PW = 'Password123';
  const daftar = (email, nama = 'Tes Otp', password = PW) => h.api('POST', '/api/auth/register', { nama, email, password });
  const verif = (email, kode) => h.api('POST', '/api/auth/otp/verify', { email, kode });
  const resend = (email) => h.api('POST', '/api/auth/otp/resend', { email });
  const login = (email, password = PW, perangkat) => h.api('POST', '/api/auth/login', { email, password, perangkat });
  const id = (email) => h.db(`select id_pengguna id from pengguna where email='${email}'`)[0]?.id;
  const kodeTerbaru = (email) => h.db(`select * from kode_otp where id_pengguna=${id(email)} order by id_kode desc limit 1`)[0];
  const mundurkan = (email, detik) => h.db(`update kode_otp set dibuat_pada = dibuat_pada - interval ${detik} second where id_pengguna=${id(email)}`);
  const lain = (kode) => String((Number(kode) + 1) % 1e6).padStart(6, '0');
  const j = (r) => `${r.status} ${r.json?.message ?? ''}`;

  // ================= OTP =================
  const A = 'tes-otp-1@example.com';
  h.catatAkun(A);
  const r15 = await daftar(A);
  const o1 = await h.kodeOtp(A);
  const k1 = kodeTerbaru(A);
  const durasi = h.db(`select timestampdiff(second, dibuat_pada, kedaluwarsa_pada) d from kode_otp where id_kode=${k1.id_kode}`)[0].d;
  h.ok('DUPL-01_15', 'register -> email berisi kode 6 digit berlaku 10 menit; database hanya menyimpan hash',
    r15.status === 201 && r15.json.berlakuDetik === 600 && r15.json.kirimUlangDetik === 60 && /^\d{6}$/.test(o1.kode ?? '') &&
      o1.email.subjek.includes(o1.kode) && /berlaku 10 menit/.test(o1.email.teks) && k1.kode_hash.length === 64 &&
      !k1.kode_hash.includes(o1.kode) && durasi === 600,
    `${j(r15)} | subjek "${o1.email.subjek}" | kode_hash ${k1.kode_hash.length} karakter | kedaluwarsa ${durasi} detik setelah dibuat`);

  const r16 = await resend(A);
  h.ok('DUPL-01_16', 'kirim ulang sebelum 60 detik ditolak',
    r16.status === 429 && /^Tunggu \d+ detik sebelum meminta kode baru\.$/.test(r16.json.message) && r16.json.tungguDetik > 0 &&
      r16.json.tungguDetik <= 60 && h.jumlahEmail(A) === 1,
    `${j(r16)} | tungguDetik ${r16.json.tungguDetik} | jumlah email ${h.jumlahEmail(A)}`);

  const r17a = await verif(A, '12ab56'), r17b = await verif(A, '12345');
  const coba17 = kodeTerbaru(A).percobaan_gagal;
  // Di layar: login (belum verifikasi) -> halaman kode, hitung mundur kirim ulang, hanya angka yang masuk
  const s = await h.buka(); const { p, T, P, L, wait } = s;
  await p.goto(h.APP + '/login', { timeout: 200000 }); await T('Welcome back').waitFor({ timeout: 180000 }); await wait(800);
  await P('e.g janedoe@gmail.com').fill(A); await P('****************').fill(PW); await T('Log In').last().click();
  await T('Verify Your Email').waitFor(); await wait(1200);
  const jeda = (await s.body()).match(/Resend in \d:\d\d/)?.[0];
  const adaTombol = await T('Resend Code').count();
  await L('Verification code').fill('12ab34'); await wait(400);
  const isiUi = await L('Verification code').inputValue();
  h.ok('DUPL-01_17', 'kode harus 6 digit angka: API menolak, layar hanya menerima angka; hitung mundur kirim ulang tampil',
    r17a.status === 400 && r17a.json.message === 'Kode harus 6 digit angka.' && r17b.status === 400 && coba17 === 0 &&
      isiUi === '1234' && !!jeda && adaTombol === 0,
    `"12ab56": ${j(r17a)} | "12345": ${j(r17b)} | percobaan terpakai ${coba17} | diketik "12ab34" -> "${isiUi}" | "${jeda}", tombol Resend Code: ${adaTombol}`);
  await s.shot('DUPL-01_17');

  // Jeda 60 detik dilewati: login lagi -> tombol Resend Code aktif -> kode baru, kode lama tidak berlaku
  mundurkan(A, 61);
  await T('Back to Log In').click(); await T('Welcome back').waitFor(); await P('****************').fill(PW);
  await T('Log In').last().click(); await T('Verify Your Email').waitFor(); await wait(800);
  await T('Resend Code').click(); await wait(1500);
  const b18 = await s.body();
  const o2 = await h.kodeOtp(A, { setelah: 1 });
  const r18 = await verif(A, o1.kode);
  h.ok('DUPL-01_18', 'Resend Code setelah 60 detik -> email baru; kode lama tidak berlaku',
    b18.includes('Kode baru sudah dikirim ke email kamu.') && /Resend in (1:00|0:5\d)/.test(b18) && o2.jumlah === 2 &&
      o2.kode !== o1.kode && r18.status === 400 && /^Kode salah\. Sisa 4 percobaan\.$/.test(r18.json.message),
    `layar: "${(b18.match(/Kode baru[^.]*\./) || [''])[0]}", "${(b18.match(/Resend in \d:\d\d/) || [''])[0]}" | jumlah email ${o2.jumlah} | kode lama: ${j(r18)}`);
  await s.shot('DUPL-01_18');

  // Kode kedaluwarsa (10 menit dilewati)
  h.db(`update kode_otp set kedaluwarsa_pada = now() - interval 1 second where id_kode=${kodeTerbaru(A).id_kode}`);
  await L('Verification code').fill(o2.kode); await wait(1500);
  const b19 = await s.body();
  const r19 = await verif(A, o2.kode);
  h.ok('DUPL-01_19', 'kode kedaluwarsa ditolak, walaupun kodenya benar',
    b19.includes('Kode sudah kedaluwarsa. Minta kode baru.') && b19.includes('Code expired') && r19.status === 410 &&
      !(await s.body()).includes('Log Ingredients'),
    `layar: "${(b19.match(/Kode sudah[^.]*\.[^.]*\./) || [''])[0]}", "${(b19.match(/Code expired[^.]*\./) || [''])[0]}" | API: ${j(r19)}`);
  await s.shot('DUPL-01_19');
  await s.b.close();

  // Kode salah 5 kali -> kode itu tidak bisa dipakai lagi, walaupun kemudian kode benar dimasukkan
  mundurkan(A, 61);
  const r20a = await resend(A);
  const o3 = await h.kodeOtp(A, { setelah: 2 });
  const jawab20 = [];
  for (let i = 0; i < 5; i++) jawab20.push(await verif(A, lain(o3.kode)));
  const r20b = await verif(A, o3.kode);
  h.ok('DUPL-01_20', 'kode salah 5 kali -> harus minta kode baru',
    r20a.status === 200 && jawab20.slice(0, 4).map((r) => r.json.message).join('|') ===
      'Kode salah. Sisa 4 percobaan.|Kode salah. Sisa 3 percobaan.|Kode salah. Sisa 2 percobaan.|Kode salah. Sisa 1 percobaan.' &&
      jawab20[4].status === 429 && jawab20[4].json.message === 'Kode salah 5 kali. Minta kode baru.' && r20b.status === 429,
    jawab20.map(j).join(' / ') + ` | kode benar sesudahnya: ${j(r20b)}`);

  // Maksimal 5 kode per jam (sekarang sudah 3 kode)
  const kirim21 = [];
  for (let i = 0; i < 3; i++) { mundurkan(A, 61); kirim21.push(await resend(A)); }
  const jam21 = h.db(`select count(*) n from kode_otp where id_pengguna=${id(A)} and dibuat_pada > now() - interval 1 hour`)[0].n;
  mundurkan(A, 3600);
  const r21 = await resend(A);
  const o6 = await h.kodeOtp(A, { setelah: 5 });
  h.ok('DUPL-01_21', 'maksimal 5 kode per jam; lewat 1 jam boleh lagi',
    kirim21[0].status === 200 && kirim21[1].status === 200 && kirim21[2].status === 429 &&
      /^Sudah 5 kode dikirim dalam 1 jam terakhir\. Coba lagi dalam \d+ menit\.$/.test(kirim21[2].json.message) && jam21 === 5 &&
      r21.status === 200 && o6.jumlah === 6,
    kirim21.map(j).join(' / ') + ` | kode dalam 1 jam: ${jam21} | setelah 1 jam: ${j(r21)} | total email ${o6.jumlah}`);

  const r22a = await verif(A, o6.kode);
  const r22b = await verif(A, o6.kode), r22c = await resend(A), r22d = await daftar(A);
  h.ok('DUPL-01_22', 'email yang sudah terverifikasi: verifikasi, kirim ulang, dan daftar lagi ditolak',
    r22a.status === 200 && !!r22a.json.token && r22b.status === 409 && r22c.status === 409 && r22d.status === 409,
    `kode benar: ${r22a.status} token ${r22a.json.token ? 'ada' : 'tidak ada'} | verifikasi lagi: ${j(r22b)} | kirim ulang: ${j(r22c)} | daftar lagi: ${j(r22d)}`);

  // Daftar ulang email yang belum diverifikasi: nama & password diganti
  const B = 'tes-otp-2@example.com';
  h.catatAkun(B);
  const r23a = await daftar(B, 'Tes Otp Dua', PW);
  const r23b = await daftar(B, 'Tes Otp Baru', 'Password#456');
  const nama23 = h.db(`select nama from pengguna where email='${B}'`)[0].nama;
  const r23c = await login(B, 'Password#456'), r23d = await login(B, PW);
  h.ok('DUPL-01_23', 'daftar ulang email yang belum diverifikasi -> data diganti, kode lama tetap dipakai',
    r23a.status === 201 && r23b.status === 201 && /sudah dikirim sebelumnya/.test(r23b.json.message) && h.jumlahEmail(B) === 1 &&
      nama23 === 'Tes Otp Baru' && r23c.status === 403 && r23c.json.code === 'EMAIL_BELUM_VERIFIKASI' && r23d.status === 401,
    `daftar 1: ${r23a.status} | daftar 2: ${j(r23b)} | email ${h.jumlahEmail(B)} | nama "${nama23}" | login password baru: ${r23c.status} ${r23c.json.code} | password lama: ${r23d.status}`);

  // ================= Aturan password =================
  for (const e of ['tes-pw-1', 'tes-pw-2', 'tes-pw-3', 'tes-pw-9']) h.catatAkun(e + '@example.com');
  const r24 = await daftar('tes-pw-1@example.com', 'Tes Password', 'Password#123');
  h.ok('DUPL-01_24', 'password "Password#123" (simbol #) diterima', r24.status === 201, j(r24));

  const kasus25 = [
    ['password123', 'Password harus mengandung huruf besar.'],
    ['PASSWORD!!', 'Password harus mengandung huruf kecil dan angka.'],
    ['abc', 'Password harus minimal 8 karakter, serta mengandung huruf besar dan angka.'],
    ['!!!!', 'Password harus minimal 8 karakter, serta mengandung huruf kecil, huruf besar, dan angka.'],
    ['Pass 1234', 'Password tidak boleh mengandung spasi.'],
  ];
  const hasil25 = [];
  for (const [pw, harap] of kasus25) { const r = await daftar('tes-pw-9@example.com', 'Tes Password', pw); hasil25.push([pw, r, harap]); }
  h.ok('DUPL-01_25', 'password ditolak dengan pesan yang menyebut syarat yang belum terpenuhi',
    hasil25.every(([, r, harap]) => r.status === 400 && r.json.message === harap),
    hasil25.map(([pw, r]) => `"${pw}": ${j(r)}`).join(' / '));

  const pw64 = 'Aa1#' + 'x'.repeat(60), pw65 = pw64 + 'x';
  const r26a = await daftar('tes-pw-2@example.com', 'Tes Password', pw64), r26b = await daftar('tes-pw-9@example.com', 'Tes Password', pw65);
  h.ok('DUPL-01_26', 'password 64 karakter diterima, 65 ditolak',
    r26a.status === 201 && r26b.status === 400 && r26b.json.message === 'Password maksimal 64 karakter.', `64: ${j(r26a)} | 65: ${j(r26b)}`);

  // Di layar Register: pesan yang sama tampil sebelum data dikirim, lalu "Password#123" diterima
  const s2 = await h.buka();
  await s2.p.goto(h.APP + '/register', { timeout: 200000 }); await s2.T('Create Account').waitFor({ timeout: 180000 }); await s2.wait(800);
  await s2.P('e.g. Jane Doe').fill('Tes Password'); await s2.P('e.g. janedoe@gmail.com').fill('tes-pw-3@example.com');
  await s2.P('Min. 8 chars, A-Z, a-z, 0-9').fill('password#123'); await s2.P('Re-enter your password').fill('password#123');
  await s2.T('Sign Up').last().click(); await s2.wait(800);
  const b27 = await s2.body();
  const kirim27 = s2.hit['POST /api/auth/register'] || 0;
  await s2.shot('DUPL-01_27');
  await s2.P('Min. 8 chars, A-Z, a-z, 0-9').fill('Password#123'); await s2.P('Re-enter your password').fill('Password#123');
  await s2.T('Sign Up').last().click(); await s2.T('Verify Your Email').waitFor(); await s2.wait(600);
  h.ok('DUPL-01_27', 'Register: "password#123" ditolak di layar dengan pesan huruf besar; "Password#123" lanjut ke halaman kode',
    b27.includes('Password harus mengandung huruf besar.') && kirim27 === 0 && s2.p.url().includes('/verify-email'),
    `pesan tampil: ${b27.includes('Password harus mengandung huruf besar.')} | request register sebelum diperbaiki: ${kirim27} | sesudah: ${s2.p.url()}`);
  await s2.shot('DUPL-01_27b');
  await s2.b.close();

  // ================= Batas login gagal =================
  const C = 'tes-lock-1@example.com';
  const { perangkat: pC } = await h.akunBaru(C, 'Tes Kunci'); // perangkat tepercaya: login benar tanpa kode login
  const gagal28 = [];
  for (let i = 0; i < 4; i++) gagal28.push(await login(C, 'Salah12345'));
  h.ok('DUPL-01_28', 'login gagal 1-4 kali: ditolak, peringatan sisa percobaan mulai percobaan ke-3',
    gagal28.every((r) => r.status === 401) && gagal28.map((r) => r.json.message).join('|') ===
      'Email atau password salah.|Email atau password salah.|' +
      'Email atau password salah. Sisa 2 percobaan sebelum login dikunci 15 menit.|' +
      'Email atau password salah. Sisa 1 percobaan sebelum login dikunci 15 menit.',
    gagal28.map(j).join(' / '));

  const r29 = await login(C, 'Salah12345');
  h.ok('DUPL-01_29', 'gagal ke-5 -> login dikunci 15 menit',
    r29.status === 429 && r29.json.code === 'LOGIN_DIKUNCI' && r29.json.message === 'Email atau password salah 5 kali. Login dikunci selama 15 menit.' &&
      r29.json.tungguDetik > 890 && r29.json.tungguDetik <= 900,
    `${j(r29)} | tungguDetik ${r29.json.tungguDetik}`);

  const r30 = await login(C, PW, pC);
  const s3 = await h.buka();
  await s3.p.goto(h.APP + '/login', { timeout: 200000 }); await s3.T('Welcome back').waitFor({ timeout: 180000 }); await s3.wait(800);
  await s3.P('e.g janedoe@gmail.com').fill(C); await s3.P('****************').fill(PW); s3.dlg = '';
  await s3.T('Log In').last().click(); await s3.wait(1500);
  h.ok('DUPL-01_30', 'saat terkunci, password benar pun ditolak; layar menampilkan "Login Dikunci"',
    r30.status === 429 && r30.json.message === 'Terlalu banyak percobaan login yang gagal. Coba lagi dalam 15 menit.' &&
      /Login Dikunci/.test(s3.dlg) && /Coba lagi dalam 15 menit/.test(s3.dlg) && await s3.T('Welcome back').count() === 1,
    `API: ${j(r30)} | dialog: ${s3.dlg.replace(/\n/g, ' / ')}`);
  await s3.shotDlg('DUPL-01_30');
  await s3.b.close();

  // 15 menit dilewati
  h.db(`update login_gagal set terkunci_sampai = now() - interval 1 second, gagal_pertama_pada = gagal_pertama_pada - interval 16 minute where email='${C}'`);
  const r31 = await login(C, PW, pC);
  const sisa31 = h.db(`select count(*) n from login_gagal where email='${C}'`)[0].n;
  h.ok('DUPL-01_31', 'setelah kunci berakhir, password benar -> login berhasil dan hitungan dihapus',
    r31.status === 200 && !!r31.json.token && sisa31 === 0, `${r31.status} token ${r31.json.token ? 'ada' : 'tidak ada'} | baris login_gagal: ${sisa31}`);

  const gagal32 = [];
  for (let i = 0; i < 4; i++) gagal32.push(await login(C, 'Salah12345'));
  const r32a = await login(C, PW, pC), r32b = await login(C, 'Salah12345');
  h.ok('DUPL-01_32', 'login berhasil me-reset hitungan gagal',
    gagal32[3].status === 401 && r32a.status === 200 && r32b.status === 401 && r32b.json.sisaPercobaan === 4,
    `4 gagal: ${gagal32.map((r) => r.status).join(',')} | benar: ${r32a.status} | gagal lagi: ${j(r32b)}, sisaPercobaan ${r32b.json.sisaPercobaan}`);

  const X = 'tes-lock-x@example.com';
  h.catatAkun(X);
  const gagal33 = [];
  for (let i = 0; i < 6; i++) gagal33.push(await login(X, 'Salah12345'));
  h.ok('DUPL-01_33', 'email tidak terdaftar diperlakukan sama (tidak membocorkan email mana yang terdaftar)',
    gagal33.slice(0, 4).every((r, i) => r.status === 401 && r.json.message === gagal28[i].json.message) &&
      gagal33[4].status === 429 && gagal33[4].json.message === r29.json.message && gagal33[5].json.message === r30.json.message,
    gagal33.map(j).join(' / '));
};

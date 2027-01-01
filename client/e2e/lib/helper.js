/* global __dirname */
// Helper bersama untuk skrip uji UI (end-to-end). Dipakai oleh semua file di e2e/spesifikasi.
// Konfigurasi lewat variabel lingkungan (lihat e2e/README.md):
//   E2E_APP    alamat aplikasi web Expo   (default http://localhost:8081)
//   E2E_API    alamat server API          (default http://localhost:5000)
//   E2E_SHOTS  folder screenshot          (default e2e/hasil/screenshots)
//   CHROME_PATH  lokasi chrome.exe, kalau Chrome tidak ditemukan otomatis
//   EMAIL_FOLDER folder email OTP dari server (default: EMAIL_FOLDER di server/.env)
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const crypto = require('crypto');

const APP = (process.env.E2E_APP || 'http://localhost:8081').replace(/\/+$/, '');
const API = (process.env.E2E_API || 'http://localhost:5000').replace(/\/+$/, '');
const HASIL = path.join(__dirname, '..', 'hasil');
const SERVER = path.resolve(__dirname, '../../../server');
const SHOTS = process.env.E2E_SHOTS ? path.resolve(process.env.E2E_SHOTS) : path.join(HASIL, 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

// Query langsung ke database server (memakai server/.env)
const db = (q) => {
  const o = execFileSync('node', [path.join(__dirname, 'db-query.js'), q], { env: process.env }).toString();
  return JSON.parse(o || '[]');
};

async function api(method, p, body, token) {
  const r = await fetch(API + p, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await r.json(); } catch {}
  return { status: r.status, json };
}

// ---- Email OTP. Server yang dipakai skrip uji harus dijalankan dengan EMAIL_FOLDER,
// supaya email ditulis sebagai file .json (tidak dikirim) dan kodenya bisa dibaca di sini.
// Path relatif dihitung dari folder server (sama seperti server membacanya).
function folderEmail() {
  let f = process.env.EMAIL_FOLDER;
  if (!f) {
    try { f = require(path.join(SERVER, 'node_modules/dotenv')).parse(fs.readFileSync(path.join(SERVER, '.env'))).EMAIL_FOLDER; } catch {}
  }
  return f?.trim() ? path.resolve(SERVER, f.trim()) : null;
}
function daftarEmail(alamat) {
  const folder = folderEmail();
  if (!folder || !fs.existsSync(folder)) return [];
  return fs.readdirSync(folder).filter((n) => n.endsWith('.json')).sort()
    .map((n) => { try { return { file: path.join(folder, n), ...JSON.parse(fs.readFileSync(path.join(folder, n), 'utf8')) }; } catch { return null; } })
    .filter((e) => e && e.ke === alamat);
}
const jumlahEmail = (alamat) => daftarEmail(alamat).length;
// Kode 6 digit dari email terbaru; menunggu sampai ada lebih dari `setelah` email untuk alamat itu
async function kodeOtp(alamat, { setelah = 0, tunggu = 10000 } = {}) {
  if (!folderEmail()) throw new Error('EMAIL_FOLDER belum diatur: jalankan server dan skrip uji dengan EMAIL_FOLDER yang sama (lihat e2e/README.md)');
  const t0 = Date.now();
  for (;;) {
    const d = daftarEmail(alamat);
    if (d.length > setelah) return { kode: /\b(\d{6})\b/.exec(d[d.length - 1].teks)?.[1], email: d[d.length - 1], jumlah: d.length };
    if (Date.now() - t0 > tunggu) throw new Error(`email OTP untuk ${alamat} tidak ditemukan di ${folderEmail()}`);
    await new Promise((r) => setTimeout(r, 300));
  }
}

// ---- Akun sementara. Hanya email tes-…@example.com yang boleh dihapus skrip uji
// (akun demo juga memakai @example.com, jadi awalan tes- wajib).
const EMAIL_UJI = /^tes-[\w.+-]+@example\.com$/;
const akunDibuat = new Set();
function hapusAkun(email) {
  if (!EMAIL_UJI.test(email)) throw new Error('Menolak menghapus akun bukan uji: ' + email);
  db(`delete from pengguna where email='${email}'`);
  db(`delete from login_gagal where email='${email}'`);
  for (const e of daftarEmail(email)) fs.rmSync(e.file, { force: true });
}
// Menandai email akun uji sudah terverifikasi langsung di database (tanpa kode OTP),
// untuk spesifikasi yang tidak menguji OTP
function verifikasiLangsung(email) {
  if (!EMAIL_UJI.test(email)) throw new Error('Menolak mengubah akun bukan uji: ' + email);
  db(`update pengguna set email_terverifikasi_pada=now() where email='${email}'`);
}
// Perangkat tepercaya untuk akun uji langsung di database (tanpa kode OTP login), untuk spesifikasi
// yang tidak menguji OTP login. Kembalikan token aslinya (dikirim saat login / disimpan di browser).
function perangkatLangsung(email) {
  if (!EMAIL_UJI.test(email)) throw new Error('Menolak mengubah akun bukan uji: ' + email);
  const token = crypto.randomBytes(32).toString('hex');
  db(`insert into perangkat_tepercaya (id_pengguna, token_hash, kedaluwarsa_pada)
      select id_pengguna, sha2('${token}', 256), now() + interval 30 day from pengguna where email='${email}'`);
  return token;
}
// Dicatat supaya dihapus otomatis oleh runner setelah spesifikasi selesai
function catatAkun(email) {
  hapusAkun(email);
  akunDibuat.add(email);
}
// Akun sementara: dihapus dulu kalau sisa dari percobaan sebelumnya, lalu dibuat baru lewat API.
// Emailnya langsung ditandai terverifikasi dan diberi satu perangkat tepercaya, jadi login tidak
// meminta kode OTP (OTP diuji di spesifikasi auth, otp, lupa, dan perangkat).
// perangkat = token perangkat tepercaya, untuk login lewat API atau buka({ perangkat }).
async function akunBaru(email, nama) {
  catatAkun(email);
  const reg = await api('POST', '/api/auth/register', { nama, email, password: 'Password123' });
  if (reg.status !== 201) throw new Error('register gagal ' + JSON.stringify(reg));
  verifikasiLangsung(email);
  const perangkat = perangkatLangsung(email);
  const log = await api('POST', '/api/auth/login', { email, password: 'Password123', perangkat });
  if (log.status !== 200) throw new Error('login gagal ' + JSON.stringify(log));
  return { token: log.json.token, user: log.json.user, perangkat };
}

// ---- Pencatatan hasil
let hasil = [];
function ok(kode, nama, cond, info = '') {
  hasil.push({ kode, nama, lolos: !!cond, info: String(info) });
  console.log(cond ? '  OK  ' : '  BEDA', kode.padEnd(11), nama, info ? '| ' + String(info).slice(0, 220) : '');
}
function simpanJson(file, data) {
  fs.mkdirSync(HASIL, { recursive: true });
  fs.writeFileSync(path.join(HASIL, file), JSON.stringify(data, null, 2));
}

// ---- Browser
const browserTerbuka = new Set();
function opsiChrome() {
  if (process.env.CHROME_PATH) return { executablePath: process.env.CHROME_PATH };
  const win = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  return fs.existsSync(win) ? { executablePath: win } : { channel: 'chrome' };
}

// perangkat: { email: token } -> browser dianggap perangkat yang sudah pernah lolos kode OTP login
async function buka({ width = 390, height = 844, touch = false, sesi = null, perangkat = null } = {}) {
  const b = await chromium.launch(opsiChrome());
  browserTerbuka.add(b);
  b.on('disconnected', () => browserTerbuka.delete(b));
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  const p = await ctx.newPage();
  p.setDefaultTimeout(25000);
  p.on('pageerror', (e) => console.log('  PAGEERROR', e.message.slice(0, 200)));
  // offline: semua request /api/ digagalkan (simulasi server mati)
  // delay + delayOn: request tertentu diperlambat (untuk uji tombol ditekan dua kali)
  // hit: jumlah request per "METHOD /path"; chatRecipe: resep terakhir dari /api/chat
  const s = { b, ctx, p, dlg: '', dlgMode: 'accept', offline: false, delay: 0, delayOn: null, hit: {}, chatRecipe: null };
  p.on('dialog', (d) => { s.dlg = d.message(); if (s.dlgMode === 'dismiss') d.dismiss(); else d.accept(); });
  await p.route('**/api/**', async (r) => {
    const u = r.request().url(), m = r.request().method();
    const key = m + ' ' + new URL(u).pathname;
    s.hit[key] = (s.hit[key] || 0) + 1;
    if (s.offline) return r.abort();
    if (s.delay && s.delayOn && s.delayOn(m, u)) await new Promise((x) => setTimeout(x, s.delay));
    if (m === 'POST' && u.endsWith('/api/chat')) {
      const res = await r.fetch({ timeout: 120000 });
      try { s.chatRecipe = (await res.json()).reply?.recipe ?? null; } catch {}
      return r.fulfill({ response: res });
    }
    return r.continue();
  });
  // Toast error mode development muncul saat server disimulasikan mati dan bisa menutupi tombol
  await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('style');
    c.textContent = '#error-toast{display:none !important}';
    document.head.append(c);
  }));
  if (sesi) await p.addInitScript((x) => localStorage.setItem('maseh.session', x), JSON.stringify(sesi));
  if (perangkat) await p.addInitScript((x) => localStorage.setItem('maseh.perangkat', x), JSON.stringify(perangkat));
  // Token perangkat yang tersimpan di browser ini (diisi aplikasi setelah kode OTP benar)
  s.perangkatTersimpan = async () => JSON.parse((await p.evaluate(() => localStorage.getItem('maseh.perangkat'))) || '{}');
  const V = (x) => x.filter({ visible: true });
  s.wait = (ms) => p.waitForTimeout(ms);
  s.V = V;
  s.T = (t, exact = true) => V(p.getByText(t, { exact }));
  s.L = (t) => V(p.getByLabel(t, { exact: true }));
  s.P = (t) => V(p.getByPlaceholder(t, { exact: true }));
  s.body = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
  s.go = async (tab) => { await p.getByText(tab, { exact: true }).last().click(); await s.wait(1000); };
  s.items = (n) => p.locator('[role=button]', { hasText: 'Kcal' }).filter({ hasText: n });
  s.shot = async (nama) => { await s.wait(250); await p.screenshot({ path: path.join(SHOTS, nama + '.png') }); };
  // Dialog bawaan browser (alert/confirm) tidak ikut tertangkap screenshot, jadi teks dialog
  // yang tertangkap skrip digambar ulang sebagai kotak di atas halaman, lalu dihapus lagi.
  s.shotDlg = async (nama, pesan = s.dlg) => {
    await p.evaluate(([m, host]) => {
      const d = document.createElement('div');
      d.id = '__dlg';
      d.style.cssText = 'position:fixed;left:24px;right:24px;top:30%;z-index:2147483647;background:#fff;border:2px solid #444;border-radius:12px;padding:16px;font:15px/1.4 Arial,sans-serif;color:#111;box-shadow:0 8px 30px rgba(0,0,0,.45);white-space:pre-wrap';
      const h = document.createElement('div');
      h.textContent = host + ' says';
      h.style.cssText = 'font-weight:bold;margin-bottom:8px';
      const t = document.createElement('div');
      t.textContent = m;
      const f = document.createElement('div');
      f.textContent = '[dialog browser, digambar ulang oleh skrip uji]';
      f.style.cssText = 'margin-top:12px;font-size:11px;color:#777';
      d.append(h, t, f);
      document.body.append(d);
    }, [pesan || '(tidak ada dialog)', new URL(APP).host]);
    await s.shot(nama);
    await p.evaluate(() => document.getElementById('__dlg')?.remove());
  };
  // Geser baris ke kiri dengan mouse (membuka tombol Edit/Delete), kembalikan posisi y baris
  s.swipeLeft = async (loc) => {
    const r = await loc.boundingBox();
    const y = r.y + r.height / 2;
    await p.mouse.move(r.x + 250, y); await p.mouse.down();
    await p.mouse.move(r.x + 180, y, { steps: 5 }); await p.mouse.move(r.x + 100, y, { steps: 5 });
    await p.mouse.up(); await s.wait(500);
    return y;
  };
  s.swipeRight = async (loc) => {
    const r = await loc.boundingBox();
    const y = r.y + r.height / 2;
    await p.mouse.move(r.x + 60, y); await p.mouse.down();
    await p.mouse.move(r.x + 140, y, { steps: 5 }); await p.mouse.move(r.x + 260, y, { steps: 5 });
    await p.mouse.up(); await s.wait(500);
  };
  // Tombol aksi (Edit/Delete) yang muncul di baris setinggi y
  s.aksiBaris = async (label, y) => {
    for (const h of await V(p.getByText(label, { exact: true })).all()) {
      const q = await h.boundingBox();
      if (q && Math.abs(q.y + q.height / 2 - y) < 40 && q.x < 380) return q;
    }
    return null;
  };
  return s;
}

const hariIni = () => new Date().toLocaleDateString('sv-SE');

// ---- Dipakai runner
function mulai() {
  hasil = [];
  akunDibuat.clear();
}
async function selesai({ simpanAkun = false } = {}) {
  for (const b of [...browserTerbuka]) await b.close().catch(() => {});
  if (!simpanAkun) for (const e of akunDibuat) { try { hapusAkun(e); } catch (err) { console.log('  gagal hapus akun', e, err.message); } }
  return hasil;
}

module.exports = {
  buka, api, db, akunBaru, catatAkun, verifikasiLangsung, perangkatLangsung, kodeOtp, jumlahEmail, folderEmail,
  ok, simpanJson, APP, API, SHOTS, hariIni, mulai, selesai,
};

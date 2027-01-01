// routes/meals.ts
// Makanan yang dicatat pengguna (halaman Meals, Calendar, dan kartu My Target di Home).
//   GET    /api/meals/day?date=YYYY-MM-DD  -> { status, date, goal, entries: [...] }
//   GET    /api/meals/month?month=YYYY-MM  -> { status, goal, days: [{ date, calories, status }] }
//   GET    /api/meals/saved                -> { status, meals: [...] }   (daftar "My meals")
//   POST   /api/meals/log                  -> body lihat validasiLog(), balasan { status, entry, savedMeal }
//   PUT    /api/meals/log/:id              -> body lihat validasiEdit(), balasan { status, entry }
//   DELETE /api/meals/log/:id              -> { status }
//   PUT    /api/meals/goal                 -> body { calories, protein, carbs, fats }, balasan { status, goal }
//
// goal = target harian: disimpan pengguna (tabel kebutuhan_nutrisi, sama dengan Calories Goal di Personal
// Details), jika tidak ada dihitung otomatis dari profil, jika profil belum lengkap 2000 kcal.
// goal.source = 'manual' | 'auto' | 'default' (lihat Kebutuhan_Nutrisi.targetHarian). PUT /goal selalu manual.
// Tabel: menu_makanan (nama & gizi per porsi) + log_kalender (tanggal, waktu makan, porsi).

import { Router, Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { PoolConnection } from 'mysql2/promise';
import pool from '../database/connection';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { Kebutuhan_Nutrisi } from '../models/Kebutuhan_Nutrisi';
import { bulanValid, tanggalValid } from '../utils/tanggal';

const router = Router();
router.use(wajibLogin);

const WAKTU_MAKAN = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
type WaktuMakan = (typeof WAKTU_MAKAN)[number];

// Status hari di Calendar: "goal_met" jika kalori 90%–110% dari target harian,
// "partial" jika ada catatan tetapi di luar rentang itu, "not_logged" jika belum ada catatan.
const BATAS_GOAL_MET = { bawah: 0.9, atas: 1.1 };

// Asal makanan baru (kolom menu_makanan.kategori)
const KATEGORI_MENU = { manual: 'Manual', ai: 'Rekomendasi AI' } as const;

const bulat1 = (n: number) => Math.round(n * 10) / 10;

// ---------- Bentuk data yang dikirim ke client ----------

interface MenuJSON {
  id: string;
  name: string;
  calories: number; // per porsi
  protein: number;
  carbs: number;
  fats: number;
}

const KOLOM_MENU = 'm.id_menu, m.nama_menu, m.kalori, m.protein_g, m.karbo_g, m.lemak_g';

const menuDariBaris = (r: RowDataPacket): MenuJSON => ({
  id: String(r.id_menu),
  name: r.nama_menu,
  calories: Number(r.kalori) || 0,
  protein: Number(r.protein_g) || 0,
  carbs: Number(r.karbo_g) || 0,
  fats: Number(r.lemak_g) || 0,
});

// Gizi yang dimakan = gizi per porsi x porsi
function entryDariBaris(r: RowDataPacket) {
  const menu = menuDariBaris(r);
  const porsi = Number(r.porsi) || 1;
  return {
    id: String(r.id_log),
    menuId: menu.id,
    name: menu.name,
    mealType: r.waktu_makan as WaktuMakan,
    portion: porsi,
    calories: Math.round(menu.calories * porsi),
    protein: bulat1(menu.protein * porsi),
    carbs: bulat1(menu.carbs * porsi),
    fats: bulat1(menu.fats * porsi),
    // Untuk form edit, yang mengisi gizi per porsi
    perPortion: { calories: menu.calories, protein: menu.protein, carbs: menu.carbs, fats: menu.fats },
  };
}

async function bacaEntry(userId: number, idLog: number) {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT l.id_log, l.waktu_makan, l.porsi, ${KOLOM_MENU}
       FROM log_kalender l JOIN menu_makanan m ON m.id_menu = l.id_menu
      WHERE l.id_pengguna = ? AND l.id_log = ?`,
    [userId, idLog],
  );
  return rows.length ? entryDariBaris(rows[0]) : null;
}

// ---------- Validasi body POST /log ----------

interface DataMenuBaru {
  nama: string;
  kalori: number;
  protein: number;
  karbo: number;
  lemak: number;
}

interface DataLog {
  tanggal: string;
  waktu: WaktuMakan;
  porsi: number;
  idMenu: number | null;   // memilih dari "My meals"
  menuBaru: (DataMenuBaru & { simpan: boolean; kategori: string }) | null; // atau membuat makanan baru
}

// Angka wajib di dalam rentang; kosong dianggap 0 jika boleh kosong
function angka(v: unknown, min: number, max: number, bolehKosong = false): number | null {
  if (bolehKosong && (v === undefined || v === null || v === '')) return 0;
  const n = Number(v);
  return v !== null && v !== '' && Number.isFinite(n) && n >= min && n <= max ? n : null;
}

// Nama & gizi per porsi: { name, calories, protein?, carbs?, fats? }
function validasiMenu(m: any): { menu: DataMenuBaru } | { pesan: string } {
  const nama = typeof m?.name === 'string' ? m.name.trim() : '';
  const kalori = angka(m?.calories, 0, 5000);
  const protein = angka(m?.protein, 0, 1000, true);
  const karbo = angka(m?.carbs, 0, 1000, true);
  const lemak = angka(m?.fats, 0, 1000, true);

  if (!nama || nama.length > 150) return { pesan: 'Nama makanan wajib diisi (maksimal 150 karakter).' };
  if (kalori === null) return { pesan: 'Kalori harus 0–5000 kcal per porsi.' };
  if (protein === null || karbo === null || lemak === null) return { pesan: 'Protein, karbohidrat, dan lemak harus 0–1000 g.' };

  return {
    menu: { nama, kalori: Math.round(kalori), protein: bulat1(protein), karbo: bulat1(karbo), lemak: bulat1(lemak) },
  };
}

const bulat2 = (n: number) => Math.round(n * 100) / 100;

// Body PUT /log/:id: { mealType, portion, menu: { name, calories, protein?, carbs?, fats? } }
function validasiEdit(body: any): { data: { waktu: WaktuMakan; porsi: number; menu: DataMenuBaru } } | { pesan: string } {
  if (!WAKTU_MAKAN.includes(body?.mealType)) return { pesan: 'Waktu makan tidak valid.' };
  const porsi = angka(body?.portion, 0.1, 20);
  if (porsi === null) return { pesan: 'Porsi harus 0.1–20.' };
  const hasil = validasiMenu(body?.menu);
  if ('pesan' in hasil) return hasil;
  return { data: { waktu: body.mealType, porsi: bulat2(porsi), menu: hasil.menu } };
}

// Body:
//   { date, mealType, portion?, menuId }                                   -> dari "My meals"
//   { date, mealType, portion?, menu: { name, calories, protein?, carbs?, fats? }, saveToMyMeals?, source? } -> makanan baru
//     source: 'manual' (bawaan) atau 'ai' (dari rekomendasi chat AI)
function validasiLog(body: any): { data: DataLog } | { pesan: string } {
  if (!tanggalValid(body?.date)) return { pesan: 'Tanggal tidak valid.' };
  if (!WAKTU_MAKAN.includes(body?.mealType)) return { pesan: 'Waktu makan tidak valid.' };

  const porsi = body?.portion === undefined ? 1 : angka(body.portion, 0.1, 20);
  if (porsi === null) return { pesan: 'Porsi harus 0.1–20.' };

  const dasar = { tanggal: body.date as string, waktu: body.mealType as WaktuMakan, porsi: bulat2(porsi) };

  const adaMenuId = body?.menuId !== undefined && body?.menuId !== null;
  const adaMenuBaru = body?.menu !== undefined && body?.menu !== null;
  if (adaMenuId === adaMenuBaru) return { pesan: 'Pilih salah satu: menu tersimpan atau makanan baru.' };

  if (adaMenuId) {
    const idMenu = Number(body.menuId);
    if (!Number.isInteger(idMenu) || idMenu <= 0) return { pesan: 'Menu tidak ditemukan.' };
    return { data: { ...dasar, idMenu, menuBaru: null } };
  }

  const sumber = body.source ?? 'manual';
  if (sumber !== 'manual' && sumber !== 'ai') return { pesan: 'Sumber makanan tidak valid.' };
  const hasil = validasiMenu(body.menu);
  if ('pesan' in hasil) return hasil;

  return {
    data: {
      ...dasar,
      idMenu: null,
      menuBaru: {
        ...hasil.menu,
        simpan: body.saveToMyMeals === true,
        kategori: KATEGORI_MENU[sumber as keyof typeof KATEGORI_MENU],
      },
    },
  };
}

// ---------- Tulis menu_makanan ----------

async function buatMenu(conn: PoolConnection, userId: number, m: DataMenuBaru, kategori: string | null, simpan: boolean) {
  const [baru] = await conn.query<ResultSetHeader>(
    `INSERT INTO menu_makanan (id_pengguna, nama_menu, kalori, protein_g, karbo_g, lemak_g, kategori, tersimpan)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, m.nama, m.kalori, m.protein, m.karbo, m.lemak, kategori, simpan ? 1 : 0],
  );
  return baru.insertId;
}

// Makanan yang tidak disimpan ke "My meals" dihapus jika sudah tidak dipakai catatan mana pun
async function hapusMenuTakTerpakai(db: Pick<PoolConnection, 'query'>, userId: number, idMenu: number) {
  await db.query(
    `DELETE FROM menu_makanan
      WHERE id_menu = ? AND id_pengguna = ? AND tersimpan = 0
        AND NOT EXISTS (SELECT 1 FROM log_kalender WHERE id_menu = ?)`,
    [idMenu, userId, idMenu],
  );
}

// ---------- Routes ----------

router.get('/day', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const tanggal = req.query.date;
  if (!tanggalValid(tanggal)) return res.status(400).json({ status: 'error', message: 'Tanggal tidak valid.' });

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT l.id_log, l.waktu_makan, l.porsi, ${KOLOM_MENU}
       FROM log_kalender l JOIN menu_makanan m ON m.id_menu = l.id_menu
      WHERE l.id_pengguna = ? AND l.tanggal = ?
      ORDER BY l.dicatat_pada, l.id_log`,
    [userId, tanggal],
  );

  return res.json({
    status: 'success',
    date: tanggal,
    goal: await Kebutuhan_Nutrisi.targetHarian(userId),
    entries: rows.map(entryDariBaris),
  });
});

router.get('/month', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const bulan = req.query.month;
  if (!bulanValid(bulan)) return res.status(400).json({ status: 'error', message: 'Bulan tidak valid.' });

  const awal = `${bulan}-01`;
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT DATE_FORMAT(l.tanggal, '%Y-%m-%d') AS tanggal, SUM(m.kalori * l.porsi) AS kalori
       FROM log_kalender l JOIN menu_makanan m ON m.id_menu = l.id_menu
      WHERE l.id_pengguna = ? AND l.tanggal BETWEEN ? AND LAST_DAY(?)
      GROUP BY l.tanggal
      ORDER BY l.tanggal`,
    [userId, awal, awal],
  );

  const goal = await Kebutuhan_Nutrisi.targetHarian(userId);
  const days = rows.map((r) => {
    const calories = Math.round(Number(r.kalori) || 0);
    const rasio = calories / goal.calories;
    const tercapai = rasio >= BATAS_GOAL_MET.bawah && rasio <= BATAS_GOAL_MET.atas;
    return { date: r.tanggal as string, calories, status: tercapai ? 'goal_met' : 'partial' };
  });

  return res.json({ status: 'success', goal, days });
});

router.get('/saved', async (_req: Request, res: Response) => {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT ${KOLOM_MENU} FROM menu_makanan m
      WHERE m.id_pengguna = ? AND m.tersimpan = 1
      ORDER BY m.dibuat_pada DESC, m.id_menu DESC`,
    [ambilUserId(res)],
  );
  return res.json({ status: 'success', meals: rows.map(menuDariBaris) });
});

router.post('/log', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const hasil = validasiLog(req.body);
  if ('pesan' in hasil) return res.status(400).json({ status: 'error', message: hasil.pesan });
  const d = hasil.data;

  const conn = await pool.getConnection();
  let idLog: number;
  let savedMeal: MenuJSON | null = null;
  try {
    await conn.beginTransaction();

    let idMenu: number;
    if (d.idMenu !== null) {
      // Menu milik pengguna ini, atau menu umum (id_pengguna NULL)
      const [cek] = await conn.query<RowDataPacket[]>(
        'SELECT id_menu FROM menu_makanan WHERE id_menu = ? AND (id_pengguna = ? OR id_pengguna IS NULL)',
        [d.idMenu, userId],
      );
      if (cek.length === 0) {
        await conn.rollback();
        return res.status(404).json({ status: 'error', message: 'Menu tidak ditemukan.' });
      }
      idMenu = d.idMenu;
    } else {
      const m = d.menuBaru!;
      // Nama yang sama di "My meals" diganti versi terbaru. Menu lama tidak diubah,
      // supaya catatan di tanggal sebelumnya tetap sama.
      if (m.simpan) {
        await conn.query(
          'UPDATE menu_makanan SET tersimpan = 0 WHERE id_pengguna = ? AND tersimpan = 1 AND LOWER(nama_menu) = LOWER(?)',
          [userId, m.nama],
        );
      }
      idMenu = await buatMenu(conn, userId, m, m.kategori, m.simpan);
      if (m.simpan) {
        savedMeal = { id: String(idMenu), name: m.nama, calories: m.kalori, protein: m.protein, carbs: m.karbo, fats: m.lemak };
      }
    }

    const [log] = await conn.query<ResultSetHeader>(
      'INSERT INTO log_kalender (id_pengguna, id_menu, tanggal, waktu_makan, porsi) VALUES (?, ?, ?, ?, ?)',
      [userId, idMenu, d.tanggal, d.waktu, d.porsi],
    );
    idLog = log.insertId;

    await conn.commit();
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error; // ditangkap global error handler di index.ts
  } finally {
    conn.release();
  }

  return res.status(201).json({ status: 'success', entry: await bacaEntry(userId, idLog), savedMeal });
});

const TIDAK_DITEMUKAN = { status: 'error', message: 'Catatan makanan tidak ditemukan.' };

// Edit satu catatan. Menu lama tidak diubah (bisa dipakai "My meals" atau catatan tanggal lain):
// jika nama/gizinya berubah, catatan ini dipindahkan ke menu baru.
router.put('/log/:id', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const idLog = Number(req.params.id);
  if (!Number.isInteger(idLog) || idLog <= 0) return res.status(404).json(TIDAK_DITEMUKAN);
  const hasil = validasiEdit(req.body);
  if ('pesan' in hasil) return res.status(400).json({ status: 'error', message: hasil.pesan });
  const { waktu, porsi, menu } = hasil.data;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query<RowDataPacket[]>(
      `SELECT ${KOLOM_MENU}, m.kategori
         FROM log_kalender l JOIN menu_makanan m ON m.id_menu = l.id_menu
        WHERE l.id_log = ? AND l.id_pengguna = ? FOR UPDATE`,
      [idLog, userId],
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json(TIDAK_DITEMUKAN);
    }

    const lama = menuDariBaris(rows[0]);
    const sama =
      lama.name === menu.nama &&
      lama.calories === menu.kalori &&
      lama.protein === menu.protein &&
      lama.carbs === menu.karbo &&
      lama.fats === menu.lemak;
    const idMenuLama = Number(lama.id);
    const idMenu = sama ? idMenuLama : await buatMenu(conn, userId, menu, rows[0].kategori, false);

    await conn.query('UPDATE log_kalender SET id_menu = ?, waktu_makan = ?, porsi = ? WHERE id_log = ?', [
      idMenu,
      waktu,
      porsi,
      idLog,
    ]);
    if (!sama) await hapusMenuTakTerpakai(conn, userId, idMenuLama);

    await conn.commit();
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error; // ditangkap global error handler di index.ts
  } finally {
    conn.release();
  }

  return res.json({ status: 'success', entry: await bacaEntry(userId, idLog) });
});

router.delete('/log/:id', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const idLog = Number(req.params.id);
  if (!Number.isInteger(idLog) || idLog <= 0) return res.status(404).json(TIDAK_DITEMUKAN);

  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id_menu FROM log_kalender WHERE id_log = ? AND id_pengguna = ?',
    [idLog, userId],
  );
  if (rows.length === 0) return res.status(404).json(TIDAK_DITEMUKAN);
  const idMenu = rows[0].id_menu;

  await pool.query('DELETE FROM log_kalender WHERE id_log = ? AND id_pengguna = ?', [idLog, userId]);
  await hapusMenuTakTerpakai(pool, userId, idMenu);

  return res.json({ status: 'success' });
});

// Target kalori & makro harian, dari pop up "Edit Calories & Nutrients" di Home dan Meals
router.put('/goal', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const kalori = angka(req.body?.calories, 500, 10000); // sama dengan Personal Details (routes/profile.ts)
  const protein = angka(req.body?.protein, 0, 2500);
  const karbo = angka(req.body?.carbs, 0, 2500);
  const lemak = angka(req.body?.fats, 0, 2500);
  if (kalori === null) {
    return res.status(400).json({ status: 'error', message: 'Target kalori harus 500–10000 kcal.' });
  }
  if (protein === null || karbo === null || lemak === null) {
    return res.status(400).json({ status: 'error', message: 'Target protein, karbohidrat, dan lemak harus 0–2500 g.' });
  }

  await new Kebutuhan_Nutrisi(Math.round(kalori), bulat1(protein), bulat1(karbo), bulat1(lemak)).simpan(userId);
  return res.json({ status: 'success', goal: await Kebutuhan_Nutrisi.targetHarian(userId) });
});

export default router;

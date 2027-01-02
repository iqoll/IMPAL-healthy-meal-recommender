// routes/notifications.ts
// API Notifikasi untuk halaman Notification dan badge lonceng di MainHeader.
//   GET    /api/notifications              -> ?date=YYYY-MM-DD&hour=0..23&category=all|meals|water|reminders
//   GET    /api/notifications/unread-count -> ?date=YYYY-MM-DD&hour=0..23
//   POST   /api/notifications              -> buat notifikasi baru (validasi kategori, judul, pesan)
//   PATCH  /api/notifications/read-all     -> tandai semua (atau per kategori) sudah dibaca
//   PATCH  /api/notifications/:id/read     -> tandai satu notifikasi sudah dibaca
//   DELETE /api/notifications/:id          -> hapus satu notifikasi milik pengguna
// Notifikasi yang dihapus hanya ditandai (dihapus_pada), supaya sinkronisasi tidak membuatnya lagi.

import { Router, Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { keyTanggal, tanggalValid } from '../utils/tanggal';
import {
  KATEGORI_NOTIFIKASI,
  KategoriNotifikasi,
  TIPE_IKON_NOTIFIKASI,
  TipeIkonNotifikasi,
  notifikasiDariBaris,
  sinkronkanNotifikasi,
} from '../services/notifikasi';

const router = Router();
router.use(wajibLogin);

const MAKS_NOTIFIKASI = 50;
const TIDAK_DITEMUKAN = { status: 'error', message: 'Notifikasi tidak ditemukan.' };

function bacaTanggalDanJam(req: Request): { tanggal: string; jamLokal: number } | { error: string } {
  const rawDate = req.query.date;
  const tanggal = rawDate === undefined ? keyTanggal(new Date()) : rawDate;
  if (!tanggalValid(tanggal)) {
    return { error: 'Tanggal tidak valid.' };
  }

  const rawHour = req.query.hour;
  let jamLokal = new Date().getHours();
  if (rawHour !== undefined && rawHour !== '') {
    const parsed = Number(rawHour);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 23) {
      return { error: 'Jam lokal harus bilangan bulat 0–23.' };
    }
    jamLokal = parsed;
  }

  return { tanggal, jamLokal };
}

async function hitungBelumDibaca(userId: number): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS total FROM notifikasi WHERE id_pengguna = ? AND sudah_dibaca = 0 AND dihapus_pada IS NULL',
    [userId],
  );
  return Number(rows[0]?.total) || 0;
}

const idDariUrl = (req: Request) => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

router.get('/', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const waktu = bacaTanggalDanJam(req);
  if ('error' in waktu) return res.status(400).json({ status: 'error', message: waktu.error });

  const rawCategory = req.query.category;
  let kategoriFilter: KategoriNotifikasi | null = null;
  if (rawCategory !== undefined && rawCategory !== '' && rawCategory !== 'all') {
    if (!KATEGORI_NOTIFIKASI.includes(rawCategory as KategoriNotifikasi)) {
      return res.status(400).json({ status: 'error', message: 'Kategori notifikasi tidak valid.' });
    }
    kategoriFilter = rawCategory as KategoriNotifikasi;
  }

  await sinkronkanNotifikasi(userId, waktu.tanggal, waktu.jamLokal);

  const sql = kategoriFilter
    ? `SELECT id_notifikasi, kunci_unik, kategori, tipe_ikon, judul, pesan, sudah_dibaca, dibuat_pada
         FROM notifikasi
        WHERE id_pengguna = ? AND kategori = ? AND dihapus_pada IS NULL
        ORDER BY dibuat_pada DESC, id_notifikasi DESC
        LIMIT ?`
    : `SELECT id_notifikasi, kunci_unik, kategori, tipe_ikon, judul, pesan, sudah_dibaca, dibuat_pada
         FROM notifikasi
        WHERE id_pengguna = ? AND dihapus_pada IS NULL
        ORDER BY dibuat_pada DESC, id_notifikasi DESC
        LIMIT ?`;
  const params = kategoriFilter ? [userId, kategoriFilter, MAKS_NOTIFIKASI] : [userId, MAKS_NOTIFIKASI];

  const [rows] = await pool.query<RowDataPacket[]>(sql, params);
  const unreadCount = await hitungBelumDibaca(userId);

  return res.json({
    status: 'success',
    unreadCount,
    notifications: rows.map(notifikasiDariBaris),
  });
});

router.get('/unread-count', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const waktu = bacaTanggalDanJam(req);
  if ('error' in waktu) return res.status(400).json({ status: 'error', message: waktu.error });

  await sinkronkanNotifikasi(userId, waktu.tanggal, waktu.jamLokal);
  const unreadCount = await hitungBelumDibaca(userId);
  return res.json({ status: 'success', unreadCount });
});

router.post('/', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const category = req.body?.category;
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const iconType = req.body?.iconType;
  const key = typeof req.body?.key === 'string' && req.body.key.trim() ? req.body.key.trim().slice(0, 120) : null;

  if (!KATEGORI_NOTIFIKASI.includes(category)) {
    return res.status(400).json({ status: 'error', message: 'Kategori harus meals, water, atau reminders.' });
  }
  if (!title || title.length > 150) {
    return res.status(400).json({ status: 'error', message: 'Judul notifikasi wajib diisi (maksimal 150 karakter).' });
  }
  if (!message || message.length > 500) {
    return res.status(400).json({ status: 'error', message: 'Pesan notifikasi wajib diisi (maksimal 500 karakter).' });
  }

  let resolvedIcon: TipeIkonNotifikasi =
    category === 'meals' ? 'meal' : category === 'water' ? 'water' : 'reminder';
  if (iconType !== undefined && iconType !== null) {
    if (!TIPE_IKON_NOTIFIKASI.includes(iconType)) {
      return res.status(400).json({ status: 'error', message: 'Tipe ikon notifikasi tidak valid.' });
    }
    resolvedIcon = iconType as TipeIkonNotifikasi;
  }

  // Kunci yang sama dengan notifikasi yang sudah dihapus -> dihidupkan lagi sebagai notifikasi baru.
  // dihapus_pada diubah paling akhir, karena dipakai dua baris di atasnya.
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO notifikasi (id_pengguna, kunci_unik, kategori, tipe_ikon, judul, pesan)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id_notifikasi = LAST_INSERT_ID(id_notifikasi),
       kategori = VALUES(kategori),
       tipe_ikon = VALUES(tipe_ikon),
       judul = VALUES(judul),
       pesan = VALUES(pesan),
       sudah_dibaca = IF(dihapus_pada IS NULL, sudah_dibaca, 0),
       dibuat_pada = IF(dihapus_pada IS NULL, dibuat_pada, CURRENT_TIMESTAMP),
       dihapus_pada = NULL`,
    [userId, key, category, resolvedIcon, title, message],
  );

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id_notifikasi, kunci_unik, kategori, tipe_ikon, judul, pesan, sudah_dibaca, dibuat_pada
       FROM notifikasi WHERE id_notifikasi = ? AND id_pengguna = ?`,
    [result.insertId, userId],
  );

  return res.status(201).json({
    status: 'success',
    notification: notifikasiDariBaris(rows[0]),
    unreadCount: await hitungBelumDibaca(userId),
  });
});

router.patch('/read-all', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const category = req.body?.category;
  if (category !== undefined && category !== null && category !== 'all') {
    if (!KATEGORI_NOTIFIKASI.includes(category)) {
      return res.status(400).json({ status: 'error', message: 'Kategori notifikasi tidak valid.' });
    }
    await pool.query(
      'UPDATE notifikasi SET sudah_dibaca = 1 WHERE id_pengguna = ? AND kategori = ? AND sudah_dibaca = 0',
      [userId, category],
    );
  } else {
    await pool.query(
      'UPDATE notifikasi SET sudah_dibaca = 1 WHERE id_pengguna = ? AND sudah_dibaca = 0',
      [userId],
    );
  }

  return res.json({ status: 'success', unreadCount: await hitungBelumDibaca(userId) });
});

router.patch('/:id/read', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const id = idDariUrl(req);
  if (id === null) return res.status(404).json(TIDAK_DITEMUKAN);

  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE notifikasi SET sudah_dibaca = 1 WHERE id_notifikasi = ? AND id_pengguna = ? AND dihapus_pada IS NULL',
    [id, userId],
  );
  if (result.affectedRows === 0) return res.status(404).json(TIDAK_DITEMUKAN);

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id_notifikasi, kunci_unik, kategori, tipe_ikon, judul, pesan, sudah_dibaca, dibuat_pada
       FROM notifikasi WHERE id_notifikasi = ? AND id_pengguna = ?`,
    [id, userId],
  );

  return res.json({
    status: 'success',
    notification: notifikasiDariBaris(rows[0]),
    unreadCount: await hitungBelumDibaca(userId),
  });
});

router.delete('/:id', async (req: Request, res: Response) => {
  const userId = ambilUserId(res);
  const id = idDariUrl(req);
  if (id === null) return res.status(404).json(TIDAK_DITEMUKAN);

  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE notifikasi SET dihapus_pada = CURRENT_TIMESTAMP
      WHERE id_notifikasi = ? AND id_pengguna = ? AND dihapus_pada IS NULL`,
    [id, userId],
  );
  if (result.affectedRows === 0) return res.status(404).json(TIDAK_DITEMUKAN);

  return res.json({ status: 'success', unreadCount: await hitungBelumDibaca(userId) });
});

export default router;

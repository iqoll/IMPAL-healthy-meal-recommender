// Catatan makanan harian pengguna (tabel log_kalender), nilai gizinya ada di tabel menu_makanan.
//
// menu_makanan dipakai bersama oleh semua pengguna (tidak punya kolom pemilik), jadi barisnya
// tidak pernah diubah dari sini. Saat makanan diedit, log diarahkan ke menu lain yang nilainya
// sesuai, supaya catatan lain yang memakai menu yang sama tidak ikut berubah.

import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import pool from '../database/connection';

export const WAKTU_MAKAN = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type WaktuMakanLog = (typeof WAKTU_MAKAN)[number];

// Asal menu, disimpan di menu_makanan.kategori
export const KATEGORI_MENU = { ai: 'Rekomendasi AI', manual: 'Manual' } as const;
export type SumberMenu = keyof typeof KATEGORI_MENU;

export interface DataMakanan {
  name: string;
  calories: number; // kkal, bilangan bulat
  protein: number;  // gram, 1 desimal
  carbs: number;
  fats: number;
  type: WaktuMakanLog;
}

// Bentuk yang dikirim ke aplikasi (sama dengan MealEntry di client)
export interface CatatanMakan extends DataMakanan {
  id: string;
  date: string; // YYYY-MM-DD
}

// Tanggal diambil sebagai teks agar tidak bergeser karena zona waktu
const SELECT_LOG = `
  SELECT l.id_log, DATE_FORMAT(l.tanggal, '%Y-%m-%d') AS tanggal, l.waktu_makan,
         m.nama_menu, m.kalori, m.protein_g, m.karbo_g, m.lemak_g
    FROM log_kalender l
    JOIN menu_makanan m ON m.id_menu = l.id_menu`;

const keCatatan = (r: RowDataPacket): CatatanMakan => ({
  id: String(r.id_log),
  date: r.tanggal,
  name: r.nama_menu,
  calories: Number(r.kalori) || 0,
  protein: Number(r.protein_g) || 0,
  carbs: Number(r.karbo_g) || 0,
  fats: Number(r.lemak_g) || 0,
  type: WAKTU_MAKAN.includes(r.waktu_makan) ? r.waktu_makan : 'snack',
});

export class Log_Kalender {
  // Semua makanan pengguna dari tanggal `dari` sampai `sampai` (inklusif)
  public static async bacaRentang(userId: number, dari: string, sampai: string): Promise<CatatanMakan[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `${SELECT_LOG} WHERE l.id_pengguna = ? AND l.tanggal BETWEEN ? AND ? ORDER BY l.tanggal, l.id_log`,
      [userId, dari, sampai],
    );
    return rows.map(keCatatan);
  }

  public static async tambah(
    userId: number,
    tanggal: string,
    data: DataMakanan,
    sumber: SumberMenu,
  ): Promise<CatatanMakan> {
    return Log_Kalender.transaksi(async (conn) => {
      const idMenu = await Log_Kalender.cariAtauBuatMenu(conn, data, KATEGORI_MENU[sumber]);
      const [hasil] = await conn.query<ResultSetHeader>(
        'INSERT INTO log_kalender (id_pengguna, id_menu, tanggal, waktu_makan) VALUES (?, ?, ?, ?)',
        [userId, idMenu, tanggal, data.type],
      );
      return { id: String(hasil.insertId), date: tanggal, ...data };
    });
  }

  // null jika log tidak ada atau bukan milik pengguna ini
  public static async ubah(userId: number, idLog: number, data: DataMakanan): Promise<CatatanMakan | null> {
    return Log_Kalender.transaksi(async (conn) => {
      const [rows] = await conn.query<RowDataPacket[]>(
        `SELECT DATE_FORMAT(l.tanggal, '%Y-%m-%d') AS tanggal, m.kategori
           FROM log_kalender l JOIN menu_makanan m ON m.id_menu = l.id_menu
          WHERE l.id_log = ? AND l.id_pengguna = ? FOR UPDATE`,
        [idLog, userId],
      );
      if (rows.length === 0) return null;

      const idMenu = await Log_Kalender.cariAtauBuatMenu(conn, data, rows[0].kategori);
      await conn.query('UPDATE log_kalender SET id_menu = ?, waktu_makan = ? WHERE id_log = ?', [
        idMenu,
        data.type,
        idLog,
      ]);
      return { id: String(idLog), date: rows[0].tanggal, ...data };
    });
  }

  // Hanya log yang dihapus; menu_makanan tetap ada karena bisa dipakai log lain
  public static async hapus(userId: number, idLog: number): Promise<boolean> {
    const [hasil] = await pool.query<ResultSetHeader>(
      'DELETE FROM log_kalender WHERE id_log = ? AND id_pengguna = ?',
      [idLog, userId],
    );
    return hasil.affectedRows > 0;
  }

  // Pakai ulang menu yang nama, gizi, dan kategorinya sama persis, agar menu_makanan tidak penuh duplikat
  private static async cariAtauBuatMenu(
    conn: PoolConnection,
    data: DataMakanan,
    kategori: string | null,
  ): Promise<number> {
    const nilai = [data.name, data.calories, data.protein, data.carbs, data.fats, kategori];
    const [rows] = await conn.query<RowDataPacket[]>(
      `SELECT id_menu FROM menu_makanan
        WHERE BINARY nama_menu = ? AND kalori = ? AND protein_g = ? AND karbo_g = ? AND lemak_g = ?
          AND kategori <=> ?
        ORDER BY id_menu LIMIT 1`,
      nilai,
    );
    if (rows.length > 0) return Number(rows[0].id_menu);

    const [hasil] = await conn.query<ResultSetHeader>(
      `INSERT INTO menu_makanan (nama_menu, kalori, protein_g, karbo_g, lemak_g, kategori)
       VALUES (?, ?, ?, ?, ?, ?)`,
      nilai,
    );
    return hasil.insertId;
  }

  // Menu dan log harus tersimpan bersama, atau tidak sama sekali
  private static async transaksi<T>(kerja: (conn: PoolConnection) => Promise<T>): Promise<T> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const hasil = await kerja(conn);
      await conn.commit();
      return hasil;
    } catch (error) {
      await conn.rollback().catch(() => {});
      throw error;
    } finally {
      conn.release();
    }
  }
}

export default Log_Kalender;

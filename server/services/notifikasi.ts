// services/notifikasi.ts
// Menyinkronkan notifikasi kontekstual untuk pengguna dari data nyata di database:
//   - Water     : pengingat minum air berdasarkan log_asupan_air & target harian
//   - Meals     : pengingat rekomendasi makan (Breakfast / Lunch / Dinner picks are ready)
//   - Reminders : bahan makanan hampir/baru kedaluwarsa (bahan_makanan) & pengingat catat makan
//
// Menggunakan kunci_unik per pengguna agar tidak membuat duplikat saat halaman dibuka ulang,
// dan tidak menimpa status sudah_dibaca, dibuat_pada, atau dihapus_pada yang sudah ada.

import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { Kebutuhan_Nutrisi } from '../models/Kebutuhan_Nutrisi';

export const KATEGORI_NOTIFIKASI = ['meals', 'water', 'reminders'] as const;
export type KategoriNotifikasi = (typeof KATEGORI_NOTIFIKASI)[number];

export const TIPE_IKON_NOTIFIKASI = ['water', 'meal', 'expiry', 'reminder'] as const;
export type TipeIkonNotifikasi = (typeof TIPE_IKON_NOTIFIKASI)[number];

export interface DraftNotifikasi {
  kunciUnik: string;
  kategori: KategoriNotifikasi;
  tipeIkon: TipeIkonNotifikasi;
  judul: string;
  pesan: string;
}

export interface NotifikasiJSON {
  id: string;
  key: string | null;
  category: KategoriNotifikasi;
  iconType: TipeIkonNotifikasi;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const TARGET_AIR_BAWAAN_ML = 2000;

export function notifikasiDariBaris(r: RowDataPacket): NotifikasiJSON {
  const kategori = KATEGORI_NOTIFIKASI.includes(r.kategori)
    ? (r.kategori as KategoriNotifikasi)
    : 'reminders';
  const tipeIkon = TIPE_IKON_NOTIFIKASI.includes(r.tipe_ikon)
    ? (r.tipe_ikon as TipeIkonNotifikasi)
    : kategori === 'meals'
      ? 'meal'
      : kategori === 'water'
        ? 'water'
        : 'reminder';

  return {
    id: String(r.id_notifikasi),
    key: r.kunci_unik ?? null,
    category: kategori,
    iconType: tipeIkon,
    title: String(r.judul),
    message: String(r.pesan),
    isRead: Boolean(r.sudah_dibaca),
    createdAt: r.dibuat_pada ? new Date(r.dibuat_pada).toISOString() : new Date().toISOString(),
  };
}

// Target minum pada tanggal tertentu (logika sama dengan routes/hydration.ts)
async function targetAirMl(userId: number, tanggal: string): Promise<number> {
  const [diatur] = await pool.query<RowDataPacket[]>(
    `SELECT target_ml FROM log_asupan_air
      WHERE id_pengguna = ? AND jumlah_ml = 0 AND tanggal <= ?
      ORDER BY tanggal DESC, id_air DESC LIMIT 1`,
    [userId, tanggal],
  );
  if (diatur.length > 0) return Number(diatur[0].target_ml);

  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT berat_kg FROM profil WHERE id_pengguna = ?',
    [userId],
  );
  const berat = Number(rows[0]?.berat_kg);
  return berat > 0 ? Math.round((berat * 35) / 50) * 50 : TARGET_AIR_BAWAAN_ML;
}

// Hitung selisih hari (tglKedaluwarsa - tanggalAcuan) memakai kalender murni YYYY-MM-DD
export function selisihHari(tglKedaluwarsa: string, tanggalAcuan: string): number {
  const [y1, m1, d1] = tglKedaluwarsa.split('-').map(Number);
  const [y2, m2, d2] = tanggalAcuan.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc1 - utc2) / 86_400_000);
}

// Tentukan slot rekomendasi makan berdasarkan jam lokal pengguna
export function slotMakanUntukJam(jamLokal: number): {
  slot: 'breakfast' | 'lunch' | 'dinner';
  label: string;
} {
  if (jamLokal < 11) return { slot: 'breakfast', label: 'Breakfast' };
  if (jamLokal < 17) return { slot: 'lunch', label: 'Lunch' };
  return { slot: 'dinner', label: 'Dinner' };
}

export function susunDraftNotifikasi(params: {
  tanggal: string;
  jamLokal: number;
  consumedMl: number;
  targetMl: number;
  loggedMealTypes: Set<string>;
  totalCalories: number;
  calorieGoal: number;
  expiringIngredients: { id: number; name: string; expiryDate: string; diffDays: number }[];
}): DraftNotifikasi[] {
  const drafts: DraftNotifikasi[] = [];
  const {
    tanggal,
    jamLokal,
    consumedMl,
    targetMl,
    loggedMealTypes,
    totalCalories,
    calorieGoal,
    expiringIngredients,
  } = params;

  // 1. Notifikasi hidrasi (Water)
  if (consumedMl < targetMl) {
    drafts.push({
      kunciUnik: `water:${tanggal}`,
      kategori: 'water',
      tipeIkon: 'water',
      judul: 'Time to drink water',
      pesan: `You've had ${consumedMl} of ${targetMl} ml today.`,
    });
  } else {
    drafts.push({
      kunciUnik: `water:${tanggal}`,
      kategori: 'water',
      tipeIkon: 'water',
      judul: 'Daily water goal reached',
      pesan: `Great job! You've had ${consumedMl} of ${targetMl} ml today.`,
    });
  }

  // 2. Notifikasi rekomendasi makan (Meals) sesuai waktu lokal
  const { slot, label } = slotMakanUntukJam(jamLokal);
  if (!loggedMealTypes.has(slot)) {
    drafts.push({
      kunciUnik: `meal:${slot}:${tanggal}`,
      kategori: 'meals',
      tipeIkon: 'meal',
      judul: `${label} picks are ready`,
      pesan: '3 healthy meals based on your preferences.',
    });
  } else if (slot === 'dinner' && !loggedMealTypes.has('lunch')) {
    drafts.push({
      kunciUnik: `meal:lunch:${tanggal}`,
      kategori: 'meals',
      tipeIkon: 'meal',
      judul: 'Lunch picks are ready',
      pesan: '3 healthy meals based on your preferences.',
    });
  }

  // 3. Notifikasi bahan makanan kedaluwarsa (Reminders)
  for (const item of expiringIngredients) {
    if (item.diffDays < -1 || item.diffDays > 3) continue;

    let judul: string;
    let pesan: string;
    if (item.diffDays === 1) {
      judul = `${item.name} expires tomorrow`;
      pesan = "Use it in today's meal so it won't go to waste.";
    } else if (item.diffDays === 0) {
      judul = `${item.name} expires today`;
      pesan = "Use it in today's meal so it won't go to waste.";
    } else if (item.diffDays > 1) {
      judul = `${item.name} expires in ${item.diffDays} days`;
      pesan = "Use it in an upcoming meal so it won't go to waste.";
    } else {
      judul = `${item.name} expired yesterday`;
      pesan = 'Check its freshness before cooking or remove it from your pantry.';
    }

    drafts.push({
      kunciUnik: `expiry:${item.id}:${item.expiryDate}`,
      kategori: 'reminders',
      tipeIkon: 'expiry',
      judul,
      pesan,
    });
  }

  // 4. Pengingat catat makan / progres kalori (Reminders)
  if (loggedMealTypes.size === 0 && jamLokal >= 9 && expiringIngredients.length === 0) {
    drafts.push({
      kunciUnik: `reminder:log-meal:${tanggal}`,
      kategori: 'reminders',
      tipeIkon: 'reminder',
      judul: "Don't forget to log your meals",
      pesan: `Track your meals today to stay on top of your ${calorieGoal} kcal goal.`,
    });
  } else if (calorieGoal > 0 && totalCalories >= calorieGoal * 0.9 && totalCalories <= calorieGoal * 1.1) {
    drafts.push({
      kunciUnik: `reminder:calorie-goal:${tanggal}`,
      kategori: 'reminders',
      tipeIkon: 'reminder',
      judul: 'Daily calorie goal on track',
      pesan: `You've logged ${totalCalories} of ${calorieGoal} kcal today. Keep it up!`,
    });
  }

  return drafts;
}

// Hapus pengingat kedaluwarsa yang bahannya sudah dihapus atau tanggalnya sudah diubah.
// Dicari dulu baru dihapus per id, supaya request yang bersamaan tidak saling mengunci tabel.
async function hapusPengingatTanpaBahan(userId: number): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT n.id_notifikasi
       FROM notifikasi n
       LEFT JOIN bahan_makanan b
         ON b.id_pengguna = n.id_pengguna
        AND n.kunci_unik = CONCAT('expiry:', b.id_bahan, ':', DATE_FORMAT(b.tgl_kadaluarsa, '%Y-%m-%d'))
      WHERE n.id_pengguna = ? AND n.kunci_unik LIKE 'expiry:%' AND b.id_bahan IS NULL`,
    [userId],
  );
  if (rows.length === 0) return;
  await pool.query('DELETE FROM notifikasi WHERE id_notifikasi IN (?)', [rows.map((r) => r.id_notifikasi)]);
}

// Sinkronkan notifikasi otomatis ke database untuk pengguna ini pada tanggal & jam lokal tertentu
export async function sinkronkanNotifikasi(
  userId: number,
  tanggal: string,
  jamLokal: number,
): Promise<void> {
  await hapusPengingatTanpaBahan(userId);

  const [airRows, targetMl, mealRows, goal, bahanRows] = await Promise.all([
    pool.query<RowDataPacket[]>(
      'SELECT COALESCE(SUM(jumlah_ml), 0) AS total FROM log_asupan_air WHERE id_pengguna = ? AND tanggal = ?',
      [userId, tanggal],
    ),
    targetAirMl(userId, tanggal),
    pool.query<RowDataPacket[]>(
      `SELECT l.waktu_makan, SUM(m.kalori * l.porsi) AS kalori
         FROM log_kalender l
         JOIN menu_makanan m ON m.id_menu = l.id_menu
        WHERE l.id_pengguna = ? AND l.tanggal = ?
        GROUP BY l.waktu_makan`,
      [userId, tanggal],
    ),
    Kebutuhan_Nutrisi.targetHarian(userId),
    pool.query<RowDataPacket[]>(
      `SELECT id_bahan, nama_bahan, DATE_FORMAT(tgl_kadaluarsa, '%Y-%m-%d') AS tgl_kadaluarsa
         FROM bahan_makanan
        WHERE id_pengguna = ?
          AND tgl_kadaluarsa IS NOT NULL
          AND DATEDIFF(tgl_kadaluarsa, ?) BETWEEN -1 AND 3
        ORDER BY tgl_kadaluarsa ASC, id_bahan ASC`,
      [userId, tanggal],
    ),
  ]);

  const consumedMl = Number(airRows[0][0]?.total) || 0;
  const loggedMealTypes = new Set<string>();
  let totalCalories = 0;
  for (const row of mealRows[0]) {
    if (row.waktu_makan) loggedMealTypes.add(String(row.waktu_makan));
    totalCalories += Math.round(Number(row.kalori) || 0);
  }

  const expiringIngredients = bahanRows[0].map((r) => ({
    id: Number(r.id_bahan),
    name: String(r.nama_bahan),
    expiryDate: String(r.tgl_kadaluarsa),
    diffDays: selisihHari(String(r.tgl_kadaluarsa), tanggal),
  }));

  const drafts = susunDraftNotifikasi({
    tanggal,
    jamLokal,
    consumedMl,
    targetMl,
    loggedMealTypes,
    totalCalories,
    calorieGoal: goal.calories,
    expiringIngredients,
  });

  for (const d of drafts) {
    await pool.query(
      `INSERT INTO notifikasi (id_pengguna, kunci_unik, kategori, tipe_ikon, judul, pesan)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         kategori = VALUES(kategori),
         tipe_ikon = VALUES(tipe_ikon),
         judul = VALUES(judul),
         pesan = VALUES(pesan)`,
      [userId, d.kunciUnik, d.kategori, d.tipeIkon, d.judul, d.pesan],
    );
  }
}

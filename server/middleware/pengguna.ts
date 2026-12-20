// server/middleware/pengguna.ts
// Menentukan pengguna yang mengirim request. Dipakai oleh /api/chat dan /api/meals.

import { Request } from 'express';
import jwt from 'jsonwebtoken';
import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';

export class TokenTidakValidError extends Error {}

// 1. Dari token JWT (setelah login)
// 2. Jika tidak ada token dan CHAT_DEMO_USER_EMAIL diisi di .env (khusus development), pakai akun itu
// 3. Selain itu null -> pengguna tidak dikenal
export async function tentukanUserId(req: Request): Promise<number | null> {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_ganti_ini'; // sama dengan routes/auth.ts
    try {
      const payload = jwt.verify(header.slice(7).trim(), jwtSecret) as { id?: unknown };
      const id = Number(payload?.id);
      if (Number.isInteger(id) && id > 0) return id;
    } catch {
      // jatuh ke error di bawah
    }
    throw new TokenTidakValidError('Token tidak valid atau kedaluwarsa');
  }

  const emailDemo = process.env.CHAT_DEMO_USER_EMAIL?.trim();
  if (emailDemo) {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT id_pengguna FROM pengguna WHERE email = ? LIMIT 1', [
      emailDemo,
    ]);
    if (rows.length > 0) return Number(rows[0].id_pengguna);
    console.warn(`[auth] CHAT_DEMO_USER_EMAIL=${emailDemo} tidak ditemukan di tabel pengguna`);
  }
  return null;
}

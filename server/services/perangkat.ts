// services/perangkat.ts
// OTP login dari perangkat baru.
//   - Perangkat tepercaya: setelah kode OTP benar, aplikasi diberi token acak (256 bit) yang disimpan
//     di HP / browser. Login berikutnya dari perangkat itu tidak meminta kode lagi selama 30 hari.
//     Database hanya menyimpan SHA-256 token (tabel perangkat_tepercaya, migrasi 005).
//   - Tantangan login: tanda bukti bahwa password sudah benar, berlaku 15 menit. Kirim ulang dan
//     cek kode login hanya bisa dengan tanda ini, supaya orang yang hanya tahu email tidak bisa
//     meminta atau menebak kode login. Ditandatangani dengan kunci yang berbeda dari token login,
//     jadi tidak bisa dipakai sebagai token sesi (dan sebaliknya).
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';
import { jwtSecret } from '../middleware/auth';

export const PERANGKAT = {
  BERLAKU_HARI: 30,
  TANTANGAN_MENIT: 15,
} as const;

const FORMAT_TOKEN = /^[0-9a-f]{64}$/;
const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const kunciTantangan = () => `${jwtSecret()}:tantangan-login`;

/** Token perangkat baru untuk pengguna ini; kembalikan token aslinya (untuk disimpan aplikasi) */
export async function buatTokenPerangkat(idPengguna: number): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  await pool.query('DELETE FROM perangkat_tepercaya WHERE id_pengguna = ? AND kedaluwarsa_pada <= NOW()', [idPengguna]);
  await pool.query(
    `INSERT INTO perangkat_tepercaya (id_pengguna, token_hash, kedaluwarsa_pada)
     VALUES (?, ?, NOW() + INTERVAL ? DAY)`,
    [idPengguna, sha256(token), PERANGKAT.BERLAKU_HARI]
  );
  return token;
}

/** true jika token milik pengguna ini dan belum kedaluwarsa */
export async function perangkatTepercaya(idPengguna: number, token: unknown): Promise<boolean> {
  if (typeof token !== 'string' || !FORMAT_TOKEN.test(token)) return false;
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT 1 FROM perangkat_tepercaya
      WHERE id_pengguna = ? AND token_hash = ? AND kedaluwarsa_pada > NOW() LIMIT 1`,
    [idPengguna, sha256(token)]
  );
  return rows.length > 0;
}

/** Semua perangkat pengguna tidak dipercaya lagi (mis. setelah password direset) */
export async function hapusSemuaPerangkat(idPengguna: number) {
  await pool.query('DELETE FROM perangkat_tepercaya WHERE id_pengguna = ?', [idPengguna]);
}

export function buatTantangan(idPengguna: number): string {
  return jwt.sign({ id: idPengguna }, kunciTantangan(), { expiresIn: `${PERANGKAT.TANTANGAN_MENIT}m` });
}

/** id pengguna dari tanda tantangan; null jika tidak valid atau sudah lewat 15 menit */
export function bacaTantangan(tantangan: unknown): number | null {
  if (typeof tantangan !== 'string' || !tantangan) return null;
  try {
    const isi = jwt.verify(tantangan, kunciTantangan()) as { id?: unknown };
    return typeof isi.id === 'number' ? isi.id : null;
  } catch {
    return null;
  }
}

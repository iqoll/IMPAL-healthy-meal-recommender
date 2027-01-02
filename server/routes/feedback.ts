// routes/feedback.ts
// Send Feedback dari halaman Profile -> Feedback.
//   POST /api/feedback -> body { pesan, kategori?, rating? }
//                      -> 201 { status, message, feedback: { id, kategori, rating } }
//
// pesan    : wajib, teks 1-1000 karakter (spasi di awal/akhir dibuang)
// kategori : opsional, 'issue' atau 'suggestion'
// rating   : opsional, bilangan bulat 1-5
// kategori/rating yang tidak dikirim atau null disimpan sebagai NULL. Nilai lain yang tidak valid -> 400.

import { Router, Request, Response } from 'express';
import { ResultSetHeader } from 'mysql2';
import pool from '../database/connection';
import { ambilUserId, wajibLogin } from '../middleware/auth';

const router = Router();
router.use(wajibLogin);

const MAKS_PESAN = 1000; // sama dengan maxLength kolom teks di client/app/feedback.tsx
const KATEGORI: readonly string[] = ['issue', 'suggestion'];

interface FeedbackBaru {
  pesan: string;
  kategori: string | null;
  rating: number | null;
}

function validasi(body: any): { data: FeedbackBaru } | { salah: string } {
  const pesan = typeof body?.pesan === 'string' ? body.pesan.trim() : '';
  if (!pesan) return { salah: 'Pesan feedback wajib diisi.' };
  if (pesan.length > MAKS_PESAN) return { salah: `Pesan feedback maksimal ${MAKS_PESAN} karakter.` };

  const kategori = body?.kategori ?? null;
  if (kategori !== null && !KATEGORI.includes(kategori)) {
    return { salah: "Kategori harus 'issue' atau 'suggestion'." };
  }

  const rating = body?.rating ?? null;
  if (rating !== null && !(Number.isInteger(rating) && rating >= 1 && rating <= 5)) {
    return { salah: 'Rating harus bilangan bulat 1–5.' };
  }

  return { data: { pesan, kategori, rating } };
}

router.post('/', async (req: Request, res: Response) => {
  const hasil = validasi(req.body);
  if ('salah' in hasil) return res.status(400).json({ status: 'error', message: hasil.salah });

  const { pesan, kategori, rating } = hasil.data;
  const [r] = await pool.query<ResultSetHeader>(
    'INSERT INTO feedback (id_pengguna, kategori, pesan, rating) VALUES (?, ?, ?, ?)',
    [ambilUserId(res), kategori, pesan, rating],
  );
  return res.status(201).json({
    status: 'success',
    message: 'Feedback tersimpan.',
    feedback: { id: r.insertId, kategori, rating },
  });
});

export default router;

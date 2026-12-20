// routes/ingredients.ts
// Bahan makanan milik pengguna yang sedang login (fitur Ingredients di Home).
//   GET    /api/ingredients      -> { status, ingredients: [...] }
//   POST   /api/ingredients      -> body = bahan baru, balasan { status, ingredient }
//   PUT    /api/ingredients/:id  -> body = bahan, balasan { status, ingredient }
//   DELETE /api/ingredients/:id  -> { status }
// Data ini juga dipakai chat AI untuk rekomendasi menu (Bahan_Makanan.readAllBahanSorted).

import { Router, Request, Response } from 'express';
import { Bahan_Makanan, DataBahan, KATEGORI_BAHAN, SATUAN_BAHAN } from '../models/Bahan_Makanan';
import { ambilUserId, wajibLogin } from '../middleware/auth';
import { tanggalValid } from '../utils/tanggal';

const router = Router();
router.use(wajibLogin);

function validasi(body: any): { data: DataBahan } | { pesan: string } {
  const nama = typeof body?.name === 'string' ? body.name.trim() : '';
  const kategori = body?.category;
  const jumlah = Math.round(Number(body?.quantity) * 100) / 100;
  const satuan = body?.unit;
  const kadaluarsa = body?.expiryDate ?? null;

  if (!nama || nama.length > 100) return { pesan: 'Nama bahan wajib diisi (maksimal 100 karakter).' };
  if (!KATEGORI_BAHAN.includes(kategori)) return { pesan: 'Kategori tidak valid.' };
  if (!(jumlah > 0 && jumlah <= 100000)) return { pesan: 'Jumlah harus 0.01–100000.' };
  if (!SATUAN_BAHAN.includes(satuan)) return { pesan: 'Satuan tidak valid.' };
  if (kadaluarsa !== null && !tanggalValid(kadaluarsa)) {
    return { pesan: 'Tanggal kedaluwarsa tidak valid.' };
  }
  return { data: { nama, kategori, jumlah, satuan, tglKadaluarsa: kadaluarsa } };
}

const idDariUrl = (req: Request) => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const TIDAK_DITEMUKAN = { status: 'error', message: 'Bahan tidak ditemukan.' };

router.get('/', async (_req: Request, res: Response) => {
  const daftar = await Bahan_Makanan.readAllBahanSorted(ambilUserId(res));
  return res.json({ status: 'success', ingredients: daftar.map((b) => b.keJSON()) });
});

router.post('/', async (req: Request, res: Response) => {
  const hasil = validasi(req.body);
  if ('pesan' in hasil) return res.status(400).json({ status: 'error', message: hasil.pesan });

  const bahan = await Bahan_Makanan.simpanBaru(ambilUserId(res), hasil.data);
  return res.status(201).json({ status: 'success', ingredient: bahan.keJSON() });
});

router.put('/:id', async (req: Request, res: Response) => {
  const id = idDariUrl(req);
  if (id === null) return res.status(404).json(TIDAK_DITEMUKAN);
  const hasil = validasi(req.body);
  if ('pesan' in hasil) return res.status(400).json({ status: 'error', message: hasil.pesan });

  const bahan = await Bahan_Makanan.perbarui(ambilUserId(res), id, hasil.data);
  if (!bahan) return res.status(404).json(TIDAK_DITEMUKAN);
  return res.json({ status: 'success', ingredient: bahan.keJSON() });
});

router.delete('/:id', async (req: Request, res: Response) => {
  const id = idDariUrl(req);
  if (id === null || !(await Bahan_Makanan.hapus(ambilUserId(res), id))) {
    return res.status(404).json(TIDAK_DITEMUKAN);
  }
  return res.json({ status: 'success' });
});

export default router;

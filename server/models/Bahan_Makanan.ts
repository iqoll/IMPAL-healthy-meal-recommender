import { RowDataPacket } from 'mysql2';
import pool from '../database/connection';

// Kolom yang boleh dipakai untuk mengurutkan bahan dari database
const KOLOM_URUT = {
  tglKadaluarsa: 'tgl_kadaluarsa',
  namaBahan: 'nama_bahan',
  jumlahBahan: 'jumlah',
} as const;

export type UrutBahan = keyof typeof KOLOM_URUT;

export class Bahan_Makanan {
  public bahanId: string;
  public kategoriBahan: string;
  public namaBahan: string;
  public jumlahBahan: number;
  public dateAdded: Date;
  public satuan: string;
  public tglKadaluarsa: Date | null;

  private static daftarBahan: Bahan_Makanan[] = [];

  constructor(
    bahanId: string,
    kategoriBahan: string,
    namaBahan: string,
    jumlahBahan: number,
    dateAdded: Date = new Date(),
    satuan: string = '',
    tglKadaluarsa: Date | null = null
  ) {
    this.bahanId = bahanId;
    this.kategoriBahan = kategoriBahan;
    this.namaBahan = namaBahan;
    this.jumlahBahan = jumlahBahan;
    this.dateAdded = dateAdded;
    this.satuan = satuan;
    this.tglKadaluarsa = tglKadaluarsa;
  }

  // Ambil semua bahan milik pengguna dari tabel `bahan_makanan`, sudah diurutkan.
  // Default: yang paling cepat kedaluwarsa lebih dulu (bahan tanpa tanggal di akhir).
  public static async readAllBahanSorted(
    userId: number,
    sortBy: UrutBahan = 'tglKadaluarsa',
    sortOrder: 'ASC' | 'DESC' = 'ASC'
  ): Promise<Bahan_Makanan[]> {
    const kolom = KOLOM_URUT[sortBy] ?? KOLOM_URUT.tglKadaluarsa; // whitelist, aman dari SQL injection
    const arah = sortOrder === 'DESC' ? 'DESC' : 'ASC';

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id_bahan, nama_bahan, jumlah, satuan, tgl_kadaluarsa
         FROM bahan_makanan
        WHERE id_pengguna = ?
        ORDER BY ${kolom} IS NULL, ${kolom} ${arah}, id_bahan`,
      [userId]
    );

    return rows.map(
      (r) =>
        new Bahan_Makanan(
          String(r.id_bahan),
          '',
          r.nama_bahan,
          Number(r.jumlah) || 0,
          new Date(),
          r.satuan ?? '',
          r.tgl_kadaluarsa ? new Date(r.tgl_kadaluarsa) : null
        )
    );
  }

  // Method (+ public sesuai Tabel 3.3 DPPL)
  public addBahan(bahanMakanan: Bahan_Makanan): Bahan_Makanan {
    Bahan_Makanan.daftarBahan.push(bahanMakanan);
    return bahanMakanan;
  }

  public updateBahan(bahanId: string, bahanBaru: Partial<Bahan_Makanan>): Bahan_Makanan {
    const index = Bahan_Makanan.daftarBahan.findIndex((b) => b.bahanId === bahanId);
    if (index !== -1) {
      Object.assign(Bahan_Makanan.daftarBahan[index], bahanBaru);
      return Bahan_Makanan.daftarBahan[index];
    }
    return this;
  }

  public deleteBahan(bahanId: string): boolean {
    const panjangAwal = Bahan_Makanan.daftarBahan.length;
    Bahan_Makanan.daftarBahan = Bahan_Makanan.daftarBahan.filter((b) => b.bahanId !== bahanId);
    return Bahan_Makanan.daftarBahan.length < panjangAwal;
  }

  public readBahan(bahanId: string): Bahan_Makanan | undefined {
    return Bahan_Makanan.daftarBahan.find((b) => b.bahanId === bahanId);
  }

  public readAllBahanSorted(sortBy: string = 'dateAdded', sortOrder: string = 'DESC'): Bahan_Makanan[] {
    return [...Bahan_Makanan.daftarBahan].sort((a, b) => {
      if (sortOrder === 'DESC') {
        return b.dateAdded.getTime() - a.dateAdded.getTime();
      }
      return a.dateAdded.getTime() - b.dateAdded.getTime();
    });
  }

  public readBahanByKategori(kategori: string, sortBy: string, sortOrder: string): Bahan_Makanan[] {
    const terfilter = Bahan_Makanan.daftarBahan.filter((b) => b.kategoriBahan === kategori);
    return terfilter;
  }
}
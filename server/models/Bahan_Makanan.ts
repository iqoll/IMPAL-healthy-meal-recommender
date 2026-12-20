import { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from '../database/connection';

// Pilihan yang sama dengan client/models/Ingredient.ts
export const KATEGORI_BAHAN = [
  'Meat', 'Veggies', 'Grains', 'Dairy', 'Fats',
  'Nuts', 'Fruits', 'Herbs & Spices', 'Seafood',
  'Condiments & Sauces', 'Sweets & Desserts',
  'Beverages', 'Other',
];
export const SATUAN_BAHAN = ['g', 'kg', 'pcs'];

// Data bahan dari form aplikasi (sudah divalidasi di routes/ingredients.ts)
export interface DataBahan {
  nama: string;
  kategori: string;
  jumlah: number;
  satuan: string;
  tglKadaluarsa: string | null; // YYYY-MM-DD
}

const KOLOM_SELECT = 'id_bahan, nama_bahan, kategori, jumlah, satuan, tgl_kadaluarsa, ditambahkan_pada';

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
      `SELECT ${KOLOM_SELECT}
         FROM bahan_makanan
        WHERE id_pengguna = ?
        ORDER BY ${kolom} IS NULL, ${kolom} ${arah}, id_bahan`,
      [userId]
    );

    return rows.map(Bahan_Makanan.dariBaris);
  }

  // Satu bahan milik pengguna (null jika tidak ada / milik pengguna lain)
  public static async bacaSatu(userId: number, bahanId: number): Promise<Bahan_Makanan | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT ${KOLOM_SELECT} FROM bahan_makanan WHERE id_bahan = ? AND id_pengguna = ?`,
      [bahanId, userId]
    );
    return rows.length > 0 ? Bahan_Makanan.dariBaris(rows[0]) : null;
  }

  public static async simpanBaru(userId: number, data: DataBahan): Promise<Bahan_Makanan> {
    const [hasil] = await pool.query<ResultSetHeader>(
      `INSERT INTO bahan_makanan (id_pengguna, nama_bahan, kategori, jumlah, satuan, tgl_kadaluarsa)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, data.nama, data.kategori, data.jumlah, data.satuan, data.tglKadaluarsa]
    );
    return (await Bahan_Makanan.bacaSatu(userId, hasil.insertId))!;
  }

  public static async perbarui(userId: number, bahanId: number, data: DataBahan): Promise<Bahan_Makanan | null> {
    const [hasil] = await pool.query<ResultSetHeader>(
      `UPDATE bahan_makanan
          SET nama_bahan = ?, kategori = ?, jumlah = ?, satuan = ?, tgl_kadaluarsa = ?
        WHERE id_bahan = ? AND id_pengguna = ?`,
      [data.nama, data.kategori, data.jumlah, data.satuan, data.tglKadaluarsa, bahanId, userId]
    );
    return hasil.affectedRows > 0 ? Bahan_Makanan.bacaSatu(userId, bahanId) : null;
  }

  public static async hapus(userId: number, bahanId: number): Promise<boolean> {
    const [hasil] = await pool.query<ResultSetHeader>(
      'DELETE FROM bahan_makanan WHERE id_bahan = ? AND id_pengguna = ?',
      [bahanId, userId]
    );
    return hasil.affectedRows > 0;
  }

  private static dariBaris(r: RowDataPacket): Bahan_Makanan {
    return new Bahan_Makanan(
      String(r.id_bahan),
      r.kategori ?? '',
      r.nama_bahan,
      Number(r.jumlah) || 0,
      r.ditambahkan_pada ? new Date(r.ditambahkan_pada) : new Date(),
      r.satuan ?? '',
      r.tgl_kadaluarsa ? new Date(r.tgl_kadaluarsa) : null
    );
  }

  // Bentuk data untuk aplikasi (nama field sama dengan client/models/Ingredient.ts)
  public keJSON() {
    const tgl = this.tglKadaluarsa;
    const duaDigit = (n: number) => String(n).padStart(2, '0');
    return {
      id: this.bahanId,
      name: this.namaBahan,
      category: this.kategoriBahan || null,
      quantity: this.jumlahBahan,
      unit: this.satuan,
      addedAt: this.dateAdded.toISOString(),
      // Kolom DATE dibaca mysql2 sebagai tengah malam waktu lokal server, jadi format pakai waktu lokal
      expiryDate: tgl ? `${tgl.getFullYear()}-${duaDigit(tgl.getMonth() + 1)}-${duaDigit(tgl.getDate())}` : null,
    };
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
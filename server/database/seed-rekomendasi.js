// Jalankan: npm run seed:rekomendasi   (atau: node database/seed-rekomendasi.js)
// Mengisi data mock untuk Sequence Diagram #6 (Pemberian Rekomendasi Makanan)
// milik akun demo "Haiqal Demo" (demo@example.com):
//   profil -> kebutuhan_nutrisi, preferensi, bahan_makanan
// Aman dijalankan berulang kali: data lama milik akun ini dihapus dulu lalu diisi ulang.

const mysql = require('mysql2/promise');
require('dotenv').config();

const EMAIL_DEMO = 'demo@example.com';

const PROFIL = {
  usia: 21,
  jenis_kelamin: 'Pria',
  tinggi_cm: 170,
  berat_kg: 68,
  tujuan: 'Menurunkan berat badan',
  level_aktivitas: 'Ringan',
};

// Hasil Profil.hitungKebutuhanNutrisi() (Algoritma 3.4.1, rumus Harris-Benedict x 1.2)
// untuk profil di atas: BMR ≈ 1696 kkal -> 2035 kkal; protein 15%, lemak 25%, karbo 60%.
const KEBUTUHAN = {
  target_kalori: 2035,
  target_protein_g: 76,
  target_karbo_g: 305,
  target_lemak_g: 57,
};

// Diet & masakan harus sesuai pilihan chip di Food Preferences (PILIHAN_DIET / PILIHAN_MASAKAN di models/Preferensi.ts)
const PREFERENSI = {
  jenis_diet: 'Low-carb',
  masakan_favorit: 'Indonesian, Japanese',
  alergi: 'Udang, Kacang tanah',
  bahan_tidak_disukai: 'Pare, Terong',
};

// [nama, kategori, jumlah, satuan, kedaluwarsa (hari dari hari ini)]
// Kategori & satuan mengikuti pilihan di fitur Ingredients (client/models/Ingredient.ts).
// Tanggal dibuat relatif terhadap hari ini supaya data mock tidak "basi".
const BAHAN = [
  ['Bayam', 'Veggies', 250, 'g', 1],
  ['Dada ayam', 'Meat', 500, 'g', 2],
  ['Brokoli', 'Veggies', 250, 'g', 3],
  ['Pisang', 'Fruits', 4, 'pcs', 3],
  ['Tahu', 'Other', 4, 'pcs', 4],
  ['Tomat', 'Veggies', 3, 'pcs', 5],
  ['Yogurt plain', 'Dairy', 200, 'g', 6],
  ['Wortel', 'Veggies', 300, 'g', 7],
  ['Telur', 'Other', 6, 'pcs', 10],
  ['Bawang putih', 'Herbs & Spices', 10, 'pcs', 30],
  ['Nasi merah', 'Grains', 1, 'kg', 60],
  ['Oat', 'Grains', 500, 'g', 90],
];

async function seed() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || '127.0.0.1',
    port:     Number(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'maseh_db',
  });

  try {
    const [users] = await conn.query('SELECT id_pengguna, nama FROM pengguna WHERE email = ?', [EMAIL_DEMO]);
    if (users.length === 0) {
      throw new Error(`Akun ${EMAIL_DEMO} tidak ditemukan. Jalankan database/setup.sql terlebih dahulu.`);
    }
    const { id_pengguna: userId, nama } = users[0];

    await conn.beginTransaction();

    // Bersihkan data lama (kebutuhan_nutrisi ikut terhapus lewat ON DELETE CASCADE dari profil)
    await conn.query('DELETE FROM profil WHERE id_pengguna = ?', [userId]);
    await conn.query('DELETE FROM preferensi WHERE id_pengguna = ?', [userId]);
    await conn.query('DELETE FROM bahan_makanan WHERE id_pengguna = ?', [userId]);

    const [profil] = await conn.query(
      `INSERT INTO profil (id_pengguna, usia, jenis_kelamin, tinggi_cm, berat_kg, tujuan, level_aktivitas)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, PROFIL.usia, PROFIL.jenis_kelamin, PROFIL.tinggi_cm, PROFIL.berat_kg, PROFIL.tujuan, PROFIL.level_aktivitas]
    );

    await conn.query(
      `INSERT INTO kebutuhan_nutrisi (id_profil, target_kalori, target_protein_g, target_karbo_g, target_lemak_g)
       VALUES (?, ?, ?, ?, ?)`,
      [profil.insertId, KEBUTUHAN.target_kalori, KEBUTUHAN.target_protein_g, KEBUTUHAN.target_karbo_g, KEBUTUHAN.target_lemak_g]
    );

    await conn.query(
      'INSERT INTO preferensi (id_pengguna, jenis_diet, masakan_favorit, alergi, bahan_tidak_disukai) VALUES (?, ?, ?, ?, ?)',
      [userId, PREFERENSI.jenis_diet, PREFERENSI.masakan_favorit, PREFERENSI.alergi, PREFERENSI.bahan_tidak_disukai]
    );

    for (const [namaBahan, kategori, jumlah, satuan, hari] of BAHAN) {
      await conn.query(
        `INSERT INTO bahan_makanan (id_pengguna, nama_bahan, kategori, jumlah, satuan, tgl_kadaluarsa)
         VALUES (?, ?, ?, ?, ?, CURDATE() + INTERVAL ? DAY)`,
        [userId, namaBahan, kategori, jumlah, satuan, hari]
      );
    }

    await conn.commit();

    console.log(`✅ Data rekomendasi untuk ${nama} (id_pengguna=${userId}) berhasil diisi:`);
    console.log('   - profil + kebutuhan_nutrisi:', KEBUTUHAN);
    console.log('   - preferensi:', PREFERENSI);
    console.log(`   - bahan_makanan: ${BAHAN.length} bahan`);
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    await conn.end();
  }
}

seed().catch((err) => {
  console.error('❌ Seed gagal:', err.message);
  process.exit(1);
});

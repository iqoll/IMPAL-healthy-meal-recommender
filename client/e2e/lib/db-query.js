/* global __dirname */
// Menjalankan satu query SQL ke database yang dipakai server (dibaca dari server/.env),
// lalu mencetak hasilnya sebagai JSON. Dipanggil oleh helper.js lewat proses terpisah
// supaya fungsi db() di skrip uji bisa dipakai secara sinkron.
// Variabel lingkungan yang sudah di-set (misalnya DB_PORT=3307) tidak ditimpa oleh .env.
const path = require('path');

const SERVER = path.resolve(__dirname, '../../../server');
const mysql = require(path.join(SERVER, 'node_modules/mysql2/promise'));
require(path.join(SERVER, 'node_modules/dotenv')).config({ path: path.join(SERVER, '.env'), quiet: true });

(async () => {
  const c = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  try {
    const [rows] = await c.query(process.argv[2]);
    process.stdout.write(JSON.stringify(rows));
  } finally {
    await c.end();
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

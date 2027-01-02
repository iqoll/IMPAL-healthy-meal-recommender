// server/index.ts
// Entry point utama server Express.js

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Inisialisasi variabel environment dari .env sebelum import lainnya
dotenv.config();

// Import koneksi database (koneksi diuji otomatis saat import)
import './database/connection';

// Import route modules
import authRouter from './routes/auth';
import chatRouter from './routes/chat';
import profileRouter from './routes/profile';
import ingredientsRouter from './routes/ingredients';
import mealsRouter from './routes/meals';
import weightRouter from './routes/weight';
import hydrationRouter from './routes/hydration';
import preferencesRouter from './routes/preferences';
import feedbackRouter from './routes/feedback';
import notificationsRouter from './routes/notifications';
import { cekMigrasi } from './database/cekMigrasi';
import { modeEmail } from './services/email';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// ============================================================
// Middleware global
// ============================================================
app.use(cors({
  // TODO: Ganti dengan domain/IP production saat deploy
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================================
// Health-check endpoint (berguna untuk pengujian cepat)
// GET http://localhost:5000/health
// ============================================================
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    server: 'Healthy Meal Recommender API',
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
// Routing utama
// ============================================================
app.use('/api/auth', authRouter);
app.use('/api/chat', chatRouter);
app.use('/api/profile', profileRouter);
app.use('/api/ingredients', ingredientsRouter);
app.use('/api/meals', mealsRouter);
app.use('/api/weight', weightRouter);
app.use('/api/hydration', hydrationRouter);
app.use('/api/preferences', preferencesRouter);
app.use('/api/feedback', feedbackRouter);
app.use('/api/notifications', notificationsRouter);

// ============================================================
// Global error handler (tangkap error yang tidak tertangani)
// ============================================================
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error('[Unhandled Error]', err.message);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
);

// ============================================================
// Jalankan server
// ============================================================
app.listen(PORT, () => {
  console.log(`🚀  Server berjalan di http://localhost:${PORT}`);
  console.log(`📋  Health check: http://localhost:${PORT}/health`);
  console.log(`🔐  Auth API:     http://localhost:${PORT}/api/auth`);
  console.log(`💬  Chat API:     http://localhost:${PORT}/api/chat`);
  cekMigrasi();
  if (!process.env.OPENROUTER_API_KEY?.trim()) {
    console.warn('⚠️   OPENROUTER_API_KEY belum diisi di server/.env, fitur chat AI belum aktif.');
  }
  const email = modeEmail();
  if (email === 'terminal') {
    console.warn('⚠️   SMTP_HOST belum diisi di server/.env: kode OTP ditampilkan di terminal ini, tidak dikirim ke email.');
  } else if (email === 'folder') {
    console.log(`📁  EMAIL_FOLDER aktif: email OTP ditulis ke ${process.env.EMAIL_FOLDER}`);
  } else if (email === 'mati') {
    console.warn('⚠️   SMTP_HOST belum diisi: email OTP tidak bisa dikirim, pengguna baru tidak bisa verifikasi.');
  }
});

export default app;

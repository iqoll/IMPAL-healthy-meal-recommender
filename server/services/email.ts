// services/email.ts
// Pengirim email (dipakai untuk kode OTP). Cara kirim dipilih dari server/.env:
//   EMAIL_FOLDER  diisi  -> email ditulis sebagai file .json ke folder itu (untuk skrip uji otomatis)
//   SMTP_HOST     diisi  -> dikirim lewat SMTP (mis. Gmail dengan App Password)
//   keduanya kosong      -> isi email ditampilkan di terminal server (hanya di luar production)

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface Email {
  ke: string;
  subjek: string;
  teks: string;
  html?: string;
}

export type ModeEmail = 'folder' | 'smtp' | 'terminal' | 'mati';

export function modeEmail(): ModeEmail {
  if (process.env.EMAIL_FOLDER?.trim()) return 'folder';
  if (process.env.SMTP_HOST?.trim()) return 'smtp';
  return process.env.NODE_ENV === 'production' ? 'mati' : 'terminal';
}

let transporter: Transporter | null = null;
function smtp(): Transporter {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    const user = process.env.SMTP_USER?.trim();
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port,
      secure: port === 465, // 465 = SSL langsung, 587 = STARTTLS
      auth: user ? { user, pass: process.env.SMTP_PASS ?? '' } : undefined,
    });
  }
  return transporter;
}

const pengirim = () =>
  process.env.EMAIL_DARI?.trim() || process.env.SMTP_USER?.trim() || 'MASEH <no-reply@maseh.local>';

// Melempar Error jika email gagal dikirim
export async function kirimEmail(email: Email): Promise<void> {
  const mode = modeEmail();

  if (mode === 'folder') {
    const folder = path.resolve(process.env.EMAIL_FOLDER!.trim());
    await fs.mkdir(folder, { recursive: true });
    const nama = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}.json`;
    const isi = { dari: pengirim(), ...email, waktu: new Date().toISOString() };
    await fs.writeFile(path.join(folder, nama), JSON.stringify(isi, null, 2));
    return;
  }

  if (mode === 'smtp') {
    await smtp().sendMail({ from: pengirim(), to: email.ke, subject: email.subjek, text: email.teks, html: email.html });
    return;
  }

  if (mode === 'terminal') {
    console.log(`\n📧  [email belum dikirim, SMTP belum diisi] Ke: ${email.ke}\n    Subjek: ${email.subjek}\n    ${email.teks.replace(/\n/g, '\n    ')}\n`);
    return;
  }

  throw new Error('Pengiriman email belum dikonfigurasi (SMTP_HOST kosong).');
}

// middleware/auth.ts
// Pemeriksa login untuk route yang butuh data pengguna.
// Pakai: router.get('/', wajibLogin, handler) lalu ambil id dengan ambilUserId(res).

import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

// Satu tempat untuk secret JWT, dipakai saat membuat token (login) dan saat memeriksanya
export const jwtSecret = () => process.env.JWT_SECRET || 'fallback_secret_ganti_ini';

export function wajibLogin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(header.slice(7).trim(), jwtSecret()) as { id?: unknown };
      const id = Number(payload?.id);
      if (Number.isInteger(id) && id > 0) {
        res.locals.userId = id;
        return next();
      }
    } catch {
      // token rusak atau kedaluwarsa -> 401 di bawah
    }
  }
  return res.status(401).json({ status: 'error', message: 'Sesi login berakhir, silakan login ulang.' });
}

export const ambilUserId = (res: Response): number => res.locals.userId;

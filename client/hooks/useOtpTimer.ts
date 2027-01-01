// hooks/useOtpTimer.ts
// Hitung mundur masa berlaku kode OTP dan jeda sebelum boleh kirim ulang.
// Dipakai halaman Verify Email dan Reset Password. Nilai awal dari server dalam detik.
import { useCallback, useEffect, useState } from 'react';

const detikKeMs = (v: unknown) => Math.max(0, Number(v) || 0) * 1000;

/** Milidetik -> "9:05" */
export const mmss = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function useOtpTimer(berlakuDetik: unknown, kirimUlangDetik: unknown) {
  // Batas waktu disimpan sebagai jam (ms), lalu sisa waktunya dihitung ulang tiap detik
  const [now, setNow] = useState(() => Date.now());
  const [kedaluwarsaPada, setKedaluwarsaPada] = useState(() => Date.now() + detikKeMs(berlakuDetik));
  const [kirimUlangPada, setKirimUlangPada] = useState(() => Date.now() + detikKeMs(kirimUlangDetik));
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  /** Masa berlaku kode baru (detik); 0 = kode sudah tidak bisa dipakai */
  const setBerlaku = useCallback((detik: unknown) => {
    const t = Date.now();
    setNow(t);
    setKedaluwarsaPada(t + detikKeMs(detik));
  }, []);
  /** Jeda sebelum boleh kirim ulang (detik) */
  const setKirimUlang = useCallback((detik: unknown) => {
    const t = Date.now();
    setNow(t);
    setKirimUlangPada(t + detikKeMs(detik));
  }, []);

  const sisaBerlaku = Math.max(0, kedaluwarsaPada - now);
  const sisaJeda = Math.max(0, kirimUlangPada - now);
  return { sisaBerlaku, sisaJeda, kedaluwarsa: sisaBerlaku <= 0, setBerlaku, setKirimUlang };
}

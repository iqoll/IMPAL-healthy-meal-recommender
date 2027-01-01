// app/verify-email.tsx
// Halaman kode OTP, dipakai untuk dua hal:
//   - verifikasi email: saat login dengan akun yang emailnya belum diverifikasi (Register meneruskan ke Login)
//   - tujuan=login: login dari perangkat baru (password sudah benar, kode login dikirim ke email)
// Kode 6 digit dikirim ke email, berlaku 10 menit, dan bisa dikirim ulang setelah 60 detik.
// Kode benar -> perangkat diingat (services/perangkat.ts) -> sesi disimpan -> app/_layout.tsx otomatis
// memindahkan ke onboarding (verifikasi email = akun baru) atau ke Home (login dari perangkat baru).
import { useCallback, useRef, useState } from 'react';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from '@/shared/AppText';
import AuthScreen, { AuthButton, AuthLink, AuthMessage, authStyles, CodeTimer, ResendRow } from '@/components/AuthScreen';
import OtpCodeInput from '@/components/OtpCodeInput';
import { useOtpTimer } from '@/hooks/useOtpTimer';
import { OFFLINE_TEXT } from '@/services/api';
import { getTantanganLogin, postAuth, setTantanganLogin } from '@/services/auth';
import { simpanTokenPerangkat } from '@/services/perangkat';
import { setSession } from '@/services/session';
import { showMessage } from '@/utils/confirm';

const PANJANG_KODE = 6;

// Param dari halaman Register / Login (semua string karena lewat URL)
type Params = { email?: string; berlaku?: string; kirimUlang?: string; pesan?: string; tujuan?: string };

// Endpoint per mode. Mode login memakai tanda tantangan dari jawaban login, bukan email.
const ENDPOINT = {
  email: { verify: '/otp/verify', resend: '/otp/resend' },
  login: { verify: '/login/verify', resend: '/login/resend' },
};
const isiRequest = (modeLogin: boolean, email: string) => (modeLogin ? { tantangan: getTantanganLogin() } : { email });

export default function VerifyEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const email = params.email ?? '';
  const modeLogin = params.tujuan === 'login';
  const endpoint = ENDPOINT[modeLogin ? 'login' : 'email'];

  const [kode, setKode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(params.pesan ?? '');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const sedangCek = useRef(false);
  const timer = useOtpTimer(params.berlaku, params.kirimUlang);
  const { setBerlaku } = timer;

  const keLogin = useCallback(
    (pesan?: string) => {
      if (pesan) showMessage('Info', pesan);
      setTantanganLogin(null);
      router.replace({ pathname: '/login', params: { email } });
    },
    [email, router]
  );

  const verifikasi = useCallback(
    async (isi: string) => {
      if (sedangCek.current || isi.length !== PANJANG_KODE) return;
      sedangCek.current = true;
      setIsVerifying(true);
      setError('');
      try {
        const r = await postAuth(endpoint.verify, { ...isiRequest(modeLogin, email), kode: isi });
        if (r.ok) {
          await simpanTokenPerangkat(r.json.user?.email ?? email, r.json.perangkat);
          setTantanganLogin(null);
          // Verifikasi email = akun baru: isi onboarding dulu. Login dari perangkat baru langsung ke Home.
          await setSession(r.json.token, r.json.user, !modeLogin);
          return;
        }
        if (r.status === 409) return keLogin(r.json.message || 'Email sudah terverifikasi. Silakan login.');
        if (r.status === 401) return keLogin(r.json.message || 'Sesi login sudah habis. Silakan login ulang.');
        setKode('');
        setInfo('');
        setError(r.json.message || 'Kode tidak valid.');
        if (r.status === 410 || r.status === 429) setBerlaku(0); // kode lama sudah tidak bisa dipakai
      } catch {
        setError(OFFLINE_TEXT);
      } finally {
        sedangCek.current = false;
        setIsVerifying(false);
      }
    },
    [endpoint.verify, modeLogin, email, keLogin, setBerlaku]
  );

  const ubahKode = (isi: string) => {
    setKode(isi);
    if (error) setError('');
    if (isi.length === PANJANG_KODE) verifikasi(isi); // langsung dicek saat digit terakhir diisi
  };

  const kirimUlang = async () => {
    if (timer.sisaJeda > 0 || isResending) return;
    setIsResending(true);
    setError('');
    setInfo('');
    try {
      const r = await postAuth(endpoint.resend, isiRequest(modeLogin, email));
      if (r.ok) {
        setKode('');
        timer.setBerlaku(r.json.berlakuDetik);
        timer.setKirimUlang(r.json.kirimUlangDetik);
        setInfo(r.json.message || 'Kode baru sudah dikirim.');
      } else if (r.status === 401) {
        keLogin(r.json.message || 'Sesi login sudah habis. Silakan login ulang.');
      } else {
        if (r.json.tungguDetik) timer.setKirimUlang(r.json.tungguDetik);
        setError(r.json.message || 'Gagal mengirim ulang kode.');
      }
    } catch {
      setError(OFFLINE_TEXT);
    } finally {
      setIsResending(false);
    }
  };

  // Dibuka tanpa email (mis. alamat diketik langsung): kembali ke Login.
  // Mode login setelah aplikasi dimuat ulang: tanda tantangan di memori hilang, jadi login lagi.
  if (!email) return <Redirect href="/login" />;
  if (modeLogin && !getTantanganLogin()) return <Redirect href={{ pathname: '/login', params: { email } }} />;

  return (
    <AuthScreen
      icon={modeLogin ? 'shield-checkmark-outline' : 'mail-open-outline'}
      title={modeLogin ? "Verify It's You" : 'Verify Your Email'}
      subtitle={
        <>
          {modeLogin ? "You're logging in from a new device. " : ''}
          Enter the {PANJANG_KODE}-digit code we sent to{'\n'}
          <Text style={authStyles.email}>{email}</Text>
        </>
      }
      footer={
        <>
          <AuthButton
            label="Verify"
            onPress={() => verifikasi(kode)}
            loading={isVerifying}
            disabled={kode.length !== PANJANG_KODE}
          />
          <ResendRow sisaJeda={timer.sisaJeda} sending={isResending} onResend={kirimUlang} />
          <AuthLink label="Back to Log In" onPress={() => keLogin()} />
        </>
      }
    >
      <OtpCodeInput value={kode} onChange={ubahKode} length={PANJANG_KODE} error={!!error} disabled={isVerifying} />
      <CodeTimer sisaBerlaku={timer.sisaBerlaku} />
      <AuthMessage error={error} info={info} />
    </AuthScreen>
  );
}

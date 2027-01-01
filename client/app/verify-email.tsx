// app/verify-email.tsx
// Halaman kode OTP setelah registrasi, atau saat login dengan akun yang emailnya belum diverifikasi.
// Kode 6 digit dikirim ke email, berlaku 10 menit, dan bisa dikirim ulang setelah 60 detik.
// Kode benar -> sesi disimpan -> app/_layout.tsx otomatis memindahkan ke onboarding (akun baru).
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, shadows } from '@/styles/global';
import { Text } from '@/shared/AppText';
import OtpCodeInput from '@/components/OtpCodeInput';
import { getApiBaseUrl, OFFLINE_TEXT } from '@/services/api';
import { setSession } from '@/services/session';
import { showMessage } from '@/utils/confirm';

const PANJANG_KODE = 6;

// Param dari halaman Register / Login (semua string karena lewat URL)
type Params = { email?: string; berlaku?: string; kirimUlang?: string; pesan?: string };

const detikKeMs = (v: unknown) => Math.max(0, Number(v) || 0) * 1000;
const mmss = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

async function kirim(path: string, body: object) {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  let json: any = {};
  try {
    json = await res.json();
  } catch {}
  return { ok: res.ok, status: res.status, json };
}

export default function VerifyEmailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<Params>();
  const email = params.email ?? '';

  const [kode, setKode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(params.pesan ?? '');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const sedangCek = useRef(false);

  // Batas waktu disimpan sebagai jam (ms), lalu sisa waktunya dihitung ulang tiap detik
  const [now, setNow] = useState(() => Date.now());
  const [kedaluwarsaPada, setKedaluwarsaPada] = useState(() => Date.now() + detikKeMs(params.berlaku));
  const [kirimUlangPada, setKirimUlangPada] = useState(() => Date.now() + detikKeMs(params.kirimUlang));
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const sisaBerlaku = Math.max(0, kedaluwarsaPada - now);
  const sisaJeda = Math.max(0, kirimUlangPada - now);
  const kedaluwarsa = sisaBerlaku <= 0;

  const verifikasi = useCallback(
    async (isi: string) => {
      if (sedangCek.current || isi.length !== PANJANG_KODE) return;
      sedangCek.current = true;
      setIsVerifying(true);
      setError('');
      try {
        const r = await kirim('/api/auth/otp/verify', { email, kode: isi });
        if (r.ok) {
          await setSession(r.json.token, r.json.user, true); // akun baru: isi onboarding dulu
          return;
        }
        if (r.status === 409) {
          showMessage('Info', r.json.message || 'Email sudah terverifikasi. Silakan login.');
          router.replace({ pathname: '/login', params: { email } });
          return;
        }
        setKode('');
        setInfo('');
        setError(r.json.message || 'Kode tidak valid.');
        if (r.status === 410 || r.status === 429) setKedaluwarsaPada(Date.now()); // kode lama sudah tidak bisa dipakai
      } catch {
        setError(OFFLINE_TEXT);
      } finally {
        sedangCek.current = false;
        setIsVerifying(false);
      }
    },
    [email, router]
  );

  const ubahKode = (isi: string) => {
    setKode(isi);
    if (error) setError('');
    if (isi.length === PANJANG_KODE) verifikasi(isi); // langsung dicek saat digit terakhir diisi
  };

  const kirimUlang = async () => {
    if (sisaJeda > 0 || isResending) return;
    setIsResending(true);
    setError('');
    setInfo('');
    try {
      const r = await kirim('/api/auth/otp/resend', { email });
      if (r.ok) {
        setKode('');
        setKedaluwarsaPada(Date.now() + detikKeMs(r.json.berlakuDetik));
        setKirimUlangPada(Date.now() + detikKeMs(r.json.kirimUlangDetik));
        setInfo(r.json.message || 'Kode baru sudah dikirim.');
      } else {
        if (r.json.tungguDetik) setKirimUlangPada(Date.now() + detikKeMs(r.json.tungguDetik));
        setError(r.json.message || 'Gagal mengirim ulang kode.');
      }
    } catch {
      setError(OFFLINE_TEXT);
    } finally {
      setIsResending(false);
    }
  };

  // Dibuka tanpa email (mis. alamat diketik langsung): kembali ke Login
  if (!email) return <Redirect href="/login" />;

  const bisaVerifikasi = kode.length === PANJANG_KODE && !isVerifying;

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          <View style={styles.logoContainer}>
            <Image source={require('@/assets/images/MASEH.png')} style={styles.logoImage} resizeMode="contain" />
          </View>

          <View style={styles.iconCircle}>
            <Ionicons name="mail-open-outline" size={30} color={colors.primary} />
          </View>
          <Text style={styles.title}>Verify Your Email</Text>
          <Text style={styles.subtitle}>
            Enter the {PANJANG_KODE}-digit code we sent to{'\n'}
            <Text style={styles.email}>{email}</Text>
          </Text>

          <OtpCodeInput value={kode} onChange={ubahKode} length={PANJANG_KODE} error={!!error} disabled={isVerifying} />

          <Text style={[styles.timer, kedaluwarsa && styles.timerExpired]}>
            {kedaluwarsa ? 'Code expired. Request a new code below.' : `Code expires in ${mmss(sisaBerlaku)}`}
          </Text>

          {error ? (
            <View style={[styles.messageBox, styles.errorBox]}>
              <Ionicons name="alert-circle" size={18} color={colors.alert} />
              <Text style={[styles.messageText, styles.errorText]}>{error}</Text>
            </View>
          ) : info ? (
            <View style={[styles.messageBox, styles.infoBox]}>
              <Ionicons name="information-circle" size={18} color="#15803D" />
              <Text style={[styles.messageText, styles.infoText]}>{info}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.verifyButton, !bisaVerifikasi && styles.verifyButtonDisabled]}
            onPress={() => verifikasi(kode)}
            disabled={!bisaVerifikasi}
            activeOpacity={0.85}
          >
            {isVerifying ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.verifyText}>Verify</Text>}
          </TouchableOpacity>

          <View style={styles.row}>
            <Text style={styles.rowText}>{"Didn't get the code? "}</Text>
            {sisaJeda > 0 ? (
              <Text style={styles.rowMuted}>Resend in {mmss(sisaJeda)}</Text>
            ) : (
              <TouchableOpacity onPress={kirimUlang} disabled={isResending} activeOpacity={0.7}>
                <Text style={styles.rowAction}>{isResending ? 'Sending…' : 'Resend Code'}</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.backRow}
            onPress={() => router.replace({ pathname: '/login', params: { email } })}
            activeOpacity={0.7}
          >
            <Text style={styles.rowAction}>Back to Log In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoImage: {
    width: 70,
    height: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFF1E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 30,
    fontFamily: fonts.bold,
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 28,
  },
  email: {
    fontFamily: fonts.semiBold,
    color: colors.text,
  },
  timer: {
    marginTop: 14,
    fontSize: 13,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  timerExpired: {
    color: colors.alert,
  },
  messageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 16,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
  },
  infoBox: {
    backgroundColor: '#F0FDF4',
  },
  messageText: {
    flex: 1,
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  errorText: {
    color: colors.alert,
  },
  infoText: {
    color: '#15803D',
  },
  footer: {
    width: '100%',
    marginTop: 32,
  },
  verifyButton: {
    backgroundColor: '#111827',
    borderRadius: 9999,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
    marginBottom: 20,
  },
  verifyButtonDisabled: {
    opacity: 0.5,
  },
  verifyText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
  },
  rowMuted: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#9CA3AF',
  },
  rowAction: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.text,
  },
  backRow: {
    alignItems: 'center',
    marginTop: 16,
  },
});

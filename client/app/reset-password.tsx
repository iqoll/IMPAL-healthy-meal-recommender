// app/reset-password.tsx
// Lupa password, langkah 2: masukkan kode OTP dari email dan password baru.
// Kode berlaku 10 menit dan bisa dikirim ulang setelah 60 detik (sama seperti Verify Email).
// Kode benar -> password diganti dan langsung login -> app/_layout.tsx memindahkan ke Home.
// Perangkat ini diingat (services/perangkat.ts), sedangkan perangkat lain harus memasukkan kode login lagi.
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from '@/shared/AppText';
import AuthScreen, { AuthButton, AuthLink, AuthMessage, authStyles, CodeTimer, ResendRow } from '@/components/AuthScreen';
import AuthInput from '@/components/AuthInput';
import OtpCodeInput from '@/components/OtpCodeInput';
import { useOtpTimer } from '@/hooks/useOtpTimer';
import { ERROR_TEXT, OFFLINE_TEXT } from '@/services/api';
import { postAuth } from '@/services/auth';
import { setSession } from '@/services/session';
import { simpanTokenPerangkat } from '@/services/perangkat';
import { showMessage } from '@/utils/confirm';
import { validatePassword, validateRepeatPassword } from '@/utils/validation';

const PANJANG_KODE = 6;

// Param dari halaman Forgot Password (semua string karena lewat URL)
type Params = { email?: string; berlaku?: string; kirimUlang?: string; pesan?: string };

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const email = params.email ?? '';

  const [kode, setKode] = useState('');
  const [password, setPassword] = useState('');
  const [ulang, setUlang] = useState('');
  const [errorPassword, setErrorPassword] = useState('');
  const [errorUlang, setErrorUlang] = useState('');
  const [errorKode, setErrorKode] = useState('');
  const [info, setInfo] = useState(params.pesan ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const sedangSimpan = useRef(false); // mencegah request dobel saat tombol ditekan berkali-kali
  const timer = useOtpTimer(params.berlaku, params.kirimUlang);

  const simpan = async () => {
    if (sedangSimpan.current || kode.length !== PANJANG_KODE) return;
    // Password dicek di layar dulu; kalau ditolak, kode tidak dikirim ke server (jatah percobaan aman)
    const cekPassword = validatePassword(password);
    const cekUlang = validateRepeatPassword(password, ulang);
    setErrorPassword(cekPassword.message);
    setErrorUlang(cekUlang.message);
    if (!cekPassword.valid || !cekUlang.valid) return;

    sedangSimpan.current = true;
    setIsSaving(true);
    setErrorKode('');
    try {
      const r = await postAuth('/password/reset', { email, kode, password });
      if (r.ok) {
        showMessage('Password Diubah', r.json.message || 'Password berhasil diubah.');
        // Perangkat ini jadi tepercaya; perangkat lain harus memasukkan kode OTP login lagi
        await simpanTokenPerangkat(r.json.user?.email ?? email, r.json.perangkat);
        await setSession(r.json.token, r.json.user);
        return;
      }
      if (r.json.field === 'password') {
        setErrorPassword(r.json.message || ERROR_TEXT);
        return;
      }
      // Kode salah / kedaluwarsa / sudah 5 kali salah: isi kode dikosongkan, password tetap
      setKode('');
      setInfo('');
      setErrorKode(r.json.message || 'Kode tidak valid.');
      if (r.status === 410 || r.status === 429) timer.setBerlaku(0);
    } catch {
      setErrorKode(OFFLINE_TEXT);
    } finally {
      sedangSimpan.current = false;
      setIsSaving(false);
    }
  };

  const kirimUlang = async () => {
    if (timer.sisaJeda > 0 || isResending) return;
    setIsResending(true);
    setErrorKode('');
    setInfo('');
    try {
      const r = await postAuth('/password/resend', { email });
      if (r.ok) {
        setKode('');
        timer.setBerlaku(r.json.berlakuDetik);
        timer.setKirimUlang(r.json.kirimUlangDetik);
        setInfo(r.json.message || 'Kode baru sudah dikirim.');
      } else {
        if (r.json.tungguDetik) timer.setKirimUlang(r.json.tungguDetik);
        setErrorKode(r.json.message || 'Gagal mengirim ulang kode.');
      }
    } catch {
      setErrorKode(OFFLINE_TEXT);
    } finally {
      setIsResending(false);
    }
  };

  // Dibuka tanpa email (mis. alamat diketik langsung): mulai dari halaman Forgot Password
  if (!email) return <Redirect href="/forgot-password" />;

  return (
    <AuthScreen
      icon="lock-open-outline"
      title="Reset Password"
      subtitle={
        <>
          Enter the {PANJANG_KODE}-digit code we sent to{'\n'}
          <Text style={authStyles.email}>{email}</Text>
          {'\n'}and choose a new password.
        </>
      }
      footer={
        <>
          <AuthButton
            label="Reset Password"
            onPress={simpan}
            loading={isSaving}
            disabled={kode.length !== PANJANG_KODE}
          />
          <ResendRow sisaJeda={timer.sisaJeda} sending={isResending} onResend={kirimUlang} />
          <AuthLink label="Back to Log In" onPress={() => router.replace({ pathname: '/login', params: { email } })} />
        </>
      }
    >
      <OtpCodeInput
        value={kode}
        onChange={(isi) => {
          setKode(isi);
          if (errorKode) setErrorKode('');
        }}
        length={PANJANG_KODE}
        error={!!errorKode}
        disabled={isSaving}
      />
      <CodeTimer sisaBerlaku={timer.sisaBerlaku} />
      <AuthMessage error={errorKode} info={info} />

      <View style={styles.passwordFields}>
        <AuthInput
          label="New Password"
          icon="lock-closed-outline"
          secure
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            if (errorPassword) setErrorPassword('');
          }}
          placeholder="Min. 8 chars, A-Z, a-z, 0-9"
          error={errorPassword}
          editable={!isSaving}
        />
        <AuthInput
          label="Confirm New Password"
          icon="shield-checkmark-outline"
          secure
          value={ulang}
          onChangeText={(t) => {
            setUlang(t);
            if (errorUlang) setErrorUlang('');
          }}
          placeholder="Re-enter your new password"
          error={errorUlang}
          editable={!isSaving}
          onSubmitEditing={simpan}
        />
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  passwordFields: {
    marginTop: 24,
  },
});

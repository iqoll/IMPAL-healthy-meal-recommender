// app/forgot-password.tsx
// Lupa password, langkah 1: masukkan email akun. Server mengirim kode OTP 6 digit ke email itu,
// lalu kode dan password baru dimasukkan di app/reset-password.tsx.
// Jawaban server sama untuk email terdaftar maupun tidak (lihat server/routes/auth.ts).
import { useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AuthScreen, { AuthButton, AuthLink, AuthMessage } from '@/components/AuthScreen';
import AuthInput from '@/components/AuthInput';
import { ERROR_TEXT, OFFLINE_TEXT } from '@/services/api';
import { postAuth } from '@/services/auth';
import { validateEmail } from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  // Dari halaman Login: email yang sudah diketik ikut terisi
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [errorEmail, setErrorEmail] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const sedangKirim = useRef(false); // mencegah request dobel saat tombol ditekan berkali-kali

  const kirimKode = async () => {
    if (sedangKirim.current) return;
    const cek = validateEmail(email);
    setErrorEmail(cek.message);
    setError('');
    if (!cek.valid) return;

    sedangKirim.current = true;
    setIsSending(true);
    try {
      const r = await postAuth('/password/forgot', { email: email.trim() });
      if (r.ok) {
        router.replace({
          pathname: '/reset-password',
          params: {
            email: r.json.email,
            berlaku: String(r.json.berlakuDetik ?? 0),
            kirimUlang: String(r.json.kirimUlangDetik ?? 0),
            pesan: r.json.message ?? '',
          },
        });
        return;
      }
      setError(r.json.message || ERROR_TEXT);
    } catch {
      setError(OFFLINE_TEXT);
    } finally {
      sedangKirim.current = false;
      setIsSending(false);
    }
  };

  const keLogin = () => router.replace({ pathname: '/login', params: email.trim() ? { email: email.trim() } : {} });

  return (
    <AuthScreen
      icon="key-outline"
      title="Forgot Password"
      subtitle="Enter the email address of your account. We'll send you a 6-digit code to reset your password."
      footer={
        <>
          <AuthButton label="Send Code" onPress={kirimKode} loading={isSending} />
          <AuthLink label="Back to Log In" onPress={keLogin} />
        </>
      }
    >
      <AuthInput
        label="Email Address"
        icon="mail-outline"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          if (errorEmail) setErrorEmail('');
        }}
        placeholder="e.g janedoe@gmail.com"
        keyboardType="email-address"
        error={errorEmail}
        editable={!isSending}
        onSubmitEditing={kirimKode}
      />
      <AuthMessage error={error} />
    </AuthScreen>
  );
}

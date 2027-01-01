// app/login.tsx
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/styles/global';
import { showError, showMessage } from '@/utils/confirm';
import LoginHeader from '@/components/LoginHeader';
import LoginForm from '@/components/LoginForm';
import LoginFooter from '@/components/LoginFooter';
import { setSession } from '@/services/session';
import { getApiBaseUrl } from '@/services/api';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Dari halaman kode OTP (Back to Log In): email sudah terisi
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      showError('Peringatan', 'Email dan password tidak boleh kosong');
      return;
    }

    setIsLoading(true);
    try {
      const API_URL = `${getApiBaseUrl()}/api/auth/login`;
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        // Simpan token agar request lain tahu siapa penggunanya.
        // Setelah sesi tersimpan, app/_layout.tsx otomatis memindahkan ke halaman utama.
        await setSession(result.token, result.user);
      } else if (response.status === 403 && result.code === 'EMAIL_BELUM_VERIFIKASI') {
        // Password benar tetapi email belum diverifikasi: masukkan kode OTP dulu
        router.replace({
          pathname: '/verify-email',
          params: {
            email: result.email,
            berlaku: String(result.berlakuDetik ?? 0),
            kirimUlang: String(result.kirimUlangDetik ?? 0),
            pesan: result.message,
          },
        });
      } else if (response.status === 429) {
        // Terlalu banyak login gagal: dikunci sementara oleh server
        showError('Login Dikunci', result.message || 'Terlalu banyak percobaan login. Coba lagi nanti.');
      } else {
        // Jika password salah atau email tidak ditemukan
        showError('Gagal Login', result.message || 'Email atau password salah');
      }
    } catch (error) {
      console.error(error);
      showError('Error', 'Gagal terhubung ke server. Pastikan backend aktif.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // 'padding' di kedua platform, sama seperti layar chat (Android edge-to-edge)
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <LoginHeader />

        <LoginForm
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          onForgotPassword={() => showMessage('Info', 'Fitur lupa password belum tersedia')}
        />
        
        <LoginFooter
          onLoginPress={handleLogin}
          isLoading={isLoading}
          onSignUpPress={() => router.replace('/register')} // replace: halaman tidak menumpuk saat bolak-balik
        />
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
});
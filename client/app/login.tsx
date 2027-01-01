// app/login.tsx
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/styles/global';
import { showError } from '@/utils/confirm';
import LoginHeader from '@/components/LoginHeader';
import LoginForm from '@/components/LoginForm';
import LoginFooter from '@/components/LoginFooter';
import { setSession } from '@/services/session';
import { postAuth, setTantanganLogin } from '@/services/auth';
import { ambilTokenPerangkat } from '@/services/perangkat';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Dari halaman kode OTP (Back to Log In): email sudah terisi
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // State isLoading baru berlaku setelah render ulang, jadi ketukan cepat berikutnya ditahan lewat ref
  const sedangLogin = useRef(false);

  const handleLogin = async () => {
    if (sedangLogin.current) return;
    if (!email || !password) {
      showError('Peringatan', 'Email dan password tidak boleh kosong');
      return;
    }

    sedangLogin.current = true;
    setIsLoading(true);
    try {
      // Token perangkat tepercaya (jika ada): login dari perangkat ini tidak perlu kode OTP lagi
      const perangkat = await ambilTokenPerangkat(email);
      const { ok, status, json: result } = await postAuth('/login', { email, password, perangkat });

      if (ok) {
        // Simpan token agar request lain tahu siapa penggunanya.
        // Setelah sesi tersimpan, app/_layout.tsx otomatis memindahkan ke halaman utama.
        await setSession(result.token, result.user);
      } else if (status === 403 && result.code === 'EMAIL_BELUM_VERIFIKASI') {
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
      } else if (status === 403 && result.code === 'PERLU_KODE_LOGIN') {
        // Password benar, tetapi login dari perangkat baru: masukkan kode OTP login dari email
        setTantanganLogin(result.tantangan);
        router.replace({
          pathname: '/verify-email',
          params: {
            tujuan: 'login',
            email: result.email,
            berlaku: String(result.berlakuDetik ?? 0),
            kirimUlang: String(result.kirimUlangDetik ?? 0),
            pesan: result.message,
          },
        });
      } else if (status === 429) {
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
      sedangLogin.current = false;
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
          onForgotPassword={() => router.replace({ pathname: '/forgot-password', params: { email: email.trim() } })}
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
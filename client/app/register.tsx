// app/register.tsx
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getApiBaseUrl } from '@/services/api';
import { colors } from '@/styles/global';
import RegisterHeader from '@/components/RegisterHeader';
import RegisterForm from '@/components/RegisterForm';
import type { FormErrors } from '@/components/RegisterForm';
import RegisterFooter from '@/components/RegisterFooter';
import { validateRegisterForm } from '@/utils/validation';
import { showError } from '@/utils/confirm';

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // State untuk menampung pesan error inline per field
  const [errors, setErrors] = useState<FormErrors>({
    nama: '',
    email: '',
    password: '',
    repeatPassword: '',
  });

  const handleRegister = async () => {
    // ============================================================
    // Validasi input menggunakan RegEx dari utils/validation.ts
    // ============================================================
    const validation = validateRegisterForm(nama, email, password, repeatPassword);

    // Set error messages untuk setiap field (kosong jika valid)
    setErrors({
      nama: validation.nama.message,
      email: validation.email.message,
      password: validation.password.message,
      repeatPassword: validation.repeatPassword.message,
    });

    // Hentikan proses jika ada field yang tidak lolos validasi
    if (!validation.isAllValid) {
      return;
    }

    setIsLoading(true);
    try {
      const API_URL = `${getApiBaseUrl()}/api/auth/register`;

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: nama.trim(),
          email: email.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Akun dibuat, lalu email diverifikasi dengan kode OTP yang dikirim server
        router.replace({
          pathname: '/verify-email',
          params: {
            email: result.email,
            berlaku: String(result.berlakuDetik ?? 0),
            kirimUlang: String(result.kirimUlangDetik ?? 0),
            pesan: result.emailTerkirim ? '' : result.message,
          },
        });
      } else {
        showError('Gagal Registrasi', result.message || 'Terjadi kesalahan saat pendaftaran');
      }
    } catch (error) {
      console.error(error);
      showError('Error', 'Gagal terhubung ke server. Pastikan backend aktif.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <RegisterHeader />

        <RegisterForm
          nama={nama}
          setNama={setNama}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          repeatPassword={repeatPassword}
          setRepeatPassword={setRepeatPassword}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          showRepeatPassword={showRepeatPassword}
          setShowRepeatPassword={setShowRepeatPassword}
          errors={errors}
        />

        <RegisterFooter
          onRegisterPress={handleRegister}
          isLoading={isLoading}
          onLoginPress={() => router.replace('/login')} // replace: halaman tidak menumpuk saat bolak-balik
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

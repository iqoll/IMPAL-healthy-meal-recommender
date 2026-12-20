// app/login.tsx
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '@/styles/global';
import { Text } from '@/shared/AppText';
import { showError, showMessage } from '@/utils/confirm';
import LoginHeader from '@/components/LoginHeader';
import LoginForm from '@/components/LoginForm';
import LoginFooter from '@/components/LoginFooter';
import { setSession } from '@/services/session';
import { getApiBaseUrl } from '@/services/api';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Dari halaman Register setelah berhasil daftar: email terisi & pesan sukses tampil
  const params = useLocalSearchParams<{ email?: string; registered?: string }>();
  const justRegistered = params.registered === '1';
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
        {/* Dibungkus satu View agar jarak antar bagian (space-between) tidak berubah */}
        <View>
          <LoginHeader />
          {justRegistered && (
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle" size={20} color="#15803D" />
              <Text style={styles.successText}>Registrasi berhasil! Silakan masuk dengan akun baru Anda.</Text>
            </View>
          )}
        </View>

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
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 16,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    fontFamily: fonts.medium,
    color: '#15803D',
  },
});
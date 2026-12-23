import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { loadSession, useSession } from '@/services/session';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  // PlusJakartaSans_900Black,
} from '@expo-google-fonts/plus-jakarta-sans';

// Mencegah splash screen tertutup otomatis sebelum font selesai dimuat
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Jakarta-Regular': PlusJakartaSans_400Regular,
    'Jakarta-Medium': PlusJakartaSans_500Medium,
    'Jakarta-SemiBold': PlusJakartaSans_600SemiBold,
    'Jakarta-Bold': PlusJakartaSans_700Bold,
    'Jakarta-ExtraBold': PlusJakartaSans_800ExtraBold,
    // 'Jakarta-Black': PlusJakartaSans_900Black,
  });

  // Sesi login tersimpan dibaca dulu, supaya tidak sempat tampil halaman yang salah
  const { loaded: sessionLoaded, session } = useSession();
  useEffect(() => {
    loadSession();
  }, []);

  const ready = fontsLoaded && sessionLoaded;
  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  // Tampilkan loading screen sementara font & sesi sedang dimuat di latar belakang
  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fbfaf2' }}>
        <ActivityIndicator size="large" color="#FF6418" />
      </View>
    );
  }

  return (
    <>
      {/* Ikon status bar selalu gelap karena latar aplikasi terang (juga saat HP dalam dark mode) */}
      <StatusBar style="dark" />
      {/* Halaman dijaga status login: saat login / logout, pengguna otomatis dipindahkan.
          Login & register sengaja langsung di app/ (bukan grup), supaya saat belum login
          alamat "/" otomatis diarahkan ke halaman yang ada, yaitu /login. */}
      <Stack>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* Profile di luar (tabs) agar tidak muncul di bottom nav; tetap bisa dibuka lewat router.push('/profile') */}
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="feedback" options={{ headerShown: false }} />
          <Stack.Screen name="notification" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
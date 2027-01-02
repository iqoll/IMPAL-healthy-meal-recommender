import { useEffect, useState } from 'react';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { loadSession, useSession } from '@/services/session';
import {
  cancelAllDeviceReminders,
  configureNotificationHandler,
  initializeDeviceNotifications,
  isNativeNotificationSupported,
  resolveNotificationRoute,
  syncContextualDeviceNotifications,
} from '@/services/deviceNotifications';
import { restoreIngredientReminders } from '@/services/ingredients';
import { fetchNotifications, setUnreadNotificationCount } from '@/services/notifications';
import AppSplash, { SPLASH_DURATION } from '@/components/AppSplash';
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
// Tampilkan banner & suara notifikasi lokal HP walau aplikasi sedang terbuka
configureNotificationHandler();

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

  // Inisialisasi notifikasi HP (jadwal pengingat harian & bahan) lalu sinkronkan notifikasi terbaru
  // saat sudah login. Saat logout semua jadwal dibatalkan, supaya pengingat tidak berbunyi lagi.
  useEffect(() => {
    if (!sessionLoaded) return;
    if (!session || session.needsOnboarding) {
      setUnreadNotificationCount(0);
      if (!session) cancelAllDeviceReminders().catch(() => {});
      return;
    }

    let active = true;
    // Diambil lebih dulu, supaya titik di lonceng tidak menunggu izin notifikasi HP
    const latest = fetchNotifications('all').catch(() => null);
    const syncDevice = async () => {
      await initializeDeviceNotifications().catch(() => {});
      await restoreIngredientReminders().catch(() => {});
      const result = await latest;
      if (active && result) await syncContextualDeviceNotifications(result.notifications, result.unreadCount);
    };
    syncDevice().catch(() => {});
    return () => {
      active = false;
    };
  }, [sessionLoaded, session]);

  // Saat pengguna menekan banner notifikasi di HP, buka halaman tujuan
  useEffect(() => {
    if (!isNativeNotificationSupported() || !session || session.needsOnboarding) return;
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const target = resolveNotificationRoute(response.notification.request.content.data);
      if (target) router.push(target);
    });
    return () => subscription.remove();
  }, [session]);

  // Splash tampil minimal selama SPLASH_DURATION
  const [minTimeDone, setMinTimeDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setMinTimeDone(true), SPLASH_DURATION);
    return () => clearTimeout(timer);
  }, []);

  const needsOnboarding = !!session?.needsOnboarding;
  const ready = fontsLoaded && sessionLoaded && minTimeDone;

  // Splash bawaan ditutup begitu splash MASEH sudah tergambar di layar
  if (!ready) {
    return <AppSplash onLayout={() => SplashScreen.hideAsync()} />;
  }

  return (
    <>
      {/* Ikon status bar selalu gelap karena latar aplikasi terang (juga saat HP dalam dark mode) */}
      <StatusBar style="dark" />
      {/* Halaman dijaga status login: saat login / logout, pengguna otomatis dipindahkan.
          Login & register sengaja langsung di app/ (bukan grup), supaya saat belum login
          alamat "/" otomatis diarahkan ke halaman yang ada, yaitu /login. */}
      <Stack>
        <Stack.Protected guard={!!session && !needsOnboarding}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* Profile di luar (tabs) agar tidak muncul di bottom nav; tetap bisa dibuka lewat router.push('/profile') */}
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="feedback" options={{ headerShown: false }} />
          <Stack.Screen name="notification" options={{ headerShown: false }} />
        </Stack.Protected>
        {/* Tampil sekali untuk akun baru, setelah kode OTP benar */}
        <Stack.Protected guard={needsOnboarding}>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
          {/* Kode OTP verifikasi email setelah registrasi */}
          <Stack.Screen name="verify-email" options={{ headerShown: false }} />
          {/* Lupa password: minta kode OTP, lalu kode + password baru */}
          <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
          <Stack.Screen name="reset-password" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
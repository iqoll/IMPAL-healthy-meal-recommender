// app/(tabs)/_layout.tsx
import { Tabs, useRouter } from 'expo-router';
import FloatingTabBar from '@/components/FloatingTabBar';
import MainHeader from '@/shared/MainHeader';
import { MealsProvider } from '@/contexts/MealsContext';
import { showMessage } from '@/utils/confirm';

export default function TabLayout() {
  const router = useRouter();

  return (
    // Tanggal terpilih & status resep dipakai bersama oleh tab Meals dan Chat
    <MealsProvider>
      <Tabs
        backBehavior="history" // Tombol back di chat kembali ke tab sebelumnya
        tabBar={(props) => <FloatingTabBar {...props} />}
        screenOptions={{
          headerShown: true,
          header: () => (
            <MainHeader
              onProfilePress={() => router.push('/profile')}
              onNotificationPress={() => showMessage('Notifications', 'Fitur notifikasi belum tersedia.')}
            />
          ),
        }}
      >
        {/* 1. Home */}
        <Tabs.Screen
          name="index"
          options={{ title: 'Home' }}
        />

        {/* 2. Calendar */}
        <Tabs.Screen
          name="calendar"
          options={{ title: 'Calendar' }}
        />

        {/* 3. NutriAI / MasehAI */}
        <Tabs.Screen
          name="chat"
          options={{
            title: 'Chat',
            headerShown: false,
            tabBarStyle: { display: 'none' }, // Layar chat tampil penuh tanpa tab bar
          }}
        />

        {/* 4. Meals */}
        <Tabs.Screen
          name="meals"
          options={{ title: 'Meals' }}
        />

        {/* 5. Health */}
        <Tabs.Screen
          name="health"
          options={{ title: 'Health' }}
        />

        {/* Profile bukan tab: ada di app/profile.tsx (Stack), dibuka dari tombol profil di MainHeader */}
      </Tabs>
    </MealsProvider>
  );
}
import { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { globalStyles } from '@/styles/global';
import GreetingSection from '@/components/GreetingSection';
import IngredientsCard from '@/components/IngredientsCard';
import WeightTrackerCard from '@/components/WeightTrackerCard';
import MyTargetCard from '@/components/MyTargetCard';
import UpdateWeightSheet from '@/components/UpdateWeightSheet';   // BARU
import WeightEntry from '@/models/WeightEntry';                    // BARU
import { useTabBarSpace } from '@/hooks/useTabBarSpace';

export default function HomeScreen() {
  const router = useRouter();
  const tabBarSpace = useTabBarSpace();

  // BARU: state pop up Update Weight
  const [showUpdateWeight, setShowUpdateWeight] = useState(false);
  const [latestWeightKg, setLatestWeightKg] = useState(0); // nanti diisi dari API

  // BARU: dipanggil saat tombol Update ditekan (throw error kalau gagal -> sheet tetap terbuka)
  const handleSaveWeight = async (entry: WeightEntry) => {
    // TODO: panggil API di sini, kirim entry.dateKey dan entry.weightKg
    setLatestWeightKg(entry.weightKg);
  };

  return (
    <>
      <ScrollView
        style={globalStyles.container}
        contentContainerStyle={{ paddingBottom: tabBarSpace }} // Konten paling bawah tidak tertutup tab bar
        showsVerticalScrollIndicator={false}
      >
        <GreetingSection userName='Jane Doe'/>
        <MyTargetCard />

        <View style={styles.quickActionContainer}>
          <IngredientsCard
            onPress={() => router.push('/login')} // nanti diganti ke
            onQuickLogPress={() => router.push('/login')}
          />
          <WeightTrackerCard
            onPress={() => setShowUpdateWeight(true)} // BARU: buka pop up (card + ikon dumbbell)
          />
        </View>
      </ScrollView>

      {/* BARU: pop up Update Weight (Modal, jadi posisinya bebas) */}
      <UpdateWeightSheet
        visible={showUpdateWeight}
        initialWeightKg={latestWeightKg > 0 ? latestWeightKg : 60}
        onClose={() => setShowUpdateWeight(false)}
        onSaved={handleSaveWeight}
      />
    </>
  );
}

const styles = StyleSheet.create({
  quickActionContainer: {
    gap: 12,           // Kartu ditumpuk vertikal, selebar layar
    marginVertical: 12,
  },
});
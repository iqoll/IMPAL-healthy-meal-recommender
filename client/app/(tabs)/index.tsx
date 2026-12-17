import { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { globalStyles } from '@/styles/global';
import GreetingSection from '@/components/GreetingSection';
import IngredientsCard from '@/components/IngredientsCard';
import IngredientsSheet from '@/components/ingredients/IngredientsSheet';
import WeightTrackerCard from '@/components/WeightTrackerCard';
import MyTargetCard from '@/components/MyTargetCard';
import UpdateWeightSheet from '@/components/UpdateWeightSheet';
import WeightEntry from '@/models/WeightEntry';
import Ingredient, { SAMPLE_INGREDIENTS } from '@/models/Ingredient';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';

export default function HomeScreen() {
  const tabBarSpace = useTabBarSpace();

  // ---------- Ingredients ----------
  // Data contoh dulu, nanti diganti dari API
  const [ingredients, setIngredients] = useState<Ingredient[]>(SAMPLE_INGREDIENTS);
  const [ingredientsSheet, setIngredientsSheet] = useState({ visible: false, startWithForm: false });

  // id yang sudah ada = edit, selain itu bahan baru
  const handleSaveIngredient = (saved: Ingredient) =>
    setIngredients((prev) =>
      prev.some((item) => item.id === saved.id)
        ? prev.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...prev],
    );

  const handleDeleteIngredient = (id: string) =>
    setIngredients((prev) => prev.filter((item) => item.id !== id));

  // ---------- Update Weight ----------
  const [showUpdateWeight, setShowUpdateWeight] = useState(false);
  const [latestWeightKg, setLatestWeightKg] = useState(0); // nanti diisi dari API

  // Dipanggil saat tombol Update ditekan (throw error kalau gagal -> sheet tetap terbuka)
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
            onPress={() => setIngredientsSheet({ visible: true, startWithForm: false })}
            onQuickLogPress={() => setIngredientsSheet({ visible: true, startWithForm: true })}
          />
          <WeightTrackerCard
            onPress={() => setShowUpdateWeight(true)}
          />
        </View>
      </ScrollView>

      {/* Pop up (Modal, jadi posisinya bebas) */}
      <IngredientsSheet
        visible={ingredientsSheet.visible}
        startWithForm={ingredientsSheet.startWithForm}
        ingredients={ingredients}
        onClose={() => setIngredientsSheet((prev) => ({ ...prev, visible: false }))}
        onSave={handleSaveIngredient}
        onDelete={handleDeleteIngredient}
      />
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

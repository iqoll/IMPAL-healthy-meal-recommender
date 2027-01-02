import { useCallback, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { globalStyles } from '@/styles/global';
import GreetingSection from '@/components/GreetingSection';
import IngredientsCard from '@/components/IngredientsCard';
import IngredientsSheet from '@/components/ingredients/IngredientsSheet';
import WeightTrackerCard from '@/components/WeightTrackerCard';
import MyTargetCard from '@/components/MyTargetCard';
import UpdateWeightSheet from '@/components/UpdateWeightSheet';
import EditCaloriesSheet, { NutritionTargets } from '@/shared/EditCaloriesSheet';
import WeightEntry from '@/models/WeightEntry';
import Ingredient from '@/models/Ingredient';
import { deleteIngredient, fetchIngredients, saveIngredient } from '@/services/ingredients';
import { cancelIngredientExpiryReminder, scheduleIngredientExpiryReminder } from '@/services/deviceNotifications';
import { refreshUnreadNotificationCount } from '@/services/notifications';
import { DayMeals, fetchDayMeals, saveDailyGoal, sumMeals } from '@/services/meals';
import { fetchWeights, saveWeight, WeightData } from '@/services/weight';
import { toDateKey } from '@/utils/date';
import { useSession } from '@/services/session';
import { showError } from '@/utils/confirm';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';

export default function HomeScreen() {
  const tabBarSpace = useTabBarSpace();
  const { session } = useSession();

  // ---------- My Target hari ini & berat badan ----------
  // Dimuat ulang setiap kembali ke Home (mis. setelah mencatat makanan atau mengubah Personal Details).
  // Jika gagal, kartu tetap tampil dengan angka kosong.
  const [today, setToday] = useState<DayMeals | null>(null);
  const [weights, setWeights] = useState<WeightData | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchDayMeals(new Date()).then(setToday).catch(() => {});
      fetchWeights().then(setWeights).catch(() => {});
      refreshUnreadNotificationCount().catch(() => {});
    }, []),
  );

  const consumed = sumMeals(today?.entries ?? []);
  const goal = today?.goal;

  // ---------- Edit Calories & Nutrients (tap lingkaran kalori) ----------
  const [showEditTargets, setShowEditTargets] = useState(false);

  // Pop up baru dibuka setelah target dari server ada
  const openEditTargets = async () => {
    try {
      if (!today) setToday(await fetchDayMeals(new Date()));
      setShowEditTargets(true);
    } catch (error) {
      showError('Target kalori', error instanceof Error ? error.message : String(error));
    }
  };

  // Error dilempar lagi supaya pop up tetap terbuka
  const handleSaveTargets = async (targets: NutritionTargets) => {
    try {
      const saved = await saveDailyGoal(targets);
      setToday((prev) => (prev ? { ...prev, goal: saved } : prev));
    } catch (error) {
      showError('Gagal menyimpan', error instanceof Error ? error.message : String(error));
      throw error;
    }
  };

  // ---------- Ingredients (dari server: /api/ingredients) ----------
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [ingredientsLoading, setIngredientsLoading] = useState(false);
  const [ingredientsError, setIngredientsError] = useState<string | null>(null);
  const [ingredientsSheet, setIngredientsSheet] = useState({ visible: false, startWithForm: false });

  // Daftar dimuat ulang setiap pop up dibuka, agar selalu sama dengan database
  const loadIngredients = useCallback(async () => {
    setIngredientsLoading(true);
    setIngredientsError(null);
    try {
      setIngredients(await fetchIngredients());
    } catch (error) {
      setIngredientsError(error instanceof Error ? error.message : String(error));
    } finally {
      setIngredientsLoading(false);
    }
  }, []);

  const openIngredients = (startWithForm: boolean) => {
    setIngredientsSheet({ visible: true, startWithForm });
    loadIngredients();
  };

  // Error dilempar lagi supaya form / pop up tetap terbuka
  const handleSaveIngredient = async (ingredient: Ingredient, isNew: boolean) => {
    try {
      const saved = await saveIngredient(ingredient, isNew);
      setIngredients((prev) =>
        isNew ? [saved, ...prev] : prev.map((item) => (item.id === saved.id ? saved : item)),
      );
      scheduleIngredientExpiryReminder(saved.id, saved.name, saved.expiryDate).catch(() => {});
      refreshUnreadNotificationCount().catch(() => {});
    } catch (error) {
      showError('Gagal menyimpan', error instanceof Error ? error.message : String(error));
      throw error;
    }
  };

  const handleDeleteIngredient = async (id: string) => {
    try {
      await deleteIngredient(id);
      setIngredients((prev) => prev.filter((item) => item.id !== id));
      cancelIngredientExpiryReminder(id).catch(() => {});
      refreshUnreadNotificationCount().catch(() => {});
    } catch (error) {
      showError('Gagal menghapus', error instanceof Error ? error.message : String(error));
      throw error;
    }
  };

  // ---------- Update Weight (server: /api/weight) ----------
  const [showUpdateWeight, setShowUpdateWeight] = useState(false);
  const currentKg = weights?.currentKg ?? null;

  // Dipanggil saat tombol Update ditekan. Error dibiarkan terlempar -> sheet tetap terbuka & menampilkan pesan.
  const handleSaveWeight = async (entry: WeightEntry) => {
    const newCurrentKg = await saveWeight(entry);
    setWeights((prev) => ({
      currentKg: newCurrentKg,
      byDate: new Map(prev?.byDate).set(entry.dateKey, entry.weightKg),
    }));
    // Target kalori otomatis dihitung dari berat, jadi dimuat ulang
    fetchDayMeals(new Date()).then(setToday).catch(() => {});
  };

  return (
    <>
      <ScrollView
        style={globalStyles.container}
        contentContainerStyle={{ paddingBottom: tabBarSpace }} // Konten paling bawah tidak tertutup tab bar
        showsVerticalScrollIndicator={false}
      >
        <GreetingSection userName={session?.user.nama} />
        <MyTargetCard
          calories={consumed.calories}
          calorieGoal={goal?.calories ?? 0}
          protein={{ label: 'Protein', current: consumed.protein, target: goal?.protein ?? 0 }}
          carbs={{ label: 'Carbs', current: consumed.carbs, target: goal?.carbs ?? 0 }}
          fats={{ label: 'Fats', current: consumed.fats, target: goal?.fats ?? 0 }}
          onEditGoal={openEditTargets}
        />

        <View style={styles.quickActionContainer}>
          <IngredientsCard
            onPress={() => openIngredients(false)}
            onQuickLogPress={() => openIngredients(true)}
          />
          <WeightTrackerCard
            weight={currentKg !== null ? currentKg.toFixed(1) : '--'}
            onPress={() => setShowUpdateWeight(true)}
          />
        </View>
      </ScrollView>

      {/* Pop up (Modal, jadi posisinya bebas) */}
      {goal ? (
        <EditCaloriesSheet
          visible={showEditTargets}
          initialTargets={goal}
          onClose={() => setShowEditTargets(false)}
          onSave={handleSaveTargets}
        />
      ) : null}
      <IngredientsSheet
        visible={ingredientsSheet.visible}
        startWithForm={ingredientsSheet.startWithForm}
        ingredients={ingredients}
        loading={ingredientsLoading}
        error={ingredientsError}
        onRetry={loadIngredients}
        onClose={() => setIngredientsSheet((prev) => ({ ...prev, visible: false }))}
        onSave={handleSaveIngredient}
        onDelete={handleDeleteIngredient}
      />
      <UpdateWeightSheet
        visible={showUpdateWeight}
        initialWeightKg={currentKg ?? 60}
        weightForDate={(date) => weights?.byDate.get(toDateKey(date))}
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

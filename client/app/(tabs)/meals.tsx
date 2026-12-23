import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { colors, fonts, globalStyles } from '@/styles/global';
import { Text } from '@/shared/AppText';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { useMeals } from '@/contexts/MealsContext';
import { DailyGoal, MacroNutrient, MealEdit, MealEntry, MealType } from '@/types/meal';
import {
  deleteMealEntry,
  fetchDayMeals,
  fetchSavedMeals,
  logMeal,
  saveDailyGoal,
  sumMeals,
  updateMealEntry,
} from '@/services/meals';
import { addDays, toDateKey } from '@/utils/date';
import { confirmAction, showError } from '@/utils/confirm';
import DateSelector from '@/components/meals/DateSelector';
import CalorieGauge from '@/components/meals/CalorieGauge';
import MacroSummary from '@/components/meals/MacroSummary';
import MealsSectionHeader from '@/components/meals/MealsSectionHeader';
import MealGroup from '@/components/meals/MealGroup';
import EditMealSheet from '@/components/meals/EditMealSheet';
import LogFoodSheet from '@/components/log-food/LogFoodSheet';
import { SavedMealOption } from '@/components/log-food/MealOptionCard';
import { NewMealFormData } from '@/components/log-food/NewMealForm';
import EditCaloriesSheet, { NutritionTargets } from '@/shared/EditCaloriesSheet';
import SuccessPopup from '@/shared/SuccessPopup';

// Urutan & judul kelompok makanan yang ditampilkan
const MEAL_GROUPS: { type: MealType; title: string }[] = [
  { type: 'breakfast', title: 'Breakfast' },
  { type: 'lunch', title: 'Lunch' },
  { type: 'dinner', title: 'Dinner' },
  { type: 'snack', title: 'Snack' },
];

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

export default function MealsScreen() {
  const tabBarSpace = useTabBarSpace();
  const { selectedDate, setSelectedDate, unlinkMeal } = useMeals();
  const dateKey = toDateKey(selectedDate);

  // ---------- Makanan tanggal terpilih (server: /api/meals/day) ----------
  // dateKey ikut disimpan, supaya makanan tanggal lain tidak tampil saat pindah tanggal
  const [day, setDay] = useState<{ dateKey: string; entries: MealEntry[] } | null>(null);
  const [goal, setGoal] = useState<DailyGoal | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0); // abaikan jawaban lama jika tanggal sudah diganti lagi

  const loadDay = useCallback(async (date: Date) => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDayMeals(date);
      if (id !== requestId.current) return;
      setDay({ dateKey: toDateKey(date), entries: result.entries });
      setGoal(result.goal);
    } catch (e) {
      if (id === requestId.current) setError(errorText(e));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  // Dimuat ulang saat tanggal berganti & setiap kembali ke tab ini (mis. setelah ubah target di Profile)
  useFocusEffect(
    useCallback(() => {
      loadDay(selectedDate);
    }, [loadDay, selectedDate]),
  );

  const meals = day?.dateKey === dateKey ? day.entries : [];
  const totals = sumMeals(meals);
  const macros: MacroNutrient[] = [
    { label: 'Protein', current: totals.protein, target: goal?.protein ?? 0 },
    { label: 'Carbs', current: totals.carbs, target: goal?.carbs ?? 0 },
    { label: 'Fats', current: totals.fats, target: goal?.fats ?? 0 },
  ];

  // ---------- Edit Calories & Nutrients (ikon pensil di target kalori) ----------
  const [showEditTargets, setShowEditTargets] = useState(false);

  // Pop up baru dibuka setelah target dari server ada
  const openEditTargets = async () => {
    try {
      if (!goal) setGoal((await fetchDayMeals(selectedDate)).goal);
      setShowEditTargets(true);
    } catch (e) {
      showError('Target kalori', errorText(e));
    }
  };

  // Error dilempar lagi supaya pop up tetap terbuka
  const handleSaveTargets = async (targets: NutritionTargets) => {
    try {
      setGoal(await saveDailyGoal(targets));
    } catch (e) {
      showError('Gagal menyimpan', errorText(e));
      throw e;
    }
  };

  // ---------- Log Food (My meals dari server: /api/meals/saved) ----------
  const [isLogFoodVisible, setIsLogFoodVisible] = useState(false);
  const [savedMeals, setSavedMeals] = useState<SavedMealOption[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedError, setSavedError] = useState<string | null>(null);

  const openLogFood = async () => {
    setIsLogFoodVisible(true);
    setSavedLoading(true);
    setSavedError(null);
    try {
      setSavedMeals(await fetchSavedMeals());
    } catch (e) {
      setSavedError(errorText(e));
    } finally {
      setSavedLoading(false);
    }
  };

  const addEntry = (entry: MealEntry, forDateKey: string) =>
    setDay((prev) =>
      prev && prev.dateKey === forDateKey ? { ...prev, entries: [...prev.entries, entry] } : prev,
    );

  // Error dilempar lagi supaya pop up Log Food tetap terbuka
  const handleAddSavedMeal = async (meal: SavedMealOption, type: MealType) => {
    try {
      const { entry } = await logMeal({ date: selectedDate, type, menuId: meal.id });
      addEntry(entry, dateKey);
    } catch (e) {
      showError('Gagal menyimpan', errorText(e));
      throw e;
    }
  };

 const handleSubmitNewMeal = async (data: NewMealFormData, type: MealType) => {
    try {
      const { entry, savedMeal } = await logMeal({
        date: selectedDate,
        type,
        portion: data.portion,
        menu: { name: data.name, calories: data.calories, protein: data.protein, carbs: data.carbs, fats: data.fats },
        saveToMyMeals: data.saveToMyMeals,
      });
      addEntry(entry, dateKey);
      if (savedMeal) {
        // Nama yang sama diganti versi terbaru (sama dengan server)
        setSavedMeals((prev) => [
          savedMeal,
          ...prev.filter((m) => m.name.toLowerCase() !== savedMeal.name.toLowerCase()),
        ]);
      }

      // Tutup LogFoodSheet lalu beri jeda singkat agar transisi Modal tidak bentrok di iOS
      setIsLogFoodVisible(false);
      if (successTimer.current) clearTimeout(successTimer.current);
      successTimer.current = setTimeout(() => {
        setSuccessPopup({ visible: true, entry });
      }, 300);
    } catch (e) {
      showError('Gagal menyimpan', errorText(e));
      throw e;
    }
  };
  // ---------- Kartu sukses setelah "Add to Breakfast/Lunch/Dinner/Snack" ----------
  const [successPopup, setSuccessPopup] = useState<{
    visible: boolean;
    entry: MealEntry | null;
  }>({ visible: false, entry: null });
  const [undoing, setUndoing] = useState(false);
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (successTimer.current) clearTimeout(successTimer.current);
    };
  }, []);

  const closeSuccessPopup = () =>
    setSuccessPopup((prev) => ({ ...prev, visible: false }));

  // Tombol Cancel membatalkan (menghapus) makanan yang baru saja ditambahkan ke daftar harian
  const handleCancelAddedMeal = async () => {
    const entry = successPopup.entry;
    if (!entry || undoing) {
      closeSuccessPopup();
      return;
    }

    setUndoing(true);
    try {
      await deleteMealEntry(entry.id);
      setDay((prev) =>
        prev ? { ...prev, entries: prev.entries.filter((e) => e.id !== entry.id) } : prev,
      );
      unlinkMeal(entry.id);
      closeSuccessPopup();
    } catch (e) {
      showError('Gagal membatalkan', errorText(e));
    } finally {
      setUndoing(false);
    }
  };

  // ---------- Edit & hapus makanan (geser item ke kiri, atau tap untuk edit) ----------
  const [openMealId, setOpenMealId] = useState<string | null>(null); // Hanya satu item yang terbuka
  // Makanan tetap disimpan saat sheet ditutup, agar isinya tidak hilang selama animasi tutup
  const [editSheet, setEditSheet] = useState<{ visible: boolean; meal: MealEntry | null }>({
    visible: false,
    meal: null,
  });
  const closeEditSheet = () => setEditSheet((prev) => ({ ...prev, visible: false }));

  const handleEditMeal = (meal: MealEntry) => {
    setOpenMealId(null);
    setEditSheet({ visible: true, meal });
  };

  // Jika gagal, form tetap terbuka agar isiannya tidak hilang
  const handleSaveMeal = async (id: string, edited: MealEdit) => {
    try {
      const entry = await updateMealEntry(id, edited);
      setDay((prev) => (prev ? { ...prev, entries: prev.entries.map((e) => (e.id === id ? entry : e)) } : prev));
      closeEditSheet();
    } catch (e) {
      showError('Gagal menyimpan', errorText(e));
    }
  };

  const handleDeleteMeal = (meal: MealEntry) =>
    confirmAction({
      title: 'Delete Meal',
      message: `Delete "${meal.name}" from your meals?`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        try {
          await deleteMealEntry(meal.id);
          setDay((prev) => (prev ? { ...prev, entries: prev.entries.filter((e) => e.id !== meal.id) } : prev));
          unlinkMeal(meal.id);
          setOpenMealId(null);
          closeEditSheet();
        } catch (e) {
          showError('Gagal menghapus', errorText(e));
        }
      },
    });

  const isFirstLoad = loading && day?.dateKey !== dateKey;

  return (
    <>
      <ScrollView
        style={globalStyles.container}
        contentContainerStyle={{ paddingBottom: tabBarSpace }} // Konten paling bawah tidak tertutup tab bar
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={() => setOpenMealId(null)}
      >
        <DateSelector
          date={selectedDate}
          onPrev={() => setSelectedDate((d) => addDays(d, -1))}
          onNext={() => setSelectedDate((d) => addDays(d, 1))}
        />

        <CalorieGauge
          consumed={totals.calories}
          goal={goal?.calories ?? 0}
          onEditGoal={openEditTargets}
        />

        <MacroSummary macros={macros} />

        <MealsSectionHeader onLogMealsPress={openLogFood} />

        {isFirstLoad ? (
          <ActivityIndicator style={styles.state} color={colors.primary} />
        ) : error && day?.dateKey !== dateKey ? (
          <TouchableOpacity style={styles.state} onPress={() => loadDay(selectedDate)} activeOpacity={0.7}>
            <Text style={styles.stateText}>{error}</Text>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        ) : meals.length === 0 ? (
          <Text style={[styles.state, styles.stateText]}>No meals logged for this day yet.</Text>
        ) : (
          MEAL_GROUPS.map((group) => (
            <MealGroup
              key={group.type}
              title={group.title}
              meals={meals.filter((meal) => meal.type === group.type)}
              openMealId={openMealId}
              onOpenMealChange={setOpenMealId}
              onEditMeal={handleEditMeal}
              onDeleteMeal={handleDeleteMeal}
            />
          ))
        )}
      </ScrollView>

      <LogFoodSheet
        visible={isLogFoodVisible}
        onClose={() => setIsLogFoodVisible(false)}
        meals={savedMeals}
        mealsLoading={savedLoading}
        mealsError={savedError}
        onAddSavedMeal={handleAddSavedMeal}
        onSubmitNewMeal={handleSubmitNewMeal}
      />

      {goal ? (
        <EditCaloriesSheet
          visible={showEditTargets}
          initialTargets={goal}
          onClose={() => setShowEditTargets(false)}
          onSave={handleSaveTargets}
        />
      ) : null}

      <EditMealSheet
        visible={editSheet.visible}
        meal={editSheet.meal}
        onClose={closeEditSheet}
        onSave={handleSaveMeal}
        onDelete={handleDeleteMeal}
      />
      <SuccessPopup
        visible={successPopup.visible}
        message="Your food is added to daily meals"
        busy={undoing}
        onClose={closeSuccessPopup}
        onCancel={handleCancelAddedMeal}
        onConfirm={closeSuccessPopup}
      />
    </>

  );
}

const styles = StyleSheet.create({
  state: {
    marginTop: 24,
    alignItems: 'center',
  },
  stateText: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#8E8E93',
    textAlign: 'center',
  },
  retryText: {
    marginTop: 6,
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.primary,
  },
});

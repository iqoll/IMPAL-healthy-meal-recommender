import { useState } from 'react';
import { ScrollView, Alert } from 'react-native';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { MacroNutrient, MealEntry, MealType } from '@/types/meal';
import DateSelector from '@/components/meals/DateSelector';
import CalorieGauge from '@/components/meals/CalorieGauge';
import MacroSummary from '@/components/meals/MacroSummary';
import MealsSectionHeader from '@/components/meals/MealsSectionHeader';
import MealGroup from '@/components/meals/MealGroup';
import EditMealSheet from '@/components/meals/EditMealSheet';
import LogFoodSheet from '@/components/log-food/LogFoodSheet';
import MealsLoadStatus from '@/components/meals/MealsLoadStatus';
import { useLoadMonth, useMeals } from '@/contexts/MealsContext';
import { confirmDelete } from '@/utils/confirmDelete';
import { addDays } from '@/utils/date';
import { showError } from '@/utils/showMessage';

// Urutan & judul kelompok makanan yang ditampilkan
const MEAL_GROUPS: { type: MealType; title: string }[] = [
  { type: 'breakfast', title: 'Breakfast' },
  { type: 'lunch', title: 'Lunch' },
  { type: 'dinner', title: 'Dinner' },
  { type: 'snack', title: 'Snack' },
];

// Data contoh — nanti diganti dari API (tabel kebutuhan_nutrisi)
const CALORIE_GOAL = 2400;

const MOCK_MACROS: MacroNutrient[] = [
  { label: 'Protein', current: 10, target: 30 },
  { label: 'Carbs', current: 12, target: 250 },
  { label: 'Fats', current: 14, target: 16 },
];

export default function MealsScreen() {
  const tabBarSpace = useTabBarSpace();
  const {
    selectedDate,
    setSelectedDate,
    getMeals,
    getStatus,
    loadMonth,
    addMeal,
    updateMeal,
    deleteMeal,
  } = useMeals();
  useLoadMonth(selectedDate);
  const meals = getMeals(selectedDate);
  const [isLogFoodVisible, setIsLogFoodVisible] = useState(false);
  const [openMealId, setOpenMealId] = useState<string | null>(null); // Hanya satu item yang terbuka
  // Makanan tetap disimpan saat sheet ditutup, agar isinya tidak hilang selama animasi tutup
  const [editSheet, setEditSheet] = useState<{ visible: boolean; meal: MealEntry | null }>({
    visible: false,
    meal: null,
  });

  const consumed = meals.reduce((total, meal) => total + meal.calories, 0);

  const closeEditSheet = () => setEditSheet((prev) => ({ ...prev, visible: false }));

  const handleEditMeal = (meal: MealEntry) => {
    setOpenMealId(null);
    setEditSheet({ visible: true, meal });
  };

  const handleSaveMeal = async (saved: MealEntry) => {
    try {
      await updateMeal(saved);
      closeEditSheet();
    } catch (error) {
      showError('Failed to save meal', error); // Form tetap terbuka, isiannya tidak hilang
    }
  };

  const handleDeleteMeal = (meal: MealEntry) =>
    confirmDelete('Delete Meal', `Delete "${meal.name}" from your meals?`, async () => {
      try {
        await deleteMeal(meal.id);
        setOpenMealId(null);
        closeEditSheet();
      } catch (error) {
        showError('Failed to delete meal', error);
      }
    });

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
          consumed={consumed}
          goal={CALORIE_GOAL}
          onEditGoal={() => Alert.alert('Edit Target', 'Form edit target kalori menyusul.')}
        />

        <MacroSummary macros={MOCK_MACROS} />

        <MealsSectionHeader
          onLogMealsPress={() => setIsLogFoodVisible(true)}
        />

        <MealsLoadStatus
          status={getStatus(selectedDate)}
          isEmpty={meals.length === 0}
          emptyText="No meals logged yet."
          onRetry={() => loadMonth(selectedDate)}
        />

        {MEAL_GROUPS.map((group) => (
          <MealGroup
            key={group.type}
            title={group.title}
            meals={meals.filter((meal) => meal.type === group.type)}
            openMealId={openMealId}
            onOpenMealChange={setOpenMealId}
            onEditMeal={handleEditMeal}
            onDeleteMeal={handleDeleteMeal}
          />
        ))}
      </ScrollView>

      <LogFoodSheet
        visible={isLogFoodVisible}
        onClose={() => setIsLogFoodVisible(false)}
        onLogMeal={async (meal) => {
          await addMeal(selectedDate, meal, 'manual');
        }}
      />
      <EditMealSheet
        visible={editSheet.visible}
        meal={editSheet.meal}
        onClose={closeEditSheet}
        onSave={handleSaveMeal}
        onDelete={handleDeleteMeal}
      />
    </>
  );
}
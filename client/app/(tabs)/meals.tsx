import { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { MacroNutrient, MealEntry, MealType } from '@/types/meal';
import DateSelector from '@/components/meals/DateSelector';
import CalorieGauge from '@/components/meals/CalorieGauge';
import MacroSummary from '@/components/meals/MacroSummary';
import MealsSectionHeader from '@/components/meals/MealsSectionHeader';
import MealGroup from '@/components/meals/MealGroup';
import LogFoodSheet from '@/components/log-food/LogFoodSheet';
import EditCaloriesSheet, {
  DEFAULT_NUTRITION_TARGETS,
  NutritionTargets,
} from '@/shared/EditCaloriesSheet';

// Urutan & judul kelompok makanan yang ditampilkan
const MEAL_GROUPS: { type: MealType; title: string }[] = [
  { type: 'breakfast', title: 'Breakfast' },
  { type: 'lunch', title: 'Lunch' },
  { type: 'dinner', title: 'Dinner' },
  { type: 'snack', title: 'Snack' },
];

// Data contoh — nanti diganti dari API berdasarkan tanggal terpilih
const MOCK_MEALS: MealEntry[] = [
  { id: '1', name: 'Egg Benedict', calories: 595, type: 'breakfast' },
  { id: '2', name: 'Banana', calories: 40, type: 'breakfast' },
  { id: '3', name: 'Bakso', calories: 325, type: 'lunch' },
  { id: '4', name: 'Watermelon', calories: 95, type: 'lunch' },
];

const MOCK_MACRO_CURRENT = {
  protein: 10,
  carbs: 12,
  fats: 14,
};

const shiftDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

export default function MealsScreen() {
  const tabBarSpace = useTabBarSpace();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [meals, setMeals] = useState<MealEntry[]>(MOCK_MEALS);
  const [isLogFoodVisible, setIsLogFoodVisible] = useState(false);

  // Target kalori & makro harian
  const [targets, setTargets] = useState<NutritionTargets>(DEFAULT_NUTRITION_TARGETS);
  const [showEditTargets, setShowEditTargets] = useState(false);

  const consumed = useMemo(
    () => meals.reduce((total, meal) => total + meal.calories, 0),
    [meals],
  );

  const macros: MacroNutrient[] = useMemo(
    () => [
      { label: 'Protein', current: MOCK_MACRO_CURRENT.protein, target: targets.protein },
      { label: 'Carbs', current: MOCK_MACRO_CURRENT.carbs, target: targets.carbs },
      { label: 'Fats', current: MOCK_MACRO_CURRENT.fats, target: targets.fats },
    ],
    [targets],
  );

  const handleLogMeal = (newMeal: MealEntry) => {
    setMeals((prevMeals) => [...prevMeals, newMeal]);
  };

  const handleSaveTargets = (nextTargets: NutritionTargets) => {
    // TODO: panggil API simpan target kalori & makro
    setTargets(nextTargets);
  };

  return (
    <>
      <ScrollView
        style={globalStyles.container}
        contentContainerStyle={{ paddingBottom: tabBarSpace }} // Konten paling bawah tidak tertutup tab bar
        showsVerticalScrollIndicator={false}
      >
        <DateSelector
          date={selectedDate}
          onPrev={() => setSelectedDate((d) => shiftDays(d, -1))}
          onNext={() => setSelectedDate((d) => shiftDays(d, 1))}
        />

        <CalorieGauge
          consumed={consumed}
          goal={targets.calories}
          onEditGoal={() => setShowEditTargets(true)}
        />

        <MacroSummary macros={macros} />

        <MealsSectionHeader
          onLogMealsPress={() => setIsLogFoodVisible(true)}
        />

        {MEAL_GROUPS.map((group) => (
          <MealGroup
            key={group.type}
            title={group.title}
            meals={meals.filter((meal) => meal.type === group.type)}
          />
        ))}
      </ScrollView>

      <LogFoodSheet
        visible={isLogFoodVisible}
        onClose={() => setIsLogFoodVisible(false)}
        onLogMeal={handleLogMeal}
      />

      <EditCaloriesSheet
        visible={showEditTargets}
        initialTargets={targets}
        onClose={() => setShowEditTargets(false)}
        onSave={handleSaveTargets}
      />
    </>
  );
}
import { useMemo, useState } from 'react';
import { ScrollView, Alert } from 'react-native';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { MacroNutrient, MealEntry, MealType } from '@/types/meal';
import DateSelector from '@/components/meals/DateSelector';
import CalorieGauge from '@/components/meals/CalorieGauge';
import MacroSummary from '@/components/meals/MacroSummary';
import MealsSectionHeader from '@/components/meals/MealsSectionHeader';
import MealGroup from '@/components/meals/MealGroup';
import LogFoodSheet from '@/components/log-food/LogFoodSheet';


// Urutan & judul kelompok makanan yang ditampilkan
const MEAL_GROUPS: { type: MealType; title: string }[] = [
  { type: 'breakfast', title: 'Breakfast' },
  { type: 'lunch', title: 'Lunch' },
  { type: 'dinner', title: 'Dinner' },
  { type: 'snack', title: 'Snack' },
];

// Data contoh — nanti diganti dari API berdasarkan tanggal terpilih
const CALORIE_GOAL = 2400;

const MOCK_MEALS: MealEntry[] = [
  { id: '1', name: 'Egg Benedict', calories: 595, type: 'breakfast' },
  { id: '2', name: 'Banana', calories: 40, type: 'breakfast' },
  { id: '3', name: 'Bakso', calories: 325, type: 'lunch' },
  { id: '4', name: 'Watermelon', calories: 95, type: 'lunch' },
];

const MOCK_MACROS: MacroNutrient[] = [
  { label: 'Protein', current: 10, target: 30 },
  { label: 'Carbs', current: 12, target: 250 },
  { label: 'Fats', current: 14, target: 16 },
];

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

  const consumed = useMemo(
    () => meals.reduce((total, meal) => total + meal.calories, 0),
    [meals],
  );

  const handleLogMeal = (newMeal: MealEntry) => {
    setMeals((prevMeals) => [...prevMeals, newMeal]);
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
          goal={CALORIE_GOAL}
          onEditGoal={() => Alert.alert('Edit Target', 'Form edit target kalori menyusul.')}
        />

        <MacroSummary macros={MOCK_MACROS} />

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
  onPressAddNewMeal={(category) => {
    setIsLogFoodVisible(false);
    Alert.alert('Add New Meal', `Form tambah makanan baru (${category}) menyusul.`);
  }}
/>
    </>
  );
}
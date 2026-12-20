// components/meals/MealGroup.tsx
// Satu kelompok makanan (BREAKFAST, LUNCH, dst.) beserta daftar item-nya
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import { MealEntry } from '@/types/meal';
import MealItem from './MealItem';

interface MealGroupProps {
  title: string;
  meals: MealEntry[];
  openMealId: string | null;                        // Item yang tombol Edit & Delete-nya terbuka
  onOpenMealChange: (id: string | null) => void;
  onEditMeal: (meal: MealEntry) => void;
  onDeleteMeal: (meal: MealEntry) => void;
}

export default function MealGroup({
  title,
  meals,
  openMealId,
  onOpenMealChange,
  onEditMeal,
  onDeleteMeal,
}: MealGroupProps) {
  if (meals.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title.toUpperCase()}</Text>

      <View style={styles.list}>
        {meals.map((meal) => (
          <MealItem
            key={meal.id}
            name={meal.name}
            calories={meal.calories}
            isOpen={openMealId === meal.id}
            onOpenChange={(open) => onOpenMealChange(open ? meal.id : null)}
            onEdit={() => onEditMeal(meal)}
            onDelete={() => onDeleteMeal(meal)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  title: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#8E8E93',
    letterSpacing: 0.3,
    marginBottom: 10,
  },
  list: {
    gap: 10,
  },
});

// components/meals/MealItem.tsx
// Satu makanan. Geser ke kiri untuk memunculkan tombol Edit & Delete, tap untuk edit.
import { StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import SwipeableRow from '@/shared/SwipeableRow';
import { fonts } from '@/styles/global';

interface MealItemProps {
  name: string;
  calories: number;
  isOpen: boolean;                          // Tombol Edit & Delete sedang terlihat
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function MealItem({ name, calories, ...swipeProps }: MealItemProps) {
  return (
    <SwipeableRow style={styles.card} contentStyle={styles.content} {...swipeProps}>
      <Text numberOfLines={1} style={styles.name}>{name}</Text>
      <Text style={styles.calories}>{calories} Kcal</Text>
    </SwipeableRow>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F9F9F9',
    borderRadius: 14,
  },
  content: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#111111',
  },
  calories: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },
});

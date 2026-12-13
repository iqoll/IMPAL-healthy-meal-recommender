// components/meals/MealItem.tsx
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

interface MealItemProps {
  name: string;
  calories: number;
  onPress?: () => void;
}

export default function MealItem({ name, calories, onPress }: MealItemProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <Text numberOfLines={1} style={styles.name}>{name}</Text>
      <Text style={styles.calories}>{calories} Kcal</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: '#F9F9F9',
    borderRadius: 14,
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

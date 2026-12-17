// components/calendar/MealSection.tsx
// Satu waktu makan (BREAKFAST, LUNCH, ...) + total kcal + daftar menu
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import { MenuItem } from '@/types/calendar';
import { formatNumber } from '@/utils/format';
import MenuItemRow from './MenuItemRow';

interface MealSectionProps {
  title: string;
  items: MenuItem[];
  showDivider?: boolean;
}

export default function MealSection({ title, items, showDivider = true }: MealSectionProps) {
  const totalCalories = items.reduce((sum, item) => sum + item.calories, 0);
  const isEmpty = items.length === 0;

  return (
    <View style={[styles.container, showDivider && styles.divider]}>
      <View style={styles.header}>
        <Text style={styles.title}>{title.toUpperCase()}</Text>
        {!isEmpty && <Text style={styles.total}>{formatNumber(totalCalories)} kcal</Text>}
      </View>

      {isEmpty ? (
        <Text style={styles.empty}>Nothing logged yet</Text>
      ) : (
        items.map((item) => <MenuItemRow key={item.id} item={item} />)
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 14,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#9A9A9E',
    letterSpacing: 0.3,
  },
  total: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },
  empty: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#111111',
    marginTop: 8,
  },
});

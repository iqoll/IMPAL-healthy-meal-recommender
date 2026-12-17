// components/calendar/NutritionTotalsBar.tsx
// Total gizi sehari: kcal, protein, carbs, fats
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import { NutritionTotals } from '@/types/calendar';
import { formatNumber } from '@/utils/format';

interface NutritionTotalsBarProps {
  totals: NutritionTotals;
}

export default function NutritionTotalsBar({ totals }: NutritionTotalsBarProps) {
  const items = [
    { value: formatNumber(totals.calories), label: 'kcal' },
    { value: `${formatNumber(totals.protein)} g`, label: 'Protein' },
    { value: `${formatNumber(totals.carbs)} g`, label: 'Carbs' },
    { value: `${formatNumber(totals.fats)} g`, label: 'Fats' },
  ];

  return (
    <View style={styles.container}>
      {items.map((item) => (
        <View key={item.label} style={styles.item}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={styles.value}>
            {item.value}
          </Text>
          <Text numberOfLines={1} style={styles.label}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
  value: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },
  label: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#9A9A9E',
  },
});

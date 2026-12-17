// components/calendar/MenuItemRow.tsx
// Satu menu: nama + kcal, dan baris makro "• P 14 g • C 68 g • F 8 g"
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import { MenuItem } from '@/types/calendar';
import { formatNumber } from '@/utils/format';

interface MenuItemRowProps {
  item: MenuItem;
}

export default function MenuItemRow({ item }: MenuItemRowProps) {
  const macros = [
    { key: 'P', value: item.protein },
    { key: 'C', value: item.carbs },
    { key: 'F', value: item.fats },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.calories}>{formatNumber(item.calories)} kcal</Text>
      </View>

      <View style={styles.macroRow}>
        {macros.map((macro) => (
          <View key={macro.key} style={styles.macro}>
            <View style={styles.bullet} />
            <Text style={styles.macroText}>
              {macro.key} {formatNumber(macro.value)} g
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#111111',
  },
  calories: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#9A9A9E',
    marginTop: 1,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  macro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E5',
  },
  macroText: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: '#B0B0B5',
  },
});

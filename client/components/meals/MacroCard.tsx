// components/meals/MacroCard.tsx
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import { MacroNutrient } from '@/types/meal';

export default function MacroCard({ label, current, target }: MacroNutrient) {
  const ratio = target > 0 ? Math.max(0, Math.min(1, current / target)) : 0;

  return (
    <View style={styles.card}>
      <Text numberOfLines={1} style={styles.label}>{label}</Text>
      <Text numberOfLines={1} style={styles.value}>
        {current}/{target} g
      </Text>

      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${ratio * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#F9F9F9',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  label: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#111111',
  },
  value: {
    fontSize: 11,
    fontFamily: fonts.regular,
    color: '#8E8E93',
    marginTop: 2,
  },
  barTrack: {
    height: 8,
    width: '100%',
    backgroundColor: '#FCE4D6',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 12,
  },
  barFill: {
    height: '100%',
    backgroundColor: '#F47B3A',
    borderRadius: 999,
  },
});

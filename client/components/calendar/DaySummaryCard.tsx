// components/calendar/DaySummaryCard.tsx
// Ringkasan kalori tanggal terpilih + tombol "View menu details"
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';
import GradientCard from '@/shared/GradientCard';
import { formatNumber } from '@/utils/format';
import CalorieRing from './CalorieRing';

interface DaySummaryCardProps {
  consumed: number; // Kcal
  goal: number;     // Kcal
  onViewDetails?: () => void;
}

export default function DaySummaryCard({ consumed, goal, onViewDetails }: DaySummaryCardProps) {
  const remaining = goal - consumed;
  const statusText =
    remaining >= 0 ? `${formatNumber(remaining)} kcal left` : `${formatNumber(-remaining)} kcal over`;

  return (
    <GradientCard style={styles.card}>
      <CalorieRing consumed={consumed} goal={goal} />

      <View style={styles.rightColumn}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={styles.remaining}>
          {statusText}
        </Text>

        <TouchableOpacity style={styles.button} onPress={onViewDetails} activeOpacity={0.8}>
          <Text numberOfLines={1} style={styles.buttonText}>
            View menu details
          </Text>
        </TouchableOpacity>
      </View>
    </GradientCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  rightColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 10,
  },
  remaining: {
    fontSize: 20,
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  button: {
    alignSelf: 'stretch',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 12,
    boxShadow: '0px 6px 14px rgba(255, 100, 24, 0.25)',
  },
  buttonText: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
  },
});

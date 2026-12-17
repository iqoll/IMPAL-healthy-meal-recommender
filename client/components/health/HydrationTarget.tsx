// components/health/HydrationTarget.tsx
// "Hydration Target" + jumlah minum / target + tombol edit
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';
import { formatNumber } from '@/utils/format';

interface HydrationTargetProps {
  consumed: number; // ml
  target: number;   // ml
  onEditPress?: () => void;
}

export default function HydrationTarget({ consumed, target, onEditPress }: HydrationTargetProps) {
  return (
    <View style={styles.container}>
      <View style={styles.textColumn}>
        <Text style={styles.label}>Hydration Target</Text>
        <View style={styles.valueRow}>
          <Text style={styles.consumed}>{formatNumber(consumed)}</Text>
          <Text style={styles.target}> / {formatNumber(target)} ml</Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={onEditPress}
        hitSlop={12}
        activeOpacity={0.6}
        accessibilityLabel="Edit hydration target"
      >
        <Ionicons name="pencil-outline" size={18} color="#111111" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  textColumn: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#3A3A3C',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  consumed: {
    fontSize: 34,
    lineHeight: 40,
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  target: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#3A3A3C',
  },
});

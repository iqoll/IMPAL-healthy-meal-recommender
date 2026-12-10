// components/WeightTrackerCard.tsx
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { fonts, shadows } from '@/styles/global';

interface WeightTrackerCardProps {
  weight?: string;
  onPress?: () => void;
}

export default function WeightTrackerCard({
  weight = '0.0',
  onPress,
}: WeightTrackerCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* Lingkaran Hitam dengan Ikon Barbel */}
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons name="dumbbell" size={22} color="#FFFFFF" />
      </View>

      {/* Nilai Berat Badan & Tap to Update di Sebelah Kanan */}
      <View style={styles.textColumn}>
        <View style={styles.weightRow}>
          <Text numberOfLines={1} style={styles.weightValue}>
            {weight}
          </Text>
          <Text numberOfLines={1} style={styles.unitText}>
            {' '}kg
          </Text>
        </View>

        <Text numberOfLines={1} style={styles.updateText}>
          Tap to update
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBFBFB',
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0A0D0C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 2,
  },
  weightValue: {
    fontSize: 15,
    fontFamily: fonts.bold,
    color: '#1b1c18',
  },
  unitText: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: '#1b1c18',
  },
  updateText: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: '#78716c',
  },
});
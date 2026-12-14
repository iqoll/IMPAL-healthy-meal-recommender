// components/WeightTrackerCard.tsx
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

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
      {/* Lingkaran hitam dengan ikon barbel horizontal */}
      <View style={styles.iconCircle}>
        <Ionicons name="barbell-outline" size={24} color="#FFFFFF" />
      </View>

      {/* Berat badan & Tap to update */}
      <View style={styles.textColumn}>
        <Text numberOfLines={1} style={styles.weightValue}>
          {weight} kg
        </Text>
        <Text numberOfLines={1} style={styles.subtitleText}>
          Tap to update
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBFBFB',
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 16,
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
  weightValue: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },
  subtitleText: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: '#8E8E93',
  },
});

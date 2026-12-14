// components/IngredientsCard.tsx
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

interface IngredientsCardProps {
  onPress?: () => void;
  onQuickLogPress?: () => void;
}

export default function IngredientsCard({
  onPress,
  onQuickLogPress,
}: IngredientsCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* Lingkaran hitam dengan ikon plus di dalam lingkaran putih */}
      <View style={styles.iconCircle}>
        <Ionicons name="add-circle-outline" size={24} color="#FFFFFF" />
      </View>

      {/* Judul & Quick log */}
      <View style={styles.textColumn}>
        <Text numberOfLines={1} style={styles.cardTitle}>
          Log Ingredients
        </Text>

        <TouchableOpacity
          onPress={onQuickLogPress ?? onPress}
          activeOpacity={0.7}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          style={styles.quickLogButton}
        >
          <Text numberOfLines={1} style={styles.subtitleText}>
            Quick log
          </Text>
        </TouchableOpacity>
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
  quickLogButton: {
    alignSelf: 'flex-start',
  },
  cardTitle: {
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

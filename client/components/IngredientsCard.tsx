// components/IngredientsCard.tsx
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { fonts, shadows } from '@/styles/global';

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
      {/* Lingkaran Hitam dengan Ikon Plus di Dalam Lingkaran Putih */}
      <View style={styles.iconCircle}>
        <View style={styles.innerPlusCircle}>
          <Ionicons name="add" size={16} color="#FFFFFF" />
        </View>
      </View>

      {/* Teks Judul & Quick Log di Sebelah Kanan */}
      <View style={styles.textColumn}>
        <Text numberOfLines={1} style={styles.cardTitle}>
          Log Food
        </Text>

        <TouchableOpacity
          onPress={onQuickLogPress ?? onPress}
          activeOpacity={0.7}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Text numberOfLines={1} style={styles.quickLogText}>
            Quick log
          </Text>
        </TouchableOpacity>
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
  innerPlusCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: fonts.bold,
    color: '#1b1c18',
    marginBottom: 2,
  },
  quickLogText: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: '#78716c',
  },
});
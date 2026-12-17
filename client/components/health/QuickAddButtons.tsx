// components/health/QuickAddButtons.tsx
// Tombol cepat tambah minum: +100 ml, +250 ml, +500 ml
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface QuickAddButtonsProps {
  amounts?: number[]; // ml
  onAdd: (ml: number) => void;
}

export default function QuickAddButtons({ amounts = [100, 250, 500], onAdd }: QuickAddButtonsProps) {
  return (
    <View style={styles.row}>
      {amounts.map((ml) => (
        <TouchableOpacity
          key={ml}
          style={styles.button}
          onPress={() => onAdd(ml)}
          activeOpacity={0.8}
          accessibilityLabel={`Add ${ml} ml`}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text numberOfLines={1} style={styles.text}>
            {ml} ml
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 8,
  },
  text: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
  },
});

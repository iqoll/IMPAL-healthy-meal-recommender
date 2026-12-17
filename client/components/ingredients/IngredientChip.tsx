// components/ingredients/IngredientChip.tsx
// Chip kecil untuk kategori & urutan di fitur Ingredients.
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors } from '@/styles/global';

interface IngredientChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export default function IngredientChip({ label, selected, onPress }: IngredientChipProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    fontSize: 12,
    color: '#1A1A1A',
  },
  labelSelected: {
    color: '#FFFFFF',
  },
});

// components/ingredients/IngredientRow.tsx
// Satu baris bahan. Geser ke kiri untuk memunculkan tombol Edit & Delete.
import { StyleSheet, View } from 'react-native';
import { Text } from '@/shared/AppText';
import SwipeableRow from '@/shared/SwipeableRow';
import Ingredient from '@/models/Ingredient';
import { fonts } from '@/styles/global';

interface IngredientRowProps {
  ingredient: Ingredient;
  isOpen: boolean;                          // Tombol Edit & Delete sedang terlihat
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function IngredientRow({ ingredient, ...swipeProps }: IngredientRowProps) {
  return (
    <SwipeableRow style={styles.row} contentStyle={styles.content} {...swipeProps}>
      <View style={styles.textColumn}>
        <Text style={styles.name} numberOfLines={1}>{ingredient.name}</Text>
        <Text style={styles.info} numberOfLines={1}>
          {ingredient.categoryLabel}  •  {ingredient.addedLabel}
        </Text>
      </View>
      <Text style={styles.quantity}>{ingredient.quantityLabel}</Text>
    </SwipeableRow>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
  },
  content: {
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  textColumn: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#1A1A1A',
  },
  info: {
    fontSize: 11,
    color: '#8E8E93',
  },
  quantity: {
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: '#1A1A1A',
  },
});

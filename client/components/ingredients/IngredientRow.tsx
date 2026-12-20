// components/ingredients/IngredientRow.tsx
// Satu baris bahan. Geser ke kiri untuk memunculkan tombol Edit & Delete.
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import Ingredient from '@/models/Ingredient';
import { fonts } from '@/styles/global';

interface IngredientRowProps {
  ingredient: Ingredient;
  isOpen: boolean;                          // Tombol Edit & Delete sedang terlihat
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

const ACTION_WIDTH = 58;
const ACTIONS_WIDTH = ACTION_WIDTH * 2;

export default function IngredientRow({
  ingredient,
  isOpen,
  onOpenChange,
  onEdit,
  onDelete,
}: IngredientRowProps) {
  // 0 = tombol terlihat penuh, ACTIONS_WIDTH = tersembunyi di kanan
  const translateX = useRef(new Animated.Value(ACTIONS_WIDTH)).current;

  const settle = useCallback(
    (open: boolean) => {
      Animated.timing(translateX, {
        toValue: open ? 0 : ACTIONS_WIDTH,
        duration: 160,
        useNativeDriver: true,
      }).start();
    },
    [translateX],
  );

  useEffect(() => settle(isOpen), [isOpen, settle]);

  // Nilai terbaru disimpan di ref, karena PanResponder hanya dibuat sekali
  const latest = useRef({ isOpen, onOpenChange });
  latest.current = { isOpen, onOpenChange };
  const swiped = useRef(false); // Di web, akhir geseran juga terbaca sebagai klik pada baris

  const panResponder = useMemo(() => {
    const startX = () => (latest.current.isOpen ? 0 : ACTIONS_WIDTH);

    return PanResponder.create({
      // Hanya gerakan mendatar, supaya daftar tetap bisa di-scroll
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { swiped.current = true; },
      onPanResponderMove: (_, g) => {
        translateX.setValue(Math.min(ACTIONS_WIDTH, Math.max(0, startX() + g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        const open = startX() + g.dx < ACTIONS_WIDTH / 2;
        settle(open);
        if (open !== latest.current.isOpen) latest.current.onOpenChange(open);
      },
      onPanResponderTerminate: () => settle(latest.current.isOpen),
    });
  }, [settle, translateX]);

  const handlePress = () => {
    if (swiped.current) return;
    if (isOpen) onOpenChange(false);
    else onEdit();
  };

  return (
    <View style={styles.row} {...panResponder.panHandlers}>
      <Pressable
        style={styles.content}
        onPressIn={() => { swiped.current = false; }}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityHint="Opens the edit form"
      >
        <View style={styles.textColumn}>
          <Text style={styles.name} numberOfLines={1}>{ingredient.name}</Text>
          <Text style={styles.info} numberOfLines={1}>
            {ingredient.categoryLabel}  •  {ingredient.addedLabel}
          </Text>
        </View>
        <Text style={styles.quantity}>{ingredient.quantityLabel}</Text>
      </Pressable>

      <Animated.View
        style={[styles.actions, { transform: [{ translateX }] }]}
        accessibilityElementsHidden={!isOpen}
        importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
      >
        <TouchableOpacity style={[styles.action, styles.edit]} onPress={onEdit} activeOpacity={0.8}>
          <Ionicons name="pencil-outline" size={16} color="#FFFFFF" />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.action, styles.delete]} onPress={onDelete} activeOpacity={0.8}>
          <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
          <Text style={styles.actionText}>Delete</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 12,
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
  actions: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: ACTIONS_WIDTH,
    flexDirection: 'row',
  },
  action: {
    width: ACTION_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  edit: {
    backgroundColor: '#4A4A4A',
  },
  delete: {
    backgroundColor: '#D00000',
  },
  actionText: {
    fontSize: 11,
    color: '#FFFFFF',
  },
});

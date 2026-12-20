// shared/SwipeableRow.tsx
// Baris yang bisa digeser ke kiri untuk memunculkan tombol Edit & Delete.
// Dipakai di daftar Ingredients dan Meals. Hanya satu baris yang sebaiknya terbuka,
// jadi status buka/tutup (isOpen) dipegang oleh parent.
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';

interface SwipeableRowProps {
  children: ReactNode;
  isOpen: boolean;                          // Tombol Edit & Delete sedang terlihat
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;                       // Juga dipanggil saat baris di-tap
  onDelete: () => void;
  style?: StyleProp<ViewStyle>;             // Latar & sudut baris
  contentStyle?: StyleProp<ViewStyle>;      // Susunan isi baris
}

const ACTION_WIDTH = 58;
const ACTIONS_WIDTH = ACTION_WIDTH * 2;

export default function SwipeableRow({
  children,
  isOpen,
  onOpenChange,
  onEdit,
  onDelete,
  style,
  contentStyle,
}: SwipeableRowProps) {
  // 0 = tombol terlihat penuh, ACTIONS_WIDTH = tersembunyi di kanan
  const [translateX] = useState(() => new Animated.Value(ACTIONS_WIDTH));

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
  useEffect(() => {
    latest.current = { isOpen, onOpenChange };
  }, [isOpen, onOpenChange]);
  const swiped = useRef(false); // Di web, akhir geseran juga terbaca sebagai klik pada baris

  const panResponder = useMemo(() => {
    const startX = () => (latest.current.isOpen ? 0 : ACTIONS_WIDTH);

    // Handler di bawah hanya dipanggil saat ada gestur (bukan saat render), jadi aman membaca ref
    // eslint-disable-next-line react-hooks/refs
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
    <View style={[styles.row, style]} {...panResponder.panHandlers}>
      <Pressable
        style={[styles.content, contentStyle]}
        onPressIn={() => { swiped.current = false; }}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityHint="Opens the edit form"
      >
        {children}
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
    overflow: 'hidden', // Tombol yang tersembunyi tidak keluar dari baris
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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

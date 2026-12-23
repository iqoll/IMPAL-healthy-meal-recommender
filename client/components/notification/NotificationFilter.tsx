// components/notification/NotificationFilter.tsx
// Deretan chip filter kategori di halaman Notification (All, Meals, Health).
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

export type NotificationCategory = 'all' | 'meals' | 'health';

export const NOTIFICATION_FILTERS: { key: NotificationCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'meals', label: 'Meals' },
  { key: 'health', label: 'Health' },
];

interface NotificationFilterProps {
  selected: NotificationCategory;
  onSelect: (category: NotificationCategory) => void;
}

export default function NotificationFilter({ selected, onSelect }: NotificationFilterProps) {
  return (
    <View style={styles.row}>
      {NOTIFICATION_FILTERS.map(({ key, label }) => {
        const active = key === selected;
        return (
          <Pressable
            key={key}
            onPress={() => onSelect(key)}
            hitSlop={4}
            style={[styles.chip, active && styles.chipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 15,
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E9E8F3',
    backgroundColor: '#FFFFFF',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: '#1A1A1A',
  },
  labelActive: {
    color: '#FFFFFF',
  },
});

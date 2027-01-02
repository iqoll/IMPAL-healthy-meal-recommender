// components/notification/NotificationFilter.tsx
// Deretan chip filter kategori di halaman Notification (All, Meals, Water, Reminders).
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { NotificationCategory } from '@/models/NotificationItem';
import { colors, fonts } from '@/styles/global';

export type { NotificationCategory };

export const NOTIFICATION_FILTERS: { key: NotificationCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'meals', label: 'Meals' },
  { key: 'water', label: 'Water' },
  { key: 'reminders', label: 'Reminders' },
];

interface NotificationFilterProps {
  selected: NotificationCategory;
  onSelect: (category: NotificationCategory) => void;
}

export default function NotificationFilter({ selected, onSelect }: NotificationFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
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
    fontSize: 13.5,
    color: '#1A1A1A',
  },
  labelActive: {
    fontFamily: fonts.medium,
    color: '#FFFFFF',
  },
});

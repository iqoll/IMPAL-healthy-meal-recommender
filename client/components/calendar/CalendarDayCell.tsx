// components/calendar/CalendarDayCell.tsx
// Satu tanggal di kalender: angka + titik status. Tanggal terpilih diberi lingkaran oranye.
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';
import { DayStatus } from '@/types/calendar';
import StatusDot from './StatusDot';

interface CalendarDayCellProps {
  day: number;
  status: DayStatus;
  isSelected: boolean;
  isToday: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}

export default function CalendarDayCell({
  day,
  status,
  isSelected,
  isToday,
  onPress,
  accessibilityLabel,
}: CalendarDayCellProps) {
  return (
    <Pressable
      style={styles.cell}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isSelected }}
    >
      <View style={[styles.circle, isSelected && styles.circleSelected]}>
        <Text
          style={[
            styles.dayText,
            isToday && !isSelected && styles.todayText,
            isSelected && styles.selectedText,
          ]}
        >
          {day}
        </Text>
      </View>
      <StatusDot status={status} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  circle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleSelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#111111',
  },
  todayText: {
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  selectedText: {
    fontFamily: fonts.semiBold,
    color: '#FFFFFF',
  },
});

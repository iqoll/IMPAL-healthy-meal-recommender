// components/calendar/CalendarLegend.tsx
// Keterangan arti titik status di bawah kalender
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import { DayStatus } from '@/types/calendar';
import StatusDot from './StatusDot';

const ITEMS: { status: DayStatus; label: string }[] = [
  { status: 'goal_met', label: 'Goal met' },
  { status: 'partial', label: 'Partial' },
  { status: 'not_logged', label: 'Not logged' },
];

export default function CalendarLegend() {
  return (
    <View style={styles.container}>
      {ITEMS.map((item) => (
        <View key={item.status} style={styles.item}>
          <StatusDot status={item.status} size={8} />
          <Text style={styles.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 20,
    marginTop: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#111111',
  },
});

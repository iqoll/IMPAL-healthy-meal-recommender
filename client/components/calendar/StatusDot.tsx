// components/calendar/StatusDot.tsx
// Titik penanda status hari: hijau (goal met), peach (partial), lingkaran kosong (not logged)
import { View, StyleSheet } from 'react-native';
import { DayStatus } from '@/types/calendar';

interface StatusDotProps {
  status: DayStatus;
  size?: number;
}

export const STATUS_COLORS: Record<DayStatus, string> = {
  goal_met: '#8DC63F',
  partial: '#F7B28E',
  not_logged: '#C7C7CC',
};

export default function StatusDot({ status, size = 6 }: StatusDotProps) {
  const color = STATUS_COLORS[status];
  const isHollow = status === 'not_logged';

  return (
    <View
      style={[
        styles.dot,
        { width: size, height: size, borderRadius: size / 2 },
        isHollow ? { borderWidth: 1, borderColor: color } : { backgroundColor: color },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  dot: {
    backgroundColor: 'transparent',
  },
});

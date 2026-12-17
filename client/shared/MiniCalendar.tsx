// shared/MiniCalendar.tsx
// Kalender satu bulan untuk memilih tanggal, tanpa library tambahan.
import { useState } from 'react';
import { Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface MiniCalendarProps {
  value: Date | null;
  onSelect: (date: Date) => void;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export default function MiniCalendar({ value, onSelect }: MiniCalendarProps) {
  const [month, setMonth] = useState(() => {
    const base = value ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const moveMonth = (step: number) =>
    setMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + step, 1));

  const leadingBlanks = (month.getDay() + 6) % 7; // Senin sebagai hari pertama
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const today = new Date().toDateString();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => moveMonth(-1)} hitSlop={12} accessibilityLabel="Previous month">
          <Ionicons name="chevron-back" size={18} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.month}>
          {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </Text>
        <TouchableOpacity onPress={() => moveMonth(1)} hitSlop={12} accessibilityLabel="Next month">
          <Ionicons name="chevron-forward" size={18} color="#1A1A1A" />
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={styles.cell}>
            <Text style={styles.weekday}>{day}</Text>
          </View>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <View key={`blank-${i}`} style={styles.cell} />
        ))}
        {Array.from({ length: dayCount }, (_, i) => {
          const date = new Date(month.getFullYear(), month.getMonth(), i + 1);
          const selected = value?.toDateString() === date.toDateString();
          return (
            <Pressable
              key={i}
              style={styles.cell}
              onPress={() => onSelect(date)}
              accessibilityRole="button"
              accessibilityLabel={date.toDateString()}
              accessibilityState={{ selected }}
            >
              <View style={[styles.day, selected && styles.daySelected]}>
                <Text
                  style={[
                    styles.dayText,
                    date.toDateString() === today && styles.today,
                    selected && styles.dayTextSelected,
                  ]}
                >
                  {i + 1}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  month: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#1A1A1A',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekday: {
    fontSize: 11,
    color: '#8E8E93',
  },
  day: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: 13,
    color: '#1A1A1A',
  },
  today: {
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  dayTextSelected: {
    color: '#FFFFFF',
  },
});

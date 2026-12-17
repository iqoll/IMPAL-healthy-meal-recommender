// components/calendar/MonthCalendar.tsx
// Kartu kalender satu bulan. Geser (swipe) kiri/kanan untuk pindah bulan, tap tanggal untuk memilih.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import GradientCard from '@/shared/GradientCard';
import { DayStatus } from '@/types/calendar';
import { daysInMonth, formatShortDate, isSameDay } from '@/utils/date';
import CalendarDayCell from './CalendarDayCell';

interface MonthCalendarProps {
  selectedDate: Date;
  getStatus: (date: Date) => DayStatus;
  onDayPress: (date: Date) => void;
  onMonthChange: (step: 1 | -1) => void; // -1 = bulan sebelumnya, 1 = bulan berikutnya
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SWIPE_THRESHOLD = 50;   // px minimal untuk dianggap swipe
const SLIDE_OUT_MS = 150;
const SLIDE_IN_MS = 180;

export default function MonthCalendar({
  selectedDate,
  getStatus,
  onDayPress,
  onMonthChange,
}: MonthCalendarProps) {
  const [translateX] = useState(() => new Animated.Value(0));
  const gridWidth = useRef(0);
  const isAnimating = useRef(false);

  // Selalu pakai callback terbaru di dalam PanResponder (yang hanya dibuat sekali)
  const onMonthChangeRef = useRef(onMonthChange);
  useEffect(() => {
    onMonthChangeRef.current = onMonthChange;
  }, [onMonthChange]);

  const panResponder = useMemo(() => {
    // Animasi: grid keluar ke satu sisi, bulan diganti, lalu masuk dari sisi lain
    const slideToMonth = (step: 1 | -1) => {
      if (isAnimating.current) return;
      isAnimating.current = true;
      const width = gridWidth.current || 300;

      Animated.timing(translateX, {
        toValue: -step * width,
        duration: SLIDE_OUT_MS,
        useNativeDriver: true,
      }).start(() => {
        onMonthChangeRef.current(step);
        translateX.setValue(step * width);
        Animated.timing(translateX, {
          toValue: 0,
          duration: SLIDE_IN_MS,
          useNativeDriver: true,
        }).start(() => {
          isAnimating.current = false;
        });
      });
    };

    const snapBack = () =>
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();

    // Handler di bawah hanya dipanggil saat ada gestur (bukan saat render), jadi aman membaca ref
    // eslint-disable-next-line react-hooks/refs
    return PanResponder.create({
      // Hanya ambil alih gerakan horizontal, supaya scroll vertikal halaman tetap jalan
      onMoveShouldSetPanResponder: (_, g) =>
        !isAnimating.current && Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => translateX.setValue(g.dx * 0.6),
      onPanResponderRelease: (_, g) => {
        if (g.dx <= -SWIPE_THRESHOLD) slideToMonth(1);
        else if (g.dx >= SWIPE_THRESHOLD) slideToMonth(-1);
        else snapBack();
      },
      onPanResponderTerminate: snapBack,
    });
  }, [translateX]);

  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7; // Senin sebagai hari pertama
  const dayCount = daysInMonth(year, month);
  const today = new Date();

  return (
    <GradientCard style={styles.card}>
      <View style={styles.row}>
        {WEEKDAYS.map((day) => (
          <Text key={day} style={styles.weekday}>
            {day}
          </Text>
        ))}
      </View>

      {/* overflow hidden: grid yang sedang digeser tidak keluar dari kartu */}
      <View
        style={styles.gridClip}
        onLayout={(e) => {
          gridWidth.current = e.nativeEvent.layout.width;
        }}
        {...panResponder.panHandlers}
      >
        <Animated.View style={[styles.row, { transform: [{ translateX }] }]}>
          {Array.from({ length: leadingBlanks }, (_, i) => (
            <View key={`blank-${i}`} style={styles.blankCell} />
          ))}

          {Array.from({ length: dayCount }, (_, i) => {
            const date = new Date(year, month, i + 1);
            return (
              <CalendarDayCell
                key={i}
                day={i + 1}
                status={getStatus(date)}
                isSelected={isSameDay(date, selectedDate)}
                isToday={isSameDay(date, today)}
                onPress={() => onDayPress(date)}
                accessibilityLabel={formatShortDate(date)}
              />
            );
          })}
        </Animated.View>
      </View>
    </GradientCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#8E8E93',
    marginBottom: 6,
  },
  gridClip: {
    overflow: 'hidden',
  },
  blankCell: {
    width: `${100 / 7}%`,
  },
});

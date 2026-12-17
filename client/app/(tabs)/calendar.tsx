import { useState } from 'react';
import { ScrollView } from 'react-native';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { getDaySummary } from '@/services/daySummary';
import { addDays, addMonths, startOfDay } from '@/utils/date';
import DateNavigator from '@/components/calendar/DateNavigator';
import MonthCalendar from '@/components/calendar/MonthCalendar';
import CalendarLegend from '@/components/calendar/CalendarLegend';
import DaySummaryCard from '@/components/calendar/DaySummaryCard';

export default function CalendarScreen() {
  const tabBarSpace = useTabBarSpace();
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));

  const summary = getDaySummary(selectedDate);

  // TODO: tampilkan popup detail menu yang dimakan pada `date` (belum diimplementasi)
  const openMenuDetails = (_date: Date) => {};

  const handleDayPress = (date: Date) => {
    setSelectedDate(date);
    openMenuDetails(date);
  };

  return (
    <ScrollView
      style={globalStyles.container}
      contentContainerStyle={{ paddingBottom: tabBarSpace }} // Konten paling bawah tidak tertutup tab bar
      showsVerticalScrollIndicator={false}
    >
      {/* Panah kiri/kanan: pindah satu hari */}
      <DateNavigator
        date={selectedDate}
        onPrev={() => setSelectedDate((d) => addDays(d, -1))}
        onNext={() => setSelectedDate((d) => addDays(d, 1))}
      />

      {/* Swipe kiri/kanan: pindah bulan (tanggal yang sama di bulan lain) */}
      <MonthCalendar
        selectedDate={selectedDate}
        getStatus={(date) => getDaySummary(date).status}
        onDayPress={handleDayPress}
        onMonthChange={(step) => setSelectedDate((d) => addMonths(d, step))}
      />

      <CalendarLegend />

      <DaySummaryCard
        consumed={summary.consumed}
        goal={summary.goal}
        onViewDetails={() => openMenuDetails(selectedDate)}
      />
    </ScrollView>
  );
}

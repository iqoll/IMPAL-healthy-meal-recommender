import { useState } from 'react';
import { ScrollView } from 'react-native';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { getDayMenu, getDaySummary } from '@/services/daySummary';
import { addDays, addMonths, startOfDay } from '@/utils/date';
import DateNavigator from '@/components/calendar/DateNavigator';
import MonthCalendar from '@/components/calendar/MonthCalendar';
import CalendarLegend from '@/components/calendar/CalendarLegend';
import DaySummaryCard from '@/components/calendar/DaySummaryCard';
import MenuDetailsSheet from '@/components/calendar/MenuDetailsSheet';

export default function CalendarScreen() {
  const tabBarSpace = useTabBarSpace();
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));

  // Tanggal tetap disimpan saat popup ditutup, agar isinya tidak hilang selama animasi tutup
  const [menuSheet, setMenuSheet] = useState<{ visible: boolean; date: Date | null }>({
    visible: false,
    date: null,
  });

  const summary = getDaySummary(selectedDate);

  const openMenuDetails = (date: Date) => setMenuSheet({ visible: true, date });
  const closeMenuDetails = () => setMenuSheet((prev) => ({ ...prev, visible: false }));

  const handleDayPress = (date: Date) => {
    setSelectedDate(date);
    openMenuDetails(date);
  };

  return (
    <>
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

      {/* Pop up (Modal, jadi posisinya bebas) */}
      <MenuDetailsSheet
        visible={menuSheet.visible}
        menu={menuSheet.date ? getDayMenu(menuSheet.date) : null}
        onClose={closeMenuDetails}
      />
    </>
  );
}

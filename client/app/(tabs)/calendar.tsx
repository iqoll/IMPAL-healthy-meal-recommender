import { useCallback, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { globalStyles } from '@/styles/global';
import { useTabBarSpace } from '@/hooks/useTabBarSpace';
import { DayStatus } from '@/types/calendar';
import { DailyGoal, MealEntry } from '@/types/meal';
import { fetchDayMeals, fetchMonthSummary, MonthDay } from '@/services/meals';
import { toDayMenu } from '@/services/daySummary';
import { addDays, addMonths, fromDateKey, startOfDay, toDateKey, toMonthKey } from '@/utils/date';
import DateNavigator from '@/components/calendar/DateNavigator';
import MonthCalendar from '@/components/calendar/MonthCalendar';
import CalendarLegend from '@/components/calendar/CalendarLegend';
import DaySummaryCard from '@/components/calendar/DaySummaryCard';
import MenuDetailsSheet from '@/components/calendar/MenuDetailsSheet';

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

export default function CalendarScreen() {
  const tabBarSpace = useTabBarSpace();
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const monthKey = toMonthKey(selectedDate);

  // ---------- Ringkasan satu bulan (server: /api/meals/month) ----------
  const [month, setMonth] = useState<{ monthKey: string; goal: DailyGoal; days: Map<string, MonthDay> } | null>(
    null,
  );
  const monthRequest = useRef(0); // abaikan jawaban lama jika bulan sudah diganti lagi

  // Dimuat ulang saat bulan berganti & setiap kembali ke tab ini (mis. setelah mencatat makanan di Meals)
  useFocusEffect(
    useCallback(() => {
      const id = ++monthRequest.current;
      fetchMonthSummary(fromDateKey(`${monthKey}-01`))
        .then((result) => {
          if (id === monthRequest.current) setMonth({ monthKey, ...result });
        })
        .catch(() => {
          // Kalender tetap bisa dipakai; titik status tampil "not logged" sampai berhasil dimuat
        });
    }, [monthKey]),
  );

  const dayOf = (date: Date): MonthDay | undefined =>
    month?.monthKey === toMonthKey(date) ? month.days.get(toDateKey(date)) : undefined;
  const getStatus = (date: Date): DayStatus => dayOf(date)?.status ?? 'not_logged';

  // ---------- Pop up Menu Details (server: /api/meals/day) ----------
  // Tanggal tetap disimpan saat popup ditutup, agar isinya tidak hilang selama animasi tutup
  const [menuSheet, setMenuSheet] = useState<{ visible: boolean; date: Date | null }>({
    visible: false,
    date: null,
  });
  const [menuData, setMenuData] = useState<{ dateKey: string; entries: MealEntry[] } | null>(null);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);
  const menuRequest = useRef(0);

  const loadMenu = async (date: Date) => {
    const id = ++menuRequest.current;
    setMenuLoading(true);
    setMenuError(null);
    try {
      const { entries } = await fetchDayMeals(date);
      if (id === menuRequest.current) setMenuData({ dateKey: toDateKey(date), entries });
    } catch (e) {
      if (id === menuRequest.current) setMenuError(errorText(e));
    } finally {
      if (id === menuRequest.current) setMenuLoading(false);
    }
  };

  const openMenuDetails = (date: Date) => {
    setMenuSheet({ visible: true, date });
    loadMenu(date);
  };
  const closeMenuDetails = () => setMenuSheet((prev) => ({ ...prev, visible: false }));

  const handleDayPress = (date: Date) => {
    setSelectedDate(date);
    openMenuDetails(date);
  };

  const sheetDate = menuSheet.date;
  const sheetMenu =
    sheetDate && menuData?.dateKey === toDateKey(sheetDate) ? toDayMenu(sheetDate, menuData.entries) : null;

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
          getStatus={getStatus}
          onDayPress={handleDayPress}
          onMonthChange={(step) => setSelectedDate((d) => addMonths(d, step))}
        />

        <CalendarLegend />

        <DaySummaryCard
          consumed={dayOf(selectedDate)?.calories ?? 0}
          goal={month?.goal.calories ?? 0}
          onViewDetails={() => openMenuDetails(selectedDate)}
        />
      </ScrollView>

      {/* Pop up (Modal, jadi posisinya bebas) */}
      <MenuDetailsSheet
        visible={menuSheet.visible}
        date={sheetDate}
        menu={sheetMenu}
        loading={menuLoading}
        error={menuError}
        onRetry={() => sheetDate && loadMenu(sheetDate)}
        onClose={closeMenuDetails}
      />
    </>
  );
}

// components/calendar/MenuDetailsSheet.tsx
// Pop up "Menu Details": semua menu yang dimakan pada satu tanggal
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/shared/AppText';
import BottomSheet from '@/shared/BottomSheet';
import { colors, fonts } from '@/styles/global';
import { DayMenu } from '@/types/calendar';
import { MealType } from '@/types/meal';
import { sumNutrition } from '@/services/daySummary';
import { formatLongDate } from '@/utils/date';
import NutritionTotalsBar from './NutritionTotalsBar';
import MealSection from './MealSection';

interface MenuDetailsSheetProps {
  visible: boolean;
  date: Date | null;
  menu: DayMenu | null;      // null selama masih dimuat dari server
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClose: () => void;
}

const MEAL_ORDER: { type: MealType; title: string }[] = [
  { type: 'breakfast', title: 'Breakfast' },
  { type: 'lunch', title: 'Lunch' },
  { type: 'dinner', title: 'Dinner' },
  { type: 'snack', title: 'Snack' },
];

export default function MenuDetailsSheet({
  visible,
  date,
  menu,
  loading = false,
  error = null,
  onRetry,
  onClose,
}: MenuDetailsSheetProps) {
  const totals = sumNutrition(menu ? Object.values(menu.meals).flat() : []);

  return (
    // swipeArea "handle": isi bisa di-scroll, jadi swipe-tutup hanya lewat handle
    <BottomSheet visible={visible} onClose={onClose} heightRatio={0.86} swipeArea="handle">
      {date && (
        <View style={styles.content}>
          <Text style={styles.title}>Menu Details</Text>
          <Text style={styles.date}>{formatLongDate(date)}</Text>

          <View style={styles.totals}>
            <NutritionTotalsBar totals={totals} />
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {menu ? (
              MEAL_ORDER.map((meal) => (
                <MealSection key={meal.type} title={meal.title} items={menu.meals[meal.type]} />
              ))
            ) : loading ? (
              <ActivityIndicator style={styles.state} color={colors.primary} />
            ) : error ? (
              <TouchableOpacity style={styles.state} onPress={onRetry} activeOpacity={0.7}>
                <Text style={styles.stateText}>{error}</Text>
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>

          <TouchableOpacity style={styles.doneButton} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontFamily: fonts.medium,
    color: '#111111',
  },
  date: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#9A9A9E',
    marginTop: 4,
  },
  totals: {
    marginTop: 18,
    marginBottom: 4,
  },
  list: {
    flex: 1,
  },
  state: {
    marginTop: 32,
    alignItems: 'center',
  },
  stateText: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#9A9A9E',
    textAlign: 'center',
  },
  retryText: {
    marginTop: 6,
    fontSize: 15,
    fontFamily: fonts.medium,
    color: colors.primary,
  },
  doneButton: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  doneText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
  },
});

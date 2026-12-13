// components/meals/DateSelector.tsx
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Format manual agar hasilnya sama di semua device (tidak bergantung Intl/locale HP)
const formatDate = (date: Date) =>
  `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;

interface DateSelectorProps {
  date: Date;
  onPrev: () => void;
  onNext: () => void;
}

export default function DateSelector({ date, onPrev, onNext }: DateSelectorProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPrev}
        hitSlop={12}
        activeOpacity={0.6}
        accessibilityLabel="Previous day"
      >
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </TouchableOpacity>

      <Text style={styles.dateText}>{formatDate(date)}</Text>

      <TouchableOpacity
        onPress={onNext}
        hitSlop={12}
        activeOpacity={0.6}
        accessibilityLabel="Next day"
      >
        <Ionicons name="chevron-forward" size={24} color={colors.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: 4,
  },
  dateText: {
    fontSize: 18,
    fontFamily: fonts.medium,
    color: colors.text,
  },
});

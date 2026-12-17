// components/calendar/DateNavigator.tsx
// Tombol bulat ‹ tanggal › untuk pindah satu hari
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import { formatShortDate } from '@/utils/date';

interface DateNavigatorProps {
  date: Date;
  onPrev: () => void;
  onNext: () => void;
}

export default function DateNavigator({ date, onPrev, onNext }: DateNavigatorProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.arrowButton}
        onPress={onPrev}
        activeOpacity={0.7}
        accessibilityLabel="Previous day"
      >
        <Ionicons name="chevron-back" size={20} color="#111111" />
      </TouchableOpacity>

      <Text style={styles.dateText}>{formatShortDate(date)}</Text>

      <TouchableOpacity
        style={styles.arrowButton}
        onPress={onNext}
        activeOpacity={0.7}
        accessibilityLabel="Next day"
      >
        <Ionicons name="chevron-forward" size={20} color="#111111" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  arrowButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 18,
    fontFamily: fonts.medium,
    color: '#111111',
  },
});

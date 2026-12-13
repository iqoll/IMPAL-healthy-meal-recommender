// components/meals/MealsSectionHeader.tsx
// Judul "My meals of the day" + tombol Log Meals
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

interface MealsSectionHeaderProps {
  title?: string;
  onLogMealsPress?: () => void;
}

export default function MealsSectionHeader({
  title = 'My meals of the day',
  onLogMealsPress,
}: MealsSectionHeaderProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <TouchableOpacity
        style={styles.logButton}
        onPress={onLogMealsPress}
        activeOpacity={0.7}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
        </View>
        <Text style={styles.logText}>Log Meals</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  title: {
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: '#111111',
  },
  logButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9F9F9',
    borderRadius: 999,
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 14,
  },
  iconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logText: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#111111',
  },
});

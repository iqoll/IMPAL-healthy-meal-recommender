// components/meals/CalorieGoalPill.tsx
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';

interface CalorieGoalPillProps {
  goal: number;
  onPress?: () => void;
}

export default function CalorieGoalPill({ goal, onPress }: CalorieGoalPillProps) {
  return (
    <TouchableOpacity
      style={styles.pill}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
      accessibilityLabel="Edit calorie goal"
    >
      <Text style={styles.text}>/{goal} Kcal</Text>
      <Ionicons name="pencil-outline" size={18} color="#111111" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F7F7F7',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  text: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#8E8E93',
  },
});

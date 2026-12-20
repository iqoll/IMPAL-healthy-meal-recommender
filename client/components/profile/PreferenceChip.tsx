import { Pressable, Text, StyleSheet } from 'react-native';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export default function PreferenceChip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    backgroundColor: '#FF6418',
    borderColor: '#FF6418',
  },
  label: {
    fontFamily: 'Jakarta-Regular',
    fontSize: 12,
    color: '#1A1A1A',
  },
  labelSelected: {
    color: '#FFFFFF',
  },
});
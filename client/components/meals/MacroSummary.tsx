// components/meals/MacroSummary.tsx
// Baris 3 kartu makronutrien (Protein, Carbs, Fats)
import { View, StyleSheet } from 'react-native';
import { MacroNutrient } from '@/types/meal';
import MacroCard from './MacroCard';

interface MacroSummaryProps {
  macros: MacroNutrient[];
}

export default function MacroSummary({ macros }: MacroSummaryProps) {
  return (
    <View style={styles.row}>
      {macros.map((macro) => (
        <MacroCard key={macro.label} {...macro} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
});

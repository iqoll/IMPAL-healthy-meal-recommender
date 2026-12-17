// components/health/HydrationCard.tsx
// Kartu "Current Hydration": target, tetesan air, input log, dan tombol cepat
import { View, StyleSheet } from 'react-native';
import { Text } from '@/shared/AppText';
import { fonts } from '@/styles/global';
import GradientCard from '@/shared/GradientCard';
import HydrationTarget from './HydrationTarget';
import WaterDrop from './WaterDrop';
import LogHydrationInput from './LogHydrationInput';
import QuickAddButtons from './QuickAddButtons';

interface HydrationCardProps {
  consumed: number; // ml
  target: number;   // ml
  onAddWater: (ml: number) => void;
  onEditTarget?: () => void;
  onInputFocus?: () => void;
}

export default function HydrationCard({
  consumed,
  target,
  onAddWater,
  onEditTarget,
  onInputFocus,
}: HydrationCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Current Hydration</Text>

      <GradientCard>
        <HydrationTarget consumed={consumed} target={target} onEditPress={onEditTarget} />

        <WaterDrop remaining={target - consumed} />

        <Text style={styles.logTitle}>Log Hydration</Text>
        <LogHydrationInput onLog={onAddWater} onFocus={onInputFocus} />
        <QuickAddButtons onAdd={onAddWater} />
      </GradientCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: '#111111',
    marginBottom: 14,
  },
  logTitle: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#3A3A3C',
    marginBottom: 10,
  },
});

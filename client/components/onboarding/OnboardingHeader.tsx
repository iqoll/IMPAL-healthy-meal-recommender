// components/onboarding/OnboardingHeader.tsx
// Bagian atas layar onboarding: Back, Skip, dan garis kemajuan.
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors } from '@/styles/global';

interface OnboardingHeaderProps {
  step: number; // Mulai dari 1
  totalSteps: number;
  onBack?: () => void; // Kosong = tombol Back tidak ditampilkan
  onSkip?: () => void; // Kosong = tombol Skip tidak ditampilkan
  disabled?: boolean;
}

export default function OnboardingHeader({ step, totalSteps, onBack, onSkip, disabled }: OnboardingHeaderProps) {
  return (
    <View>
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} disabled={disabled} hitSlop={12} accessibilityRole="button">
            <Text style={styles.link}>Back</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}
        {onSkip ? (
          <TouchableOpacity onPress={onSkip} disabled={disabled} hitSlop={12} accessibilityRole="button">
            <Text style={styles.link}>Skip</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.bars} accessibilityLabel={`Step ${step} of ${totalSteps}`}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <View key={i} style={[styles.bar, i < step && styles.barDone]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  link: {
    fontSize: 13,
    color: '#7A7A7A',
  },
  bars: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 10,
  },
  bar: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#FDE6D8',
  },
  barDone: {
    backgroundColor: colors.primary,
  },
});

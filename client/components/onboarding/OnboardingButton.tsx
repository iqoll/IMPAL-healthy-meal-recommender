// components/onboarding/OnboardingButton.tsx
// Tombol oranye di bagian bawah setiap layar onboarding (Start Now / Next).
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface OnboardingButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
}

export default function OnboardingButton({ label, onPress, disabled = false, busy = false }: OnboardingButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled || busy}
      activeOpacity={0.85}
      accessibilityRole="button"
    >
      {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.label}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'stretch',
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: '#FFFFFF',
  },
});

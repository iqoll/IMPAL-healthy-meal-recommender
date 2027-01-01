// components/onboarding/OnboardingWelcome.tsx
// Layar penutup onboarding: logo, foto makanan, dan tombol Start Now (masuk ke Home).
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import OnboardingButton from '@/components/onboarding/OnboardingButton';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

export default function OnboardingWelcome({ onStart }: { onStart: () => void }) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      <Image
        source={require('@/assets/images/MASEH.png')}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="MASEH"
      />
      <Image source={require('@/assets/images/onboarding-bowl.png')} style={styles.bowl} resizeMode="contain" />

      <View>
        <Text style={styles.title}>Healthy Meals, Made Easy</Text>
        <Text style={styles.subtitle}>{"Discover plant-based dishes you'll actually crave"}</Text>
      </View>

      <OnboardingButton label="Start Now" onPress={onStart} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 48,
    paddingHorizontal: 28,
  },
  logo: {
    width: 252,
    height: 51,
  },
  bowl: {
    width: 232,
    height: 243,
  },
  title: {
    fontSize: 20,
    fontFamily: fonts.semiBold,
    color: colors.primary,
    textAlign: 'center',
  },
  subtitle: {
    maxWidth: 260,
    marginTop: 2,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
    alignSelf: 'center',
  },
});

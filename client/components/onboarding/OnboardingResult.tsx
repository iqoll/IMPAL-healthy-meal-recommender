// components/onboarding/OnboardingResult.tsx
// Langkah terakhir onboarding: target kalori harian dan tujuan pengguna.
import { StyleSheet, View } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';
import { formatNumber } from '@/utils/format';
import type { PersonalDetailsJSON } from '@/models/PersonalDetails';

// Sama dengan KALORI_BAWAAN di server/models/Kebutuhan_Nutrisi.ts
const DEFAULT_CALORIES = 2000;

// profile null = profil belum bisa dimuat (semua langkah dilewati saat server tidak terjangkau)
export default function OnboardingResult({ profile }: { profile: PersonalDetailsJSON | null }) {
  const personal = profile?.caloriesGoal ?? profile?.caloriesGoalAuto ?? null;

  return (
    <View style={styles.container}>
      <View style={styles.calorieCard}>
        <Text style={styles.caption}>Your daily calorie target</Text>
        <Text style={styles.calories}>{formatNumber(personal ?? DEFAULT_CALORIES)}</Text>
        <Text style={styles.unit}>kcal / day</Text>
      </View>

      {profile?.dietGoal ? (
        <View style={styles.goalCard}>
          <Text style={styles.caption}>Main goal</Text>
          <Text style={styles.goal}>{profile.dietGoal}</Text>
        </View>
      ) : null}

      <Text style={styles.note}>
        {personal === null
          ? 'This is the standard target. Complete your birthday, height, weight and gender to get a personal one. You can also fill them in later in Profile > Personal Details.'
          : 'Calculated from your age, height, weight and gender. You can change it anytime in Profile > Personal Details.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  calorieCard: {
    alignItems: 'center',
    paddingVertical: 28,
    borderRadius: 10,
    backgroundColor: '#FFF3EC',
  },
  calories: {
    marginTop: 6,
    fontSize: 48,
    fontFamily: fonts.extraBold,
    color: colors.primary,
  },
  unit: {
    fontSize: 15,
    fontFamily: fonts.medium,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: '#FBFBFB',
  },
  goal: {
    fontSize: 15,
    fontFamily: fonts.semiBold,
  },
  caption: {
    fontSize: 13,
    color: '#7A7A7A',
  },
  note: {
    fontSize: 13,
    lineHeight: 19,
    color: '#7A7A7A',
  },
});

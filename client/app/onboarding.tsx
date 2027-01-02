// app/onboarding.tsx
// Onboarding: tampil sekali untuk akun baru setelah kode OTP benar (lihat app/_layout.tsx).
// Splash -> data tubuh -> tujuan -> gender -> preferensi makanan -> alergi & bahan yang tidak disukai
// -> target kalori -> Start Now -> Home.
// Skip mengosongkan langkah itu lalu lanjut. Jawaban disimpan sekaligus sebelum target kalori tampil.
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppSplash, { SPLASH_DURATION } from '@/components/AppSplash';
import OnboardingButton from '@/components/onboarding/OnboardingButton';
import OnboardingHeader from '@/components/onboarding/OnboardingHeader';
import OnboardingResult from '@/components/onboarding/OnboardingResult';
import OnboardingWelcome from '@/components/onboarding/OnboardingWelcome';
import { ChoiceCard, IconName, InputCard } from '@/components/onboarding/OnboardingCards';
import { FoodChoices, FoodToAvoid } from '@/components/onboarding/OnboardingFood';
import {
  BodyErrors,
  BodyForm,
  EMPTY_BODY,
  EMPTY_FOOD_TEXTS,
  EMPTY_FORM,
  FoodTextErrors,
  formatBirthday,
  Goal,
  GOALS,
  hasAnswers,
  OnboardingForm,
  validateBody,
  validateFoodTexts,
} from '@/models/Onboarding';
import { useScrollToInput } from '@/hooks/useScrollToInput';
import type { PreferenceTextField } from '@/models/FoodPreferences';
import type { Gender, PersonalDetailsJSON } from '@/models/PersonalDetails';
import { ApiError, ERROR_TEXT } from '@/services/api';
import { saveOnboarding } from '@/services/onboarding';
import { finishOnboarding } from '@/services/session';
import { Text } from '@/shared/AppText';
import KeyboardSafeView from '@/shared/KeyboardSafeView';
import { colors, fonts } from '@/styles/global';
import { showError } from '@/utils/confirm';

const SPLASH = 0;
const BODY = 1;
const GOAL = 2;
const GENDER = 3;
const FOOD = 4;
const AVOID = 5;
const RESULT = 6;
const WELCOME = 7;

const TITLES: Record<number, string> = {
  [BODY]: 'Tell me about yourself!',
  [GOAL]: "What's your main goal?",
  [GENDER]: 'Identify your gender',
  [FOOD]: 'What do you like to eat?',
  [AVOID]: 'Anything we should avoid?',
  [RESULT]: "Let's see the goal you are going to crush!",
};

const GOAL_ICONS: Record<Goal, IconName> = {
  'Lose Weight': 'trending-down',
  'Maintain Weight': 'scale-balance',
  'Gain Weight': 'trending-up',
  'Build Muscle': 'arm-flex-outline',
};

const GENDERS: { value: Gender; label: string; icon: IconName }[] = [
  { value: 'male', label: 'Male', icon: 'gender-male' },
  { value: 'female', label: 'Female', icon: 'gender-female' },
];

// Hanya angka dan pemisah desimal
const cleanNumber = (text: string) => text.replace(/[^0-9.,]/g, '').slice(0, 5);

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(SPLASH);
  const [form, setForm] = useState<OnboardingForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<BodyErrors & FoodTextErrors>({});
  const [profile, setProfile] = useState<PersonalDetailsJSON | null>(null);
  const [saving, setSaving] = useState(false);
  const { scrollRef, contentRef, onScrollLayout, onInputFocus, resetScroll } = useScrollToInput();
  const savingRef = useRef(false); // Mencegah simpan ganda saat tombol ditekan dua kali

  useEffect(() => {
    const timer = setTimeout(() => setStep(BODY), SPLASH_DURATION);
    return () => clearTimeout(timer);
  }, []);

  // Setiap langkah dimulai dari atas
  useEffect(resetScroll, [step, resetScroll]);

  const goBack = () => {
    if (!savingRef.current) setStep((current) => Math.max(BODY, current - 1));
  };

  // Tombol back Android: mundur satu langkah; di langkah pertama tetap menutup aplikasi
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step <= BODY) return false;
      goBack();
      return true;
    });
    return () => subscription.remove();
  }, [step]);

  const changeText = (key: keyof BodyForm | PreferenceTextField, text: string) => {
    setForm((prev) => ({ ...prev, [key]: text }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const saveAndShowResult = async (answers: OnboardingForm) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      setProfile(await saveOnboarding(answers));
      setStep(RESULT);
    } catch (error) {
      if (!hasAnswers(answers)) {
        // Tidak ada jawaban yang bisa hilang, jadi pengguna tidak perlu tertahan di sini
        setProfile(null);
        setStep(RESULT);
      } else {
        showError('Onboarding', error instanceof ApiError ? error.message : ERROR_TEXT);
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const goNext = (answers: OnboardingForm = form) => {
    if (step === AVOID) saveAndShowResult(answers);
    else setStep(step + 1);
  };

  const handleNext = () => {
    if (step === BODY || step === AVOID) {
      const found = step === BODY ? validateBody(form) : validateFoodTexts(form);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        Keyboard.dismiss(); // Supaya semua pesan error terlihat
        return;
      }
    }
    goNext();
  };

  const handleSkip = () => {
    const answers: OnboardingForm = {
      ...form,
      ...(step === BODY ? EMPTY_BODY : null),
      ...(step === GOAL ? { goal: null } : null),
      ...(step === GENDER ? { gender: null } : null),
      ...(step === FOOD ? { food: EMPTY_FORM.food } : null),
      ...(step === AVOID ? EMPTY_FOOD_TEXTS : null),
    };
    setForm(answers);
    setErrors({});
    goNext(answers);
  };

  if (step === SPLASH) return <AppSplash />;
  if (step === WELCOME) {
    return (
      <View style={styles.container}>
        {/* app/_layout.tsx otomatis memindahkan ke Home */}
        <OnboardingWelcome onStart={finishOnboarding} />
      </View>
    );
  }

  const nextDisabled = (step === GOAL && !form.goal) || (step === GENDER && !form.gender);

  const footer = (
    <View style={[styles.footer, { paddingBottom: insets.bottom + 32 }]}>
      <OnboardingButton label="Next" onPress={handleNext} disabled={nextDisabled} busy={saving} />
    </View>
  );
  // Di langkah yang diketik, Next ikut tergulir bersama isi. Kalau menempel di atas keyboard,
  // tombol dan jaraknya memakan ruang sehingga kolom yang sedang diketik tidak terlihat.
  const typing = step === BODY || step === AVOID;

  return (
    <KeyboardSafeView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <OnboardingHeader
          step={step}
          totalSteps={RESULT}
          onBack={step === BODY ? undefined : goBack}
          onSkip={step === RESULT ? undefined : handleSkip}
          disabled={saving}
        />
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onLayout={onScrollLayout}
      >
        <View ref={contentRef} style={styles.body} collapsable={false}>
          <Text style={styles.title}>{TITLES[step]}</Text>

          {step === BODY ? (
            <View style={styles.list}>
              <InputCard
                icon="calendar-month-outline"
                iconColor={colors.primary}
                label="Birthday"
                placeholder="DD/MM/YYYY"
                keyboardType="number-pad"
                value={form.birthday}
                onChangeText={(text) => changeText('birthday', formatBirthday(text))}
                error={errors.birthday}
                onFocus={onInputFocus}
              />
              <InputCard
                icon="ruler"
                iconColor={colors.time}
                label="Height"
                placeholder="0 cm"
                unit="cm"
                keyboardType="decimal-pad"
                value={form.heightCm}
                onChangeText={(text) => changeText('heightCm', cleanNumber(text))}
                error={errors.heightCm}
                onFocus={onInputFocus}
              />
              <InputCard
                icon="dumbbell"
                iconColor="#3B6FD4"
                label="Weight"
                placeholder="0 kg"
                unit="kg"
                keyboardType="decimal-pad"
                value={form.weightKg}
                onChangeText={(text) => changeText('weightKg', cleanNumber(text))}
                error={errors.weightKg}
                onFocus={onInputFocus}
              />
            </View>
          ) : null}

          {step === GOAL ? (
            <View style={styles.list}>
              {GOALS.map((goal) => (
                <ChoiceCard
                  key={goal}
                  icon={GOAL_ICONS[goal]}
                  label={goal}
                  selected={form.goal === goal}
                  onPress={() => setForm((prev) => ({ ...prev, goal }))}
                />
              ))}
            </View>
          ) : null}

          {step === GENDER ? (
            <View style={styles.genderRow}>
              {GENDERS.map(({ value, label, icon }) => (
                <ChoiceCard
                  key={value}
                  tall
                  icon={icon}
                  label={label}
                  selected={form.gender === value}
                  onPress={() => setForm((prev) => ({ ...prev, gender: value }))}
                />
              ))}
            </View>
          ) : null}

          {step === FOOD ? (
            <FoodChoices value={form.food} onChange={(food) => setForm((prev) => ({ ...prev, food }))} />
          ) : null}

          {step === AVOID ? (
            <FoodToAvoid
              values={form}
              errors={errors}
              onChange={changeText}
              onFocus={onInputFocus}
            />
          ) : null}

          {step === RESULT ? <OnboardingResult profile={profile} /> : null}
        </View>

        {typing ? footer : null}
      </ScrollView>

      {typing ? null : footer}
    </KeyboardSafeView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 38,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  body: {
    flexGrow: 1, // Mendorong Next ke bawah layar saat isinya pendek
    paddingHorizontal: 38,
    paddingTop: 40,
    paddingBottom: 24,
  },
  title: {
    marginBottom: 20,
    fontSize: 20,
    lineHeight: 26,
    fontFamily: fonts.bold,
    color: '#000000',
  },
  list: {
    gap: 14,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 14,
  },
  footer: {
    paddingHorizontal: 28,
    paddingTop: 12,
  },
});

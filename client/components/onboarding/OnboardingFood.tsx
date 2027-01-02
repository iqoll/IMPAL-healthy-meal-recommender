// components/onboarding/OnboardingFood.tsx
// Dua langkah onboarding tentang makanan. Isinya sama dengan Food Preferences di Profile.
import { StyleSheet, View } from 'react-native';
import PreferenceChip from '@/components/profile/PreferenceChip';
import { CHIP_SECTIONS, MAX_TEXT_LENGTH, TEXT_SECTIONS } from '@/components/profile/FoodPreferencesSheet';
import { FOOD_OPTIONS, FoodPreferences, PreferenceTextField } from '@/models/FoodPreferences';
import type { FoodTextErrors, FoodTexts } from '@/models/Onboarding';
import { Text, TextInput } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface FoodChoicesProps {
  value: FoodPreferences;
  onChange: (value: FoodPreferences) => void;
}

// Diets & Cuisines: boleh pilih lebih dari satu
export function FoodChoices({ value, onChange }: FoodChoicesProps) {
  return (
    <View style={styles.sections}>
      {CHIP_SECTIONS.map(({ key, title }) => (
        <View key={key}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.chips}>
            {FOOD_OPTIONS[key].map((option) => (
              <PreferenceChip
                key={option}
                label={option}
                selected={value.isSelected(key, option)}
                onPress={() => onChange(value.toggle(key, option))}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

// Alergi ditampilkan lebih dulu karena menyangkut keamanan
const AVOID_SECTIONS = [...TEXT_SECTIONS].sort((a) => (a.key === 'allergens' ? -1 : 1));

interface FoodToAvoidProps {
  values: FoodTexts;
  errors: FoodTextErrors;
  onChange: (key: PreferenceTextField, text: string) => void;
  onFocusLast: () => void; // Kotak paling bawah bisa tertutup keyboard
}

// Allergens & Disliked Ingredients: diketik, dipisah koma
export function FoodToAvoid({ values, errors, onChange, onFocusLast }: FoodToAvoidProps) {
  return (
    <View style={styles.sections}>
      {AVOID_SECTIONS.map(({ key, title, description, placeholder }, index) => (
        <View key={key}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
          <TextInput
            style={[styles.input, !!errors[key] && styles.inputError]}
            value={values[key]}
            onChangeText={(text) => onChange(key, text)}
            onFocus={index === AVOID_SECTIONS.length - 1 ? onFocusLast : undefined}
            placeholder={placeholder}
            placeholderTextColor="#B5B5B5"
            maxLength={MAX_TEXT_LENGTH}
            autoCapitalize="sentences"
            returnKeyType="done"
            accessibilityLabel={title}
          />
          {errors[key] ? <Text style={styles.error}>{errors[key]}</Text> : null}
        </View>
      ))}
      <Text style={styles.hint}>Separate items with commas. Leave empty if there are none.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sections: {
    gap: 24,
  },
  title: {
    marginBottom: 10,
    fontSize: 15,
    fontFamily: fonts.semiBold,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  description: {
    marginTop: -4,
    marginBottom: 10,
    fontSize: 13,
    lineHeight: 18,
    color: '#7A7A7A',
  },
  input: {
    height: 52,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    backgroundColor: '#FBFBFB',
    fontSize: 15,
  },
  inputError: {
    borderColor: colors.alert,
  },
  error: {
    marginTop: 6,
    fontSize: 12,
    color: colors.alert,
  },
  hint: {
    marginTop: -8,
    fontSize: 12,
    color: '#7A7A7A',
  },
});

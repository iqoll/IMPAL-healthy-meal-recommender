// components/profile/FoodPreferencesSheet.tsx
// Pop up "Food Preferences": Diets & Cuisines (chip), Disliked Ingredients & Allergens (teks, pisah koma).
// Disimpan ke server oleh parent (app/profile.tsx -> services/FoodPreferencesService.ts).
import { ComponentRef, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '@/shared/AppText';
import BottomSheet from '@/shared/BottomSheet';
import { colors, fonts } from '@/styles/global';
import {
  FOOD_OPTIONS,
  FoodPreferences,
  PreferenceCategory,
  PreferenceTextField,
} from '@/models/FoodPreferences';
import PreferenceChip from './PreferenceChip';

// Dipakai juga oleh onboarding (components/onboarding/OnboardingFood.tsx)
export const CHIP_SECTIONS: { key: PreferenceCategory; title: string }[] = [
  { key: 'diets', title: 'Diets' },
  { key: 'cuisines', title: 'Cuisines' },
];

export const TEXT_SECTIONS: { key: PreferenceTextField; title: string; description: string; placeholder: string }[] = [
  {
    key: 'dislikedIngredients',
    title: 'Disliked Ingredients',
    description: "Any ingredients you don't enjoy? We'll leave them out of your recommendations.",
    placeholder: 'e.g. Bitter melon, Eggplant',
  },
  {
    key: 'allergens',
    title: 'Allergens',
    description: "Tell us what you're allergic to, and we'll exclude it from every recommendation.",
    placeholder: 'e.g. Shrimp, Peanuts',
  },
];

export const MAX_TEXT_LENGTH = 300;

type TextValues = Record<PreferenceTextField, string>;

const textValuesOf = (prefs: FoodPreferences): TextValues => ({
  dislikedIngredients: prefs.textOf('dislikedIngredients'),
  allergens: prefs.textOf('allergens'),
});

interface Props {
  visible: boolean;
  initialValue?: FoodPreferences;
  onClose: () => void;
  // Simpan ke server. Throw error jika gagal -> pop up tetap terbuka.
  onSave: (prefs: FoodPreferences) => Promise<void>;
}

export default function FoodPreferencesSheet({ visible, initialValue, onClose, onSave }: Props) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [draft, setDraft] = useState(() => initialValue ?? FoodPreferences.empty());
  // Teks disimpan apa adanya selama mengetik, baru dipecah per koma saat Save
  const [texts, setTexts] = useState<TextValues>(() => textValuesOf(draft));
  const [errors, setErrors] = useState<Partial<TextValues>>({});
  const [saving, setSaving] = useState(false);

  // Setiap pop up dibuka, isi form dikembalikan ke data tersimpan
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      const initial = initialValue ?? FoodPreferences.empty();
      setDraft(initial);
      setTexts(textValuesOf(initial));
      setErrors({});
    }
  }

  const handleToggle = (category: PreferenceCategory, value: string) => {
    setDraft((prev) => prev.toggle(category, value));
  };

  const handleSave = async () => {
    if (saving) return;
    const newErrors: Partial<TextValues> = {};
    for (const { key } of TEXT_SECTIONS) {
      const error = FoodPreferences.textError(texts[key]);
      if (error) newErrors[key] = error;
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const result = draft
      .withText('dislikedIngredients', texts.dislikedIngredients)
      .withText('allergens', texts.allergens);
    setSaving(true);
    try {
      await onSave(result);
      onClose();
    } catch {
      // Pesan error sudah ditampilkan parent; pop up tetap terbuka
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!saving) onClose();
  };

  // Kotak teks ada di paling bawah: gulir ke bawah agar tidak tertutup keyboard
  const scrollToInputs = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 250);
  };

  return (
    // swipeArea "handle": isi bisa di-scroll, jadi swipe-tutup hanya lewat handle
    <BottomSheet visible={visible} onClose={handleClose} heightRatio={0.88} swipeArea="handle">
      <View style={styles.content}>
        <Pressable
          onPress={handleClose}
          hitSlop={12}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
        </Pressable>

        <Text style={styles.title}>Food Preferences</Text>
        <Text style={styles.subtitle}>
          Please tell us about your dietary preferences, favorite cuisines, and prefered food product.
          This will help us to improve your health.
        </Text>

        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {CHIP_SECTIONS.map(({ key, title }) => (
            <View key={key} style={styles.section}>
              <Text style={styles.sectionTitle}>{title}</Text>
              <View style={styles.chipWrap}>
                {FOOD_OPTIONS[key].map((option) => (
                  <PreferenceChip
                    key={option}
                    label={option}
                    selected={draft.isSelected(key, option)}
                    onPress={() => handleToggle(key, option)}
                  />
                ))}
              </View>
            </View>
          ))}

          {TEXT_SECTIONS.map(({ key, title, description, placeholder }) => (
            <View key={key} style={styles.section}>
              <Text style={styles.sectionTitle}>{title}</Text>
              <Text style={styles.description}>{description}</Text>
              <TextInput
                style={[styles.input, errors[key] && styles.inputError]}
                value={texts[key]}
                onChangeText={(text) => {
                  setTexts((prev) => ({ ...prev, [key]: text }));
                  setErrors((prev) => ({ ...prev, [key]: undefined }));
                }}
                onFocus={scrollToInputs}
                placeholder={placeholder}
                placeholderTextColor="#B0B0B5"
                maxLength={MAX_TEXT_LENGTH}
                autoCapitalize="words"
                returnKeyType="done"
                accessibilityLabel={title}
              />
              {errors[key] && <Text style={styles.errorText}>{errors[key]}</Text>}
            </View>
          ))}
        </ScrollView>

        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={({ pressed }) => [styles.saveBtn, (pressed || saving) && styles.saveBtnPressed]}
          accessibilityRole="button"
        >
          <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save'}</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    marginTop: -12, // handle BottomSheet sudah memberi jarak atas
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 24,
    color: '#1A1A1A',
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: '#6B6B6B',
    marginTop: 6,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 4,
    paddingBottom: 20,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontFamily: fonts.medium,
    fontSize: 20,
    color: '#1A1A1A',
    marginBottom: 10,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    color: '#9A9A9E',
    marginTop: -6,
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },
  inputError: {
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#DC2626',
    marginTop: 6,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnPressed: {
    opacity: 0.85,
  },
  saveText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: '#FFFFFF',
  },
});

// components/onboarding/OnboardingCards.tsx
// Kartu-kartu di layar onboarding: kartu isian (Birthday, Height, Weight) dan kartu pilihan (goal, gender).
import { ComponentProps, useState } from 'react';
import { FocusEvent, KeyboardTypeOptions, StyleSheet, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, TextInput } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface InputCardProps {
  icon: IconName;
  iconColor: string;
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  keyboardType: KeyboardTypeOptions;
  unit?: string; // Ditampilkan tepat setelah angka, mis. "178 cm"
  error?: string;
  onFocus?: (event: FocusEvent) => void;
}

export function InputCard({
  icon, iconColor, label, value, onChangeText, placeholder, keyboardType, unit, error, onFocus,
}: InputCardProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View>
      <View style={[styles.card, focused && styles.cardFocused, !!error && styles.cardError]}>
        <MaterialCommunityIcons name={icon} size={24} color={iconColor} />
        <View style={styles.inputColumn}>
          <Text style={styles.label}>{label}</Text>
          <View>
            {/* Satuan bukan bagian dari isi kolom. Angka yang disembunyikan hanya menggeser satuan ke posisinya;
                memakai opacity karena Android mengabaikan color: 'transparent' pada teks. */}
            {unit && value ? (
              <View style={styles.unitRow} aria-hidden>
                <Text style={[styles.inputText, styles.hidden]}>{value}</Text>
                <Text style={styles.inputText}>{unit}</Text>
              </View>
            ) : null}
            <TextInput
              style={[styles.inputText, styles.input]}
              value={value}
              onChangeText={onChangeText}
              onFocus={(event) => {
                setFocused(true);
                onFocus?.(event);
              }}
              onBlur={() => setFocused(false)}
              placeholder={placeholder}
              placeholderTextColor="#B5B5B5"
              keyboardType={keyboardType}
              accessibilityLabel={label}
            />
          </View>
        </View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

interface ChoiceCardProps {
  icon: IconName;
  label: string;
  selected: boolean;
  onPress: () => void;
  tall?: boolean; // Ikon di atas teks (kartu gender)
}

export function ChoiceCard({ icon, label, selected, onPress, tall = false }: ChoiceCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, tall && styles.cardTall, selected && styles.cardSelected]}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityLabel={label}
    >
      <MaterialCommunityIcons name={icon} size={tall ? 36 : 24} color={colors.primary} />
      <Text style={styles.choiceLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FBFBFB',
    backgroundColor: '#FBFBFB',
  },
  cardFocused: {
    borderColor: colors.primary,
  },
  cardError: {
    borderColor: colors.alert,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FFF3EC',
  },
  cardTall: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    minHeight: 114,
  },
  inputColumn: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#8C8C8C',
  },
  inputText: {
    fontSize: 15,
    fontFamily: fonts.medium,
  },
  input: {
    height: 24,
    paddingHorizontal: 0, // Android memberi jarak bawaan di kiri, sehingga tidak sejajar dengan label
    outlineStyle: 'solid', // Web: bingkai fokus bawaan browser dimatikan, sudah ada di kartu
    outlineWidth: 0,
  },
  unitRow: {
    position: 'absolute',
    left: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    pointerEvents: 'none',
  },
  hidden: {
    opacity: 0,
  },
  choiceLabel: {
    fontSize: 15,
    fontFamily: fonts.medium,
  },
  error: {
    marginTop: 6,
    fontSize: 12,
    color: colors.alert,
  },
});

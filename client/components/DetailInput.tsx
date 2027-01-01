// components/DetailInput.tsx
// Kolom input Personal Details saat mode edit: label di atas, kotak abu-abu dengan ikon di bawahnya.
import { ComponentProps } from 'react';
import { KeyboardTypeOptions, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface DetailInputProps {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'words';
  suffix?: string;                // Satuan setelah angka (kcal, kg, cm)
  error?: string;
  hint?: string;                  // Keterangan abu-abu di bawah kotak (tidak tampil saat ada error)
  editable?: boolean;
}

export default function DetailInput({
  label,
  icon,
  value,
  onChangeText,
  keyboardType = 'default',
  autoCapitalize = 'none',
  suffix,
  error,
  hint,
  editable = true,
}: DetailInputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.box, !!error && styles.boxError]}>
        <Ionicons name={icon} size={20} color="#000000" />

        <View style={styles.inputArea}>
          <TextInput
            style={[styles.text, styles.input]}
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            autoCorrect={false}
            editable={editable}
            maxLength={suffix ? 6 : undefined}
            selectionColor={colors.primary}
            accessibilityLabel={suffix ? `${label} (${suffix})` : label}
          />

          {/* Salinan angka yang transparan mendorong satuan agar selalu tepat di belakang angka */}
          {suffix ? (
            <View
              style={styles.suffixOverlay}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Text style={[styles.text, styles.hiddenValue]}>{value}</Text>
              <Text style={[styles.text, styles.suffix]}>{suffix}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#000000',
    marginBottom: 8,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 16,
    gap: 14,
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FAFAFA',       // Sama dengan latar; hanya terlihat saat error
  },
  boxError: {
    borderColor: colors.alert,
  },
  inputArea: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  text: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#1A1A1A',
  },
  input: {
    height: '100%',
    padding: 0,
  },
  suffixOverlay: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    pointerEvents: 'none',        // Sentuhan tetap diterima TextInput di bawahnya
  },
  hiddenValue: {
    opacity: 0,
  },
  suffix: {
    marginLeft: 4,
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: colors.alert,
  },
  hint: {
    marginTop: 4,
    fontSize: 12,
    fontFamily: fonts.regular,
    color: '#888888',
  },
});

// components/DetailRow.tsx
// Satu baris "label ........ value". Bisa berubah jadi TextInput saat mode edit.
import { KeyboardTypeOptions, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface DetailRowProps {
  label: string;
  value: string;                  // Teks yang tampil saat mode baca
  isEditing?: boolean;
  inputValue?: string;            // Nilai TextInput saat mode edit
  onChangeText?: (text: string) => void;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  suffix?: string;                // Satuan di kanan input (kcal, kg, cm)
  error?: string;
}

export default function DetailRow({
  label,
  value,
  isEditing = false,
  inputValue = '',
  onChangeText,
  keyboardType = 'default',
  autoCapitalize = 'none',
  suffix,
  error,
}: DetailRowProps) {
  return (
    <View>
      <View style={[styles.row, !!error && styles.rowError]}>
        <Text style={styles.label}>{label}</Text>

        {isEditing ? (
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={inputValue}
              onChangeText={onChangeText}
              keyboardType={keyboardType}
              autoCapitalize={autoCapitalize}
              autoCorrect={false}
              selectionColor={colors.primary}
            />
            {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
          </View>
        ) : (
          <Text style={styles.value} numberOfLines={1}>
            {value}
          </Text>
        )}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 57,
    borderBottomWidth: 1,
    borderBottomColor: '#DCDCDC',
  },
  rowError: {
    borderBottomColor: colors.alert,
  },
  label: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#9A9A9A',
  },
  value: {
    flex: 1,
    marginLeft: 16,
    textAlign: 'right',
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#000000',
  },
  inputWrapper: {
    flex: 1,
    marginLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  input: {
    flex: 1,
    textAlign: 'right',
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#000000',
  },
  suffix: {
    marginLeft: 4,
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#9A9A9A',
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.alert,
    textAlign: 'right',
  },
});
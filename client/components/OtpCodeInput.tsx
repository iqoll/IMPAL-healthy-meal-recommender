// components/OtpCodeInput.tsx
// Input kode OTP: 6 kotak angka. Di balik kotak ada satu TextInput transparan,
// jadi keyboard angka, tempel (paste), dan isi otomatis kode dari SMS/email tetap berfungsi.
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { TextInputInstance } from 'react-native';
import { Text } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface OtpCodeInputProps {
  value: string;
  onChange: (kode: string) => void;
  length?: number;
  error?: boolean;
  disabled?: boolean;
}

export default function OtpCodeInput({ value, onChange, length = 6, error = false, disabled = false }: OtpCodeInputProps) {
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable onPress={() => inputRef.current?.focus()} style={styles.row} accessible={false}>
      {Array.from({ length }, (_, i) => {
        const aktif = focused && !disabled && i === Math.min(value.length, length - 1);
        return (
          <View
            key={i}
            style={[styles.box, value[i] ? styles.boxFilled : null, aktif ? styles.boxActive : null, error ? styles.boxError : null]}
          >
            <Text style={styles.digit}>{value[i] ?? ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        maxLength={length}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        autoFocus
        editable={!disabled}
        caretHidden
        accessibilityLabel="Verification code"
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  box: {
    flex: 1,
    maxWidth: 52,
    height: 58,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxFilled: {
    borderColor: colors.primary,
  },
  boxActive: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  boxError: {
    borderColor: colors.alert,
  },
  digit: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.text,
  },
  // Menutupi semua kotak supaya ketukan di mana saja membuka keyboard; teksnya tidak terlihat
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
    color: 'transparent',
  },
});

// components/health/LogHydrationInput.tsx
// Input jumlah minum (ml) + tombol "+ Log"
import { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface LogHydrationInputProps {
  onLog: (ml: number) => void;
  onFocus?: () => void;
  maxAmount?: number; // batas satu kali catat (ml)
}

export default function LogHydrationInput({
  onLog,
  onFocus,
  maxAmount = 2000,
}: LogHydrationInputProps) {
  const [value, setValue] = useState('');

  const amount = Number(value);
  const isValid = Number.isInteger(amount) && amount > 0 && amount <= maxAmount;

  const handleLog = () => {
    if (!isValid) return;
    onLog(amount);
    setValue('');
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        // Hanya angka, maksimal 4 digit
        onChangeText={(text) => setValue(text.replace(/[^0-9]/g, '').slice(0, 4))}
        placeholder="Log here.."
        placeholderTextColor="#9A9A9E"
        keyboardType="number-pad"
        returnKeyType="done"
        onSubmitEditing={handleLog}
        onFocus={onFocus}
        accessibilityLabel="Water amount in ml"
      />

      <TouchableOpacity
        style={[styles.logButton, !isValid && styles.logButtonDisabled]}
        onPress={handleLog}
        disabled={!isValid}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={18} color="#FFFFFF" />
        <Text style={styles.logText}>Log</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 6,
  },
  logButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 16,
  },
  logButtonDisabled: {
    opacity: 0.5,
  },
  logText: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
  },
});

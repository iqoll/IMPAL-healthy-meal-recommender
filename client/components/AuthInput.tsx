// components/AuthInput.tsx
// Kolom isian halaman Forgot Password dan Reset Password: label, ikon, pesan error di bawahnya,
// dan (untuk password) tombol lihat/sembunyikan. Tampilannya sama dengan form Register.
import { useState, type ComponentProps } from 'react';
import { StyleSheet, TouchableOpacity, View, type KeyboardTypeOptions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '@/shared/AppText';
import { colors, fonts } from '@/styles/global';

interface AuthInputProps {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  error?: string;
  /** true = isian password (disembunyikan, ada tombol mata) */
  secure?: boolean;
  keyboardType?: KeyboardTypeOptions;
  editable?: boolean;
  onSubmitEditing?: () => void;
}

export default function AuthInput({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  error,
  secure = false,
  keyboardType,
  editable = true,
  onSubmitEditing,
}: AuthInputProps) {
  const [lihat, setLihat] = useState(false);
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, error ? styles.inputWrapperError : null]}>
        <Ionicons name={icon} size={20} color={error ? colors.alert : '#9CA3AF'} style={styles.inputIcon} />
        <TextInput
          style={styles.textInput}
          accessibilityLabel={label}
          placeholder={placeholder}
          placeholderTextColor="#A8A29E"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure && !lihat}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          editable={editable}
          onSubmitEditing={onSubmitEditing}
        />
        {secure ? (
          <TouchableOpacity
            onPress={() => setLihat(!lihat)}
            activeOpacity={0.7}
            accessibilityLabel={lihat ? `Hide ${label}` : `Show ${label}`}
          >
            <Ionicons name={lihat ? 'eye-outline' : 'eye-off-outline'} size={20} color="#9CA3AF" />
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#000000',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
  },
  inputWrapperError: {
    borderColor: colors.alert,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    fontFamily: fonts.regular,
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.alert,
    marginTop: 4,
    marginLeft: 4,
  },
});

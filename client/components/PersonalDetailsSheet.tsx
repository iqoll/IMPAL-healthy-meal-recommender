// components/PersonalDetailsSheet.tsx
// Pop up "Personal Details" (bukan page). Dibuka dari tombol "Personal Details" di halaman Profile.
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardTypeOptions, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import BottomSheet from '@/shared/BottomSheet';
import DetailRow from '@/components/DetailRow';
import PersonalDetails, {
  FieldErrors,
  PersonalDetailsForm,
} from '@/models/PersonalDetails';
import { colors, fonts } from '@/styles/global';

interface PersonalDetailsSheetProps {
  visible: boolean;
  details: PersonalDetails;
  onClose: () => void;
  // Dipanggil setelah validasi lolos. Taruh pemanggilan API / update state di sini.
  onSave?: (updated: PersonalDetails) => void | Promise<void>;
}

// Konfigurasi baris, supaya JSX tidak diulang-ulang
interface FieldConfig {
  key: keyof PersonalDetailsForm;
  label: string;
  display: (d: PersonalDetails) => string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'words';
  suffix?: string;
}

const FIELDS: FieldConfig[] = [
  { key: 'fullName', label: 'Full Name', display: (d) => d.fullName, autoCapitalize: 'words' },
  { key: 'email', label: 'Email Address', display: (d) => d.email, keyboardType: 'email-address' },
  { key: 'phoneNumber', label: 'Phone Number', display: (d) => d.phoneNumber, keyboardType: 'phone-pad' },
  { key: 'caloriesGoal', label: 'Calories Goal', display: (d) => d.caloriesGoalLabel, keyboardType: 'number-pad', suffix: 'kcal' },
  { key: 'weightKg', label: 'Weight', display: (d) => d.weightLabel, keyboardType: 'decimal-pad', suffix: 'kg' },
  { key: 'heightCm', label: 'Height', display: (d) => d.heightLabel, keyboardType: 'decimal-pad', suffix: 'cm' },
];

const EDIT_BUTTON_BG = '#FAFCD6';

export default function PersonalDetailsSheet({
  visible,
  details,
  onClose,
  onSave,
}: PersonalDetailsSheetProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState<PersonalDetailsForm>(details.toForm());
  const [errors, setErrors] = useState<FieldErrors>({});

  // Setiap sheet dibuka / data dari luar berubah, kembali ke mode baca
  useEffect(() => {
    if (visible) resetToReadMode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, details]);

  const resetToReadMode = () => {
    setIsEditing(false);
    setForm(details.toForm());
    setErrors({});
  };

  const handleChange = (key: keyof PersonalDetailsForm, text: string) => {
    setForm((prev) => ({ ...prev, [key]: text }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSave = async () => {
    const result = PersonalDetails.fromForm(form);
    if (result.errors) {
      setErrors(result.errors);
      return;
    }
    try {
      setIsSaving(true);
      await onSave?.(result.details);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrimaryPress = () => (isEditing ? handleSave() : setIsEditing(true));

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      {/* Header: tombol back + judul */}
      <TouchableOpacity onPress={onClose} hitSlop={12} activeOpacity={0.7} style={styles.backButton}>
        <Ionicons name="arrow-back-outline" size={26} color="#000000" />
      </TouchableOpacity>
      <Text style={styles.title}>Personal Details</Text>

      {/* Daftar data */}
      <View style={styles.list}>
        {FIELDS.map((field) => (
          <DetailRow
            key={field.key}
            label={field.label}
            value={field.display(details)}
            isEditing={isEditing}
            inputValue={form[field.key]}
            onChangeText={(text) => handleChange(field.key, text)}
            keyboardType={field.keyboardType}
            autoCapitalize={field.autoCapitalize}
            suffix={field.suffix}
            error={errors[field.key]}
          />
        ))}
      </View>

      {/* Tombol Edit / Save */}
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={handlePrimaryPress}
        disabled={isSaving}
        activeOpacity={0.8}
      >
        {isSaving ? (
          <ActivityIndicator color="#000000" />
        ) : (
          <>
            <Ionicons
              name={isEditing ? 'checkmark-outline' : 'create-outline'}
              size={22}
              color="#000000"
            />
            <Text style={styles.primaryButtonText}>{isEditing ? 'Save' : 'Edit'}</Text>
          </>
        )}
      </TouchableOpacity>

      {isEditing && !isSaving ? (
        <TouchableOpacity onPress={resetToReadMode} activeOpacity={0.7} style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontFamily: fonts.regular,
    color: '#1A1A1A',
    marginBottom: 20,
  },
  list: {
    // Baris terakhir menempel langsung dengan tombol Edit, sesuai desain
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 44,
    backgroundColor: EDIT_BUTTON_BG,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  primaryButtonText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: '#000000',
  },
  cancelButton: {
    alignSelf: 'center',
    marginTop: 16,
    padding: 8,
  },
  cancelText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
  },
});
// components/PersonalDetailsSheet.tsx
// Pop up "Personal Details" (bukan page). Dibuka dari tombol "Personal Details" di halaman Profile.
import { ComponentProps, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardTypeOptions,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/shared/AppText';
import BottomSheet from '@/shared/BottomSheet';
import DetailRow from '@/components/DetailRow';
import DetailInput from '@/components/DetailInput';
import PersonalDetails, {
  FieldErrors,
  PersonalDetailsForm,
} from '@/models/PersonalDetails';
import { fonts } from '@/styles/global';

interface PersonalDetailsSheetProps {
  visible: boolean;
  details: PersonalDetails;
  onClose: () => void;
  // Dipanggil setelah validasi lolos. Taruh pemanggilan API / update state di sini.
  // Jika gagal, lempar error: sheet tetap di mode edit agar isian tidak hilang.
  onSave?: (updated: PersonalDetails) => void | Promise<void>;
}

// Konfigurasi baris, supaya JSX tidak diulang-ulang
interface FieldConfig {
  key: keyof PersonalDetailsForm;
  label: string;
  editLabel?: string;             // Label mode edit, jika berbeda dari mode baca
  icon: ComponentProps<typeof Ionicons>['name'];
  display: (d: PersonalDetails) => string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'words';
  suffix?: string;
}

const FIELDS: FieldConfig[] = [
  { key: 'fullName', label: 'Full Name', icon: 'person-outline', display: (d) => d.fullName, autoCapitalize: 'words' },
  { key: 'email', label: 'Email Address', editLabel: 'Email', icon: 'mail-outline', display: (d) => d.email, keyboardType: 'email-address' },
  { key: 'phoneNumber', label: 'Phone Number', icon: 'call-outline', display: (d) => d.phoneLabel, keyboardType: 'phone-pad' },
  { key: 'caloriesGoal', label: 'Calories Goal', icon: 'fast-food-outline', display: (d) => d.caloriesGoalLabel, keyboardType: 'number-pad', suffix: 'kcal' },
  { key: 'weightKg', label: 'Weight', icon: 'barbell-outline', display: (d) => d.weightLabel, keyboardType: 'decimal-pad', suffix: 'kg' },
  { key: 'heightCm', label: 'Height', icon: 'barbell-outline', display: (d) => d.heightLabel, keyboardType: 'decimal-pad', suffix: 'cm' },
];

// Susunan mode edit: satu baris bisa berisi satu kolom penuh atau dua kolom berdampingan
const EDIT_LAYOUT: (keyof PersonalDetailsForm)[][] = [
  ['fullName'],
  ['email'],
  ['phoneNumber'],
  ['caloriesGoal'],
  ['heightCm', 'weightKg'],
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
    } catch {
      // Pesan error ditampilkan oleh pemanggil (onSave); tetap di mode edit
    } finally {
      setIsSaving(false);
    }
  };

  // Saat mengedit, kembali berarti batal dan balik ke mode baca; selain itu menutup pop up
  const handleBack = () => {
    if (isSaving) return;
    if (isEditing) resetToReadMode();
    else onClose();
  };

  const renderInput = (key: keyof PersonalDetailsForm) => {
    const field = FIELDS.find((f) => f.key === key)!;
    return (
      <DetailInput
        label={field.editLabel ?? field.label}
        icon={field.icon}
        value={form[key]}
        onChangeText={(text) => handleChange(key, text)}
        keyboardType={field.keyboardType}
        autoCapitalize={field.autoCapitalize}
        suffix={field.suffix}
        error={errors[key]}
        editable={!isSaving}
      />
    );
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      onBackPress={handleBack}
      swipeArea={isEditing ? 'handle' : 'sheet'}
    >
      {/* Header: tombol back + judul */}
      <TouchableOpacity onPress={handleBack} hitSlop={12} activeOpacity={0.7} style={styles.backButton}>
        <Ionicons name="arrow-back-outline" size={26} color="#000000" />
      </TouchableOpacity>
      <Text style={styles.title}>Personal Details</Text>

      {isEditing ? (
        <>
          <ScrollView
            style={styles.form}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {EDIT_LAYOUT.map((keys) => (
              <View key={keys.join('-')} style={styles.formRow}>
                {keys.map((key) => (
                  <View key={key} style={styles.formColumn}>
                    {renderInput(key)}
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={isSaving}
            activeOpacity={0.8}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save Update</Text>
            )}
          </TouchableOpacity>
        </>
      ) : (
        <>
          {FIELDS.map((field) => (
            <DetailRow key={field.key} label={field.label} value={field.display(details)} />
          ))}

          {/* Baris terakhir menempel langsung dengan tombol Edit, sesuai desain */}
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="create-outline" size={22} color="#000000" />
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </>
      )}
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
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 44,
    backgroundColor: EDIT_BUTTON_BG,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  editButtonText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: '#000000',
  },
  form: {
    flex: 1,
  },
  formRow: {
    flexDirection: 'row',
    gap: 28,
  },
  formColumn: {
    flex: 1,
  },
  saveButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    marginTop: 12,
    marginBottom: 24,
    borderRadius: 18,
    backgroundColor: '#FA5A00',   // Oranye yang sama dengan header halaman Profile
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#FFFFFF',
  },
});

// components/PersonalDetailsSheet.tsx
// Pop up "Personal Details" (bukan page). Dibuka dari tombol "Personal Details" di halaman Profile.
import { ComponentProps, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardTypeOptions,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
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
  ActivityLevel,
  FieldErrors,
  Gender,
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
  editLabel?: string; // Label mode edit, jika berbeda dari mode baca
  icon?: ComponentProps<typeof Ionicons>['name'];
  display: (d: PersonalDetails) => string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'words';
  suffix?: string;
  hint?: string; // Keterangan di bawah kolom saat mode edit
}

const FIELDS: FieldConfig[] = [
  { key: 'fullName', label: 'Full Name', icon: 'person-outline', display: (d) => d.fullName, autoCapitalize: 'words' },
  { key: 'email', label: 'Email Address', editLabel: 'Email', icon: 'mail-outline', display: (d) => d.email, keyboardType: 'email-address' },
  { key: 'phoneNumber', label: 'Phone Number', icon: 'call-outline', display: (d) => d.phoneLabel, keyboardType: 'phone-pad' },
  {
    key: 'caloriesGoal', label: 'Calories Goal', icon: 'fast-food-outline', display: (d) => d.caloriesGoalLabel,
    keyboardType: 'number-pad', suffix: 'kcal',
    hint: 'Leave empty to calculate it from your weight, height, age & gender', // Target otomatis dari server
  },
  { key: 'dietGoal', label: 'Diet Goal', icon: 'flag-outline', display: (d) => d.dietGoalLabel },
  { key: 'heightCm', label: 'Height', icon: 'barbell-outline', display: (d) => d.heightLabel, keyboardType: 'decimal-pad', suffix: 'cm' },
  { key: 'weightKg', label: 'Weight', icon: 'barbell-outline', display: (d) => d.weightLabel, keyboardType: 'decimal-pad', suffix: 'kg' },
  { key: 'age', label: 'Age', icon: 'calendar-outline', display: (d) => d.ageLabel, keyboardType: 'number-pad' },
  { key: 'gender', label: 'Gender', display: (d) => d.genderLabel },
  { key: 'activityLevel', label: 'Activity Level', display: (d) => d.activityLevelLabel },
];

type EditRowSlot = keyof PersonalDetailsForm | null;

// Susunan mode edit: Age dan Gender berbagi satu baris, sejajar dengan Height & Weight.
// Slot null boleh dipakai untuk kolom kosong.
const EDIT_LAYOUT: EditRowSlot[][] = [
  ['fullName'],
  ['email'],
  ['phoneNumber'],
  ['caloriesGoal'],
  ['dietGoal'],
  ['heightCm', 'weightKg'],
  ['age', 'gender'],
  ['activityLevel'],
];

type ChoiceKey = 'gender' | 'activityLevel';
interface ChoiceOption { value: string; label: string }

const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string }[] = [
  { value: 'low', label: 'Low' },       // Rendah
  { value: 'medium', label: 'Medium' }, // Sedang
  { value: 'high', label: 'High' },     // Tinggi
];

const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Male' },     // Pria
  { value: 'female', label: 'Female' }, // Wanita
];

const AGE_MIN = 10;
const AGE_MAX = 120;
const AGES = Array.from({ length: AGE_MAX - AGE_MIN + 1 }, (_, i) => AGE_MIN + i);
const WHEEL_ITEM_HEIGHT = 44;
const WHEEL_VISIBLE_ITEMS = 5;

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
  const [showAgePicker, setShowAgePicker] = useState(false);
  const [tempAge, setTempAge] = useState<number>(25);
  const ageListRef = useRef<FlatList<number>>(null);

  // Setiap sheet dibuka / data dari luar berubah, kembali ke mode baca
  useEffect(() => {
    if (visible) resetToReadMode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, details]);

  const resetToReadMode = () => {
    setIsEditing(false);
    setShowAgePicker(false);
    setForm(details.toForm());
    setErrors({});
  };

  const handleChange = (key: keyof PersonalDetailsForm, text: string) => {
    setForm((prev) => ({ ...prev, [key]: text }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const openAgeWheel = () => {
    if (isSaving) return;
    const parsed = parseInt(form.age, 10);
    const initialAge =
      !Number.isNaN(parsed) && parsed >= AGE_MIN && parsed <= AGE_MAX ? parsed : 25;
    setTempAge(initialAge);
    setShowAgePicker(true);
  };

  const handleAgeWheelScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / WHEEL_ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(AGES.length - 1, index));
    setTempAge(AGES[clampedIndex]);
  };

  const confirmAgeSelection = () => {
    handleChange('age', String(tempAge));
    setShowAgePicker(false);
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

  // Pilihan berbentuk chip; tap ulang chip yang terpilih untuk batal pilih.
  // inline = true: label & tinggi chip disamakan dengan kotak input di kolom sebelahnya (Gender di samping Age).
  const renderChoices = (key: ChoiceKey, label: string, options: ChoiceOption[], inline = false) => (
    <View style={styles.choiceContainer}>
      <Text style={inline ? styles.choiceLabelInline : styles.choiceLabel}>{label}</Text>

      <View style={styles.choiceRow}>
        {options.map((option) => {
          const selected = form[key] === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[styles.choiceChip, inline && styles.choiceChipInline, selected && styles.choiceChipSelected]}
              onPress={() => handleChange(key, selected ? '' : option.value)}
              disabled={isSaving}
              activeOpacity={0.8}
            >
              <Text style={[styles.choiceChipText, selected && styles.choiceChipTextSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {errors[key] ? <Text style={styles.errorText}>{errors[key]}</Text> : null}
    </View>
  );

  const renderInput = (key: keyof PersonalDetailsForm) => {
    const field = FIELDS.find((f) => f.key === key)!;

    // 1. Khusus Age: bisa diketik langsung, dengan ikon panah di dalam sisi kanan kotak untuk scroll
    if (key === 'age') {
      return (
        <View style={styles.ageFieldWrapper}>
          <DetailInput
            label={field.editLabel ?? field.label}
            icon={field.icon!}
            value={form.age}
            onChangeText={(text) => handleChange('age', text.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            error={errors.age}
            editable={!isSaving}
          />
          <TouchableOpacity
            style={styles.ageArrowButton}
            onPress={openAgeWheel}
            disabled={isSaving}
            hitSlop={8}
            activeOpacity={0.7}
            accessibilityLabel="Pilih usia dari daftar gulir"
          >
            <Ionicons name="swap-vertical-outline" size={18} color="#666666" />
          </TouchableOpacity>
        </View>
      );
    }

    // 2. Gender (Male / Female) dan Activity Level (Low / Medium / High): pilihan chip
    if (key === 'gender') return renderChoices(key, field.editLabel ?? field.label, GENDER_OPTIONS, true);
    if (key === 'activityLevel') return renderChoices(key, field.editLabel ?? field.label, ACTIVITY_OPTIONS);

    // 3. Input teks standar (termasuk Diet Goal)
    return (
      <DetailInput
        label={field.editLabel ?? field.label}
        icon={field.icon!}
        value={form[key]}
        onChangeText={(text) => handleChange(key, text)}
        keyboardType={field.keyboardType}
        autoCapitalize={field.autoCapitalize}
        suffix={field.suffix}
        error={errors[key]}
        hint={field.hint}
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
            {EDIT_LAYOUT.map((keys, rowIndex) => (
              <View key={keys.filter(Boolean).join('-') || rowIndex} style={styles.formRow}>
                {keys.map((key, colIndex) => (
                  <View key={key ?? `empty-${colIndex}`} style={styles.formColumn}>
                    {key ? renderInput(key) : null}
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

          {/* Modal Scroll Wheel untuk memilih usia */}
          <Modal
            visible={showAgePicker}
            transparent
            animationType="fade"
            onRequestClose={() => setShowAgePicker(false)}
          >
            <Pressable style={styles.modalBackdrop} onPress={() => setShowAgePicker(false)}>
              <Pressable style={styles.wheelCard} onPress={(e) => e.stopPropagation()}>
                <Text style={styles.wheelTitle}>Select Age</Text>

                <View style={styles.wheelContainer}>
                  {/* Garis penanda item aktif di tengah */}
                  <View pointerEvents="none" style={styles.wheelHighlight} />

                  <FlatList
                    ref={ageListRef}
                    data={AGES}
                    keyExtractor={(item) => String(item)}
                    showsVerticalScrollIndicator={false}
                    snapToInterval={WHEEL_ITEM_HEIGHT}
                    decelerationRate="fast"
                    initialScrollIndex={Math.max(0, tempAge - AGE_MIN)}
                    getItemLayout={(_, index) => ({
                      length: WHEEL_ITEM_HEIGHT,
                      offset: WHEEL_ITEM_HEIGHT * index,
                      index,
                    })}
                    contentContainerStyle={{
                      paddingVertical: WHEEL_ITEM_HEIGHT * Math.floor(WHEEL_VISIBLE_ITEMS / 2),
                    }}
                    onScroll={handleAgeWheelScroll}
                    scrollEventThrottle={16}
                    renderItem={({ item }) => {
                      const isActive = item === tempAge;
                      return (
                        <TouchableOpacity
                          style={styles.wheelItem}
                          activeOpacity={0.7}
                          onPress={() => {
                            setTempAge(item);
                            ageListRef.current?.scrollToIndex({
                              index: item - AGE_MIN,
                              animated: true,
                            });
                          }}
                        >
                          <Text
                            style={[
                              styles.wheelItemText,
                              isActive && styles.wheelItemTextActive,
                            ]}
                          >
                            {item} yrs
                          </Text>
                        </TouchableOpacity>
                      );
                    }}
                  />
                </View>

                <View style={styles.wheelActions}>
                  <TouchableOpacity
                    style={styles.wheelCancelBtn}
                    onPress={() => setShowAgePicker(false)}
                  >
                    <Text style={styles.wheelCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.wheelConfirmBtn}
                    onPress={confirmAgeSelection}
                  >
                    <Text style={styles.wheelConfirmText}>Done</Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Pressable>
          </Modal>
        </>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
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
        </ScrollView>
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
  // Ikon panah di dalam sisi kanan kotak Age
  ageFieldWrapper: {
    position: 'relative',
  },
  ageArrowButton: {
    position: 'absolute',
    right: 6,
    top: 33,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  // Pilihan chip (Gender & Activity Level)
  choiceContainer: {
    marginBottom: 16,
  },
  choiceLabel: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#000000',
    marginBottom: 10,
  },
  // Sama dengan label & kotak DetailInput, supaya sejajar dengan kolom Age
  choiceLabelInline: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: '#000000',
    marginBottom: 8,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: 10,
  },
  choiceChip: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceChipInline: {
    height: 44,
    borderRadius: 10,
  },
  choiceChipSelected: {
    borderColor: '#FA5A00',
    backgroundColor: '#FFF3EC',
  },
  choiceChipText: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: '#555555',
  },
  choiceChipTextSelected: {
    fontFamily: fonts.medium,
    color: '#FA5A00',
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: fonts.regular,
    color: '#D93025',
  },
  // Age Scroll Wheel Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  wheelCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
  },
  wheelTitle: {
    fontSize: 18,
    fontFamily: fonts.medium,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
  },
  wheelContainer: {
    height: WHEEL_ITEM_HEIGHT * WHEEL_VISIBLE_ITEMS,
    overflow: 'hidden',
    position: 'relative',
  },
  wheelHighlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: WHEEL_ITEM_HEIGHT * Math.floor(WHEEL_VISIBLE_ITEMS / 2),
    height: WHEEL_ITEM_HEIGHT,
    borderRadius: 12,
    backgroundColor: '#FFF3EC',
    borderWidth: 1,
    borderColor: '#FA5A00',
  },
  wheelItem: {
    height: WHEEL_ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelItemText: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#888888',
  },
  wheelItemTextActive: {
    fontSize: 18,
    fontFamily: fonts.medium,
    color: '#FA5A00',
  },
  wheelActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  wheelCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelCancelText: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#333333',
  },
  wheelConfirmBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FA5A00',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelConfirmText: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
  },
  saveButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    marginTop: 12,
    marginBottom: 24,
    borderRadius: 18,
    backgroundColor: '#FA5A00', // Oranye yang sama dengan header halaman Profile
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: '#FFFFFF',
  },
});
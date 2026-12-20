// components/ingredients/IngredientForm.tsx
// Form tambah & edit bahan. `ingredient` kosong = tambah baru, terisi = edit.
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '@/shared/AppText';
import MiniCalendar from '@/shared/MiniCalendar';
import IngredientChip from '@/components/ingredients/IngredientChip';
import Ingredient, {
  INGREDIENT_CATEGORIES,
  INGREDIENT_UNITS,
  IngredientErrors,
  IngredientFormData,
  MAX_NAME_LENGTH,
} from '@/models/Ingredient';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import { colors, fonts } from '@/styles/global';

interface IngredientFormProps {
  ingredient: Ingredient | null;
  onBack: () => void;
  onSave: (ingredient: Ingredient) => Promise<void>; // Melempar error jika gagal disimpan
  onDelete: (ingredient: Ingredient) => void;
}

const PLACEHOLDER_COLOR = '#B5B5B5';

export default function IngredientForm({ ingredient, onBack, onSave, onDelete }: IngredientFormProps) {
  const [form, setForm] = useState<IngredientFormData>(() => ingredient?.toForm() ?? Ingredient.emptyForm());
  const [errors, setErrors] = useState<IngredientErrors>({});
  const [showCalendar, setShowCalendar] = useState(false);
  const [saving, setSaving] = useState(false);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const quantityY = useRef(0);
  const [quantityFocused, setQuantityFocused] = useState(false);
  const keyboardVisible = useKeyboardVisible();

  // Keyboard menutupi bagian bawah form, jadi kolom Quantity digeser ke atas
  useEffect(() => {
    if (keyboardVisible && quantityFocused) {
      scrollRef.current?.scrollTo({ y: quantityY.current, animated: true });
    }
  }, [keyboardVisible, quantityFocused]);

  const update = (changes: Partial<IngredientFormData>) => {
    setForm((prev) => ({ ...prev, ...changes }));
    setErrors((prev) => {
      const next = { ...prev };
      (Object.keys(changes) as (keyof IngredientFormData)[]).forEach((key) => delete next[key]);
      return next;
    });
  };

  const handleSave = async () => {
    if (saving) return;
    const result = Ingredient.fromForm(form, ingredient);
    if (result.errors) {
      setErrors(result.errors);
      if (result.errors.name || result.errors.category) scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    Keyboard.dismiss();
    setSaving(true);
    try {
      await onSave(result.ingredient);
    } catch {
      // Pesan error ditampilkan oleh pemanggil; form tetap terbuka
      setSaving(false);
    }
  };

  const toggleCalendar = () => {
    Keyboard.dismiss();
    setShowCalendar((prev) => !prev);
  };

  return (
    <>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12} activeOpacity={0.7} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={22} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.title}>{ingredient ? 'Edit Ingredients' : 'New Ingredients'}</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Ingredient Name</Text>
        <TextInput
          style={[styles.box, styles.input, !!errors.name && styles.boxError]}
          value={form.name}
          onChangeText={(name) => update({ name })}
          placeholder="fill here your ingredients.."
          placeholderTextColor={PLACEHOLDER_COLOR}
          maxLength={MAX_NAME_LENGTH}
          selectionColor={colors.primary}
          accessibilityLabel="Ingredient Name"
        />
        {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}

        <Text style={[styles.label, styles.nextLabel]}>Category</Text>
        <View style={styles.chips}>
          {INGREDIENT_CATEGORIES.map((item) => (
            <IngredientChip
              key={item}
              label={item}
              selected={form.category === item}
              onPress={() => update({ category: item })}
            />
          ))}
        </View>
        {errors.category ? <Text style={styles.error}>{errors.category}</Text> : null}

        <View
          style={styles.columns}
          onLayout={(e) => { quantityY.current = e.nativeEvent.layout.y; }}
        >
          <View style={styles.column}>
            <Text style={[styles.label, styles.nextLabel]}>Quantity</Text>
            <TextInput
              style={[styles.box, styles.input, !!errors.quantity && styles.boxError]}
              value={form.quantity}
              onChangeText={(quantity) => update({ quantity })}
              onFocus={() => setQuantityFocused(true)}
              onBlur={() => setQuantityFocused(false)}
              placeholder="0"
              placeholderTextColor={PLACEHOLDER_COLOR}
              keyboardType="decimal-pad"
              maxLength={9}
              selectionColor={colors.primary}
              accessibilityLabel="Quantity"
            />
            {errors.quantity ? <Text style={styles.error}>{errors.quantity}</Text> : null}
          </View>

          <View style={styles.column}>
            <Text style={[styles.label, styles.nextLabel]}>Unit</Text>
            <View style={[styles.box, styles.units, !!errors.unit && styles.boxError]}>
              {INGREDIENT_UNITS.map((unit) => {
                const selected = form.unit === unit;
                return (
                  <Pressable
                    key={unit}
                    style={[styles.unit, selected && styles.unitSelected]}
                    onPress={() => update({ unit })}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.unitText, selected && styles.unitTextSelected]}>{unit}</Text>
                  </Pressable>
                );
              })}
            </View>
            {errors.unit ? <Text style={styles.error}>{errors.unit}</Text> : null}
          </View>
        </View>

        <Text style={[styles.label, styles.nextLabel]}>Expiry date (optional)</Text>
        <View style={[styles.box, styles.dateBox]}>
          <Pressable style={styles.dateText} onPress={toggleCalendar} accessibilityRole="button">
            <Text style={[styles.inputText, !form.expiryDate && styles.placeholder]}>
              {form.expiryDate
                ? form.expiryDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                : 'select date'}
            </Text>
          </Pressable>
          {form.expiryDate ? (
            <TouchableOpacity
              onPress={() => update({ expiryDate: null })}
              hitSlop={8}
              accessibilityLabel="Clear expiry date"
            >
              <Ionicons name="close-circle" size={18} color={PLACEHOLDER_COLOR} />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity onPress={toggleCalendar} hitSlop={8} accessibilityLabel="Open calendar">
            <Ionicons name="calendar-outline" size={20} color="#1A1A1A" />
          </TouchableOpacity>
        </View>
        {showCalendar ? (
          <MiniCalendar
            value={form.expiryDate}
            onSelect={(expiryDate) => {
              update({ expiryDate });
              setShowCalendar(false);
            }}
          />
        ) : null}

        <View style={styles.footer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving} activeOpacity={0.8}>
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveText}>Save Ingredient</Text>}
          </TouchableOpacity>
          {ingredient ? (
            <TouchableOpacity onPress={() => onDelete(ingredient)} disabled={saving} hitSlop={8} activeOpacity={0.7}>
              <Text style={styles.deleteText}>Delete Ingredient</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  title: {
    fontSize: 20,
    fontFamily: fonts.medium,
    color: '#1A1A1A',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  label: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#1A1A1A',
    marginBottom: 8,
  },
  nextLabel: {
    marginTop: 16,
  },
  box: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FAFAFA',       // Sama dengan latar; hanya terlihat saat error
    backgroundColor: '#FAFAFA',
  },
  boxError: {
    borderColor: colors.alert,
  },
  input: {
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#1A1A1A',
  },
  inputText: {
    fontSize: 14,
    color: '#1A1A1A',
  },
  placeholder: {
    color: PLACEHOLDER_COLOR,
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: colors.alert,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 5,
    rowGap: 6,
  },
  columns: {
    flexDirection: 'row',
    gap: 16,
  },
  column: {
    flex: 1,
  },
  units: {
    flexDirection: 'row',
    padding: 5,
  },
  unit: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  unitSelected: {
    backgroundColor: colors.primary,
  },
  unitText: {
    fontSize: 14,
    color: '#1A1A1A',
  },
  unitTextSelected: {
    color: '#FFFFFF',
  },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 14,
  },
  dateText: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
    paddingLeft: 14,
  },
  footer: {
    marginTop: 'auto',            // Menempel di bawah jika form lebih pendek dari sheet
    paddingTop: 24,
    paddingBottom: 12,
    alignItems: 'center',
    gap: 14,
  },
  saveButton: {
    alignSelf: 'stretch',
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  saveText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
  },
  deleteText: {
    fontSize: 14,
    color: '#D00000',
    textDecorationLine: 'underline',
  },
});

// components/meals/EditMealSheet.tsx
// Pop up edit makanan yang sudah dicatat: nama, kalori, makro, dan waktu makan
import { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '@/shared/AppText';
import BottomSheet from '@/shared/BottomSheet';
import MealCategoryTabs from '@/components/log-food/MealCategoryTabs';
import { colors, fonts } from '@/styles/global';
import { MealEntry } from '@/types/meal';

interface EditMealFormProps {
  meal: MealEntry;
  onSave: (meal: MealEntry) => void;
  onDelete: (meal: MealEntry) => void;
}

interface EditMealSheetProps extends Omit<EditMealFormProps, 'meal'> {
  visible: boolean;
  meal: MealEntry | null;
  onClose: () => void;
}

type MacroKey = 'protein' | 'carbs' | 'fats';

const PLACEHOLDER_COLOR = '#B5B5B5';

const MACRO_FIELDS: { key: MacroKey; label: string }[] = [
  { key: 'protein', label: 'Protein (g)' },
  { key: 'carbs', label: 'Carbs (g)' },
  { key: 'fats', label: 'Fats (g)' },
];

// "12,5" -> 12.5
const parseNumber = (text: string) => Number(text.trim().replace(',', '.'));
const isValidAmount = (value: number) => Number.isFinite(value) && value >= 0;

function EditMealForm({ meal, onSave, onDelete }: EditMealFormProps) {
  const [name, setName] = useState(meal.name);
  const [calories, setCalories] = useState(String(meal.calories));
  const [macros, setMacros] = useState<Record<MacroKey, string>>({
    protein: String(meal.protein),
    carbs: String(meal.carbs),
    fats: String(meal.fats),
  });
  const [type, setType] = useState(meal.type);
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const trimmedName = name.trim();
    const parsedCalories = parseNumber(calories);
    // Kolom makro yang dikosongkan dianggap 0, sama seperti form tambah
    const protein = parseNumber(macros.protein);
    const carbs = parseNumber(macros.carbs);
    const fats = parseNumber(macros.fats);

    if (!trimmedName) {
      setError('Food name is required.');
      return;
    }
    if (!calories.trim() || !isValidAmount(parsedCalories)) {
      setError('Enter a valid calorie value.');
      return;
    }
    if (![protein, carbs, fats].every(isValidAmount)) {
      setError('Macros must be 0 or greater.');
      return;
    }
    onSave({
      ...meal,
      name: trimmedName,
      calories: Math.round(parsedCalories),
      protein,
      carbs,
      fats,
      type,
    });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.form}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Edit Meal</Text>

      <MealCategoryTabs selectedCategory={type} onSelectCategory={setType} />

      <Text style={styles.label}>Food Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        maxLength={150}
        onChangeText={(text) => { setName(text); setError(null); }}
        placeholder="Soto Ayam"
        placeholderTextColor={PLACEHOLDER_COLOR}
        selectionColor={colors.primary}
        accessibilityLabel="Food Name"
      />

      <Text style={[styles.label, styles.nextLabel]}>Calories (Kcal)</Text>
      <TextInput
        style={styles.input}
        value={calories}
        onChangeText={(text) => { setCalories(text); setError(null); }}
        placeholder="280"
        placeholderTextColor={PLACEHOLDER_COLOR}
        keyboardType="decimal-pad"
        maxLength={7}
        selectionColor={colors.primary}
        accessibilityLabel="Calories"
      />

      <View style={styles.macroRow}>
        {MACRO_FIELDS.map(({ key, label }) => (
          <View key={key} style={styles.macroField}>
            <Text style={styles.label} numberOfLines={1}>{label}</Text>
            <TextInput
              style={styles.input}
              value={macros[key]}
              onChangeText={(text) => {
                setMacros((prev) => ({ ...prev, [key]: text }));
                setError(null);
              }}
              placeholder="0"
              placeholderTextColor={PLACEHOLDER_COLOR}
              keyboardType="decimal-pad"
              maxLength={6}
              selectionColor={colors.primary}
              accessibilityLabel={label}
            />
          </View>
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.8}>
        <Text style={styles.saveText}>Save Changes</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(meal)}
        hitSlop={8}
        activeOpacity={0.7}
      >
        <Text style={styles.deleteText}>Delete Meal</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

export default function EditMealSheet({ visible, meal, onClose, ...formProps }: EditMealSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} heightRatio={0.75} swipeArea="handle">
      {/* key: form diisi ulang setiap kali makanan yang diedit berganti */}
      {meal ? <EditMealForm key={meal.id} meal={meal} {...formProps} /> : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: {
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    fontFamily: fonts.medium,
    color: '#1A1A1A',
    marginBottom: 16,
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
  macroRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  macroField: {
    flex: 1,
    minWidth: 0,
  },
  input: {
    height: 44,
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#1A1A1A',
  },
  error: {
    marginTop: 10,
    fontSize: 12,
    color: colors.alert,
  },
  saveButton: {
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.primary,
    marginTop: 28,
  },
  saveText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
  },
  deleteButton: {
    alignSelf: 'center',
    marginTop: 16,
  },
  deleteText: {
    fontSize: 14,
    color: '#D00000',
    textDecorationLine: 'underline',
  },
});

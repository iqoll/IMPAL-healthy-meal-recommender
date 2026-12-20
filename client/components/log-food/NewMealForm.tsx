import React, { Component } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MealType } from '@/types/meal';

const CATEGORY_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

export interface NewMealFormData {
  name: string;
  calories: number; // kalori per porsi
  portion: number;
  protein: number;
  carbs: number;
  fats: number;
  saveToMyMeals: boolean;
}

interface NewMealFormProps {
  selectedCategory: MealType;
  submitting?: boolean; // sedang menyimpan ke server
  onBack: () => void;
  onSubmit: (data: NewMealFormData) => void;
}

interface NewMealFormState {
  foodName: string;
  calories: string;
  portion: string;
  protein: string;
  carbs: string;
  fats: string;
  saveToMyMeals: boolean;
  errorMessage: string | null;
}

export default class NewMealForm extends Component<NewMealFormProps, NewMealFormState> {
  constructor(props: NewMealFormProps) {
    super(props);

    this.state = {
      foodName: '',
      calories: '',
      portion: '1',
      protein: '',
      carbs: '',
      fats: '',
      saveToMyMeals: true,
      errorMessage: null,
    };
  }

  private parseNumber(value: string): number {
    const cleaned = value.trim().replace(',', '.');
    return cleaned === '' ? NaN : Number(cleaned);
  }

  private parseOptionalMacro(value: string): number {
    const cleaned = value.trim().replace(',', '.');
    if (cleaned === '') return 0;
    return Number(cleaned);
  }

  handleToggleSave = () => {
    this.setState((prev) => ({ saveToMyMeals: !prev.saveToMyMeals }));
  };

  handleSubmit = () => {
    if (this.props.submitting) return;
    const { foodName, calories, portion, protein, carbs, fats, saveToMyMeals } =
      this.state;

    const trimmedName = foodName.trim();
    const parsedCalories = this.parseNumber(calories);
    const parsedPortion = this.parseNumber(portion);
    const parsedProtein = this.parseOptionalMacro(protein);
    const parsedCarbs = this.parseOptionalMacro(carbs);
    const parsedFats = this.parseOptionalMacro(fats);

    // Batas sama dengan server (routes/meals.ts)
    if (!trimmedName || trimmedName.length > 150) {
      this.setState({ errorMessage: 'Food name is required (max 150 characters).' });
      return;
    }

    if (!Number.isFinite(parsedCalories) || parsedCalories < 0 || parsedCalories > 5000) {
      this.setState({ errorMessage: 'Calories must be 0–5000 kcal per portion.' });
      return;
    }

    if (!Number.isFinite(parsedPortion) || parsedPortion < 0.1 || parsedPortion > 20) {
      this.setState({ errorMessage: 'Portion must be 0.1–20.' });
      return;
    }

    const macroValid = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1000;
    if (!macroValid(parsedProtein) || !macroValid(parsedCarbs) || !macroValid(parsedFats)) {
      this.setState({ errorMessage: 'Macros must be 0–1000 g.' });
      return;
    }

    this.setState({ errorMessage: null });

    this.props.onSubmit({
      name: trimmedName,
      calories: parsedCalories,
      portion: parsedPortion,
      protein: parsedProtein,
      carbs: parsedCarbs,
      fats: parsedFats,
      saveToMyMeals,
    });
  };

  render() {
    const { selectedCategory, submitting, onBack } = this.props;
    const {
      foodName,
      calories,
      portion,
      protein,
      carbs,
      fats,
      saveToMyMeals,
      errorMessage,
    } = this.state;

    const categoryLabel = CATEGORY_LABELS[selectedCategory];

    return (
      <View style={styles.container}>
        {/* Header: < New Meals */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.6}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color="#111111" />
          </TouchableOpacity>
          <Text style={styles.title}>New Meals</Text>
        </View>

        {/* Form Fields */}
        <ScrollView
          style={styles.formScroll}
          contentContainerStyle={styles.formContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Food Name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Food Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Soto Ayam"
              placeholderTextColor="#9CA3AF"
              value={foodName}
              maxLength={150}
              onChangeText={(text) =>
                this.setState({ foodName: text, errorMessage: null })
              }
            />
          </View>

          {/* Calories & Portion */}
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Calories</Text>
              <TextInput
                style={styles.input}
                placeholder="280"
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad"
                value={calories}
                onChangeText={(text) =>
                  this.setState({ calories: text, errorMessage: null })
                }
              />
            </View>

            <View style={styles.rowItem}>
              <Text style={styles.label}>Portion</Text>
              <TextInput
                style={styles.input}
                placeholder="1"
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad"
                value={portion}
                onChangeText={(text) =>
                  this.setState({ portion: text, errorMessage: null })
                }
              />
            </View>
          </View>

          {/* Protein, Carbs, Fats */}
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Protein (g)</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad"
                value={protein}
                onChangeText={(text) =>
                  this.setState({ protein: text, errorMessage: null })
                }
              />
            </View>

            <View style={styles.rowItem}>
              <Text style={styles.label}>Carbs (g)</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad"
                value={carbs}
                onChangeText={(text) =>
                  this.setState({ carbs: text, errorMessage: null })
                }
              />
            </View>

            <View style={styles.rowItem}>
              <Text style={styles.label}>Fats (g)</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad"
                value={fats}
                onChangeText={(text) =>
                  this.setState({ fats: text, errorMessage: null })
                }
              />
            </View>
          </View>

          {/* Checkbox: Save to my meals */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={this.handleToggleSave}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.checkbox,
                saveToMyMeals ? styles.checkboxChecked : styles.checkboxUnchecked,
              ]}
            >
              {saveToMyMeals && (
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              )}
            </View>
            <Text style={styles.checkboxLabel}>Save to my meals</Text>
          </TouchableOpacity>

          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
        </ScrollView>

        {/* Bottom Submit Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={this.handleSubmit}
            disabled={submitting}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>
              {submitting ? 'Saving...' : `Add to ${categoryLabel}`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    marginRight: 10,
    marginLeft: -4,
    padding: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111111',
  },
  formScroll: {
    flex: 1,
  },
  formContent: {
    paddingBottom: 16,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  rowItem: {
    flex: 1,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#111111',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F6F6F7',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111111',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: '#FA5A00',
    borderWidth: 1.5,
    borderColor: '#FA5A00',
  },
  checkboxUnchecked: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#111111',
  },
  errorText: {
    marginTop: 12,
    fontSize: 13,
    color: '#DC2626',
  },
  footer: {
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 20,
  },
  submitButton: {
    backgroundColor: '#FA5A00',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
import React, { Component } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface NutritionTargets {
  calories: number;
  protein: number; // gram
  carbs: number;   // gram
  fats: number;    // gram
}

type MacroKey = 'protein' | 'carbs' | 'fats';

const KCAL_PER_GRAM: Record<MacroKey, number> = {
  protein: 4,
  carbs: 4,
  fats: 9,
};

const DEFAULT_MACRO_RATIOS: Record<MacroKey, number> = {
  protein: 0.25,
  carbs: 0.45,
  fats: 0.3,
};

const MIN_CALORIES = 500;
const MAX_CALORIES = 10000;
const CALORIE_STEP = 50;
const MACRO_STEP = 5;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

interface EditCaloriesSheetProps {
  visible: boolean;
  initialTargets: NutritionTargets;
  onClose: () => void;
  // Simpan ke server. Jika gagal, lempar error: pop up tetap terbuka agar isian tidak hilang.
  onSave: (targets: NutritionTargets) => Promise<void>;
}

interface EditCaloriesSheetState extends NutritionTargets {
  saving: boolean;
}

export default class EditCaloriesSheet extends Component<
  EditCaloriesSheetProps,
  EditCaloriesSheetState
> {
  constructor(props: EditCaloriesSheetProps) {
    super(props);

    this.state = {
      calories: props.initialTargets.calories,
      protein: props.initialTargets.protein,
      carbs: props.initialTargets.carbs,
      fats: props.initialTargets.fats,
      saving: false,
    };
  }

  componentDidUpdate(prevProps: EditCaloriesSheetProps) {
    // Reset nilai form ke target tersimpan setiap kali pop-up dibuka ulang
    if (!prevProps.visible && this.props.visible) {
      this.setState({
        calories: this.props.initialTargets.calories,
        protein: this.props.initialTargets.protein,
        carbs: this.props.initialTargets.carbs,
        fats: this.props.initialTargets.fats,
      });
    }
  }

  handleAdjustCalories = (delta: number) => {
    this.setState((prev) => {
      const nextCalories = clamp(
        prev.calories + delta,
        MIN_CALORIES,
        MAX_CALORIES,
      );

      if (nextCalories === prev.calories) {
        return null;
      }

      const currentMacroCalories =
        prev.protein * KCAL_PER_GRAM.protein +
        prev.carbs * KCAL_PER_GRAM.carbs +
        prev.fats * KCAL_PER_GRAM.fats;

      const proteinRatio =
        currentMacroCalories > 0
          ? (prev.protein * KCAL_PER_GRAM.protein) / currentMacroCalories
          : DEFAULT_MACRO_RATIOS.protein;
      const carbsRatio =
        currentMacroCalories > 0
          ? (prev.carbs * KCAL_PER_GRAM.carbs) / currentMacroCalories
          : DEFAULT_MACRO_RATIOS.carbs;
      const fatsRatio =
        currentMacroCalories > 0
          ? (prev.fats * KCAL_PER_GRAM.fats) / currentMacroCalories
          : DEFAULT_MACRO_RATIOS.fats;

      return {
        calories: nextCalories,
        protein: Math.round((nextCalories * proteinRatio) / KCAL_PER_GRAM.protein),
        carbs: Math.round((nextCalories * carbsRatio) / KCAL_PER_GRAM.carbs),
        fats: Math.round((nextCalories * fatsRatio) / KCAL_PER_GRAM.fats),
      };
    });
  };

  handleAdjustMacro = (key: MacroKey, delta: number) => {
    this.setState((prev) => {
      const nextValue = prev[key] + delta;
      if (nextValue < 0) {
        return null;
      }

      const nextProtein = key === 'protein' ? nextValue : prev.protein;
      const nextCarbs = key === 'carbs' ? nextValue : prev.carbs;
      const nextFats = key === 'fats' ? nextValue : prev.fats;

      const nextCalories =
        nextProtein * KCAL_PER_GRAM.protein +
        nextCarbs * KCAL_PER_GRAM.carbs +
        nextFats * KCAL_PER_GRAM.fats;

      if (nextCalories < MIN_CALORIES || nextCalories > MAX_CALORIES) {
        return null;
      }

      return {
        calories: nextCalories,
        protein: nextProtein,
        carbs: nextCarbs,
        fats: nextFats,
      };
    });
  };

  handleSave = async () => {
    const { calories, protein, carbs, fats, saving } = this.state;
    if (saving) return;

    this.setState({ saving: true });
    try {
      await this.props.onSave({ calories, protein, carbs, fats });
      this.setState({ saving: false });
      this.props.onClose();
    } catch {
      this.setState({ saving: false }); // Pesan error ditampilkan oleh pemanggil (onSave)
    }
  };

  handleClose = () => {
    if (!this.state.saving) this.props.onClose();
  };

  private getMacroPercent(grams: number, key: MacroKey): number {
    const { calories } = this.state;
    if (calories <= 0) return 0;
    return Math.round(((grams * KCAL_PER_GRAM[key]) / calories) * 100);
  }

  private renderMacroRow(key: MacroKey, label: string, value: number) {
    const { calories } = this.state;
    const percent = this.getMacroPercent(value, key);
    const clampedPercent = clamp(percent, 0, 100);

    const canDecrease =
      value - MACRO_STEP >= 0 &&
      calories - MACRO_STEP * KCAL_PER_GRAM[key] >= MIN_CALORIES;
    const canIncrease =
      calories + MACRO_STEP * KCAL_PER_GRAM[key] <= MAX_CALORIES;

    return (
      <View key={key} style={styles.macroBlock}>
        <View style={styles.macroHeader}>
          <View style={styles.macroLabelGroup}>
            <Text style={styles.macroTitle}>{label}</Text>
            <Text style={styles.macroSubtitle}>{percent}% of calories</Text>
          </View>

          <View style={styles.macroControlGroup}>
            <TouchableOpacity
              style={[
                styles.smallCircleButton,
                !canDecrease && styles.buttonDisabled,
              ]}
              onPress={() => this.handleAdjustMacro(key, -MACRO_STEP)}
              disabled={!canDecrease}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="remove" size={14} color="#6B7280" />
            </TouchableOpacity>

            <Text style={styles.macroValueText}>{value} g</Text>

            <TouchableOpacity
              style={[
                styles.smallCircleButton,
                !canIncrease && styles.buttonDisabled,
              ]}
              onPress={() => this.handleAdjustMacro(key, MACRO_STEP)}
              disabled={!canIncrease}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="add" size={14} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { flex: clampedPercent }]} />
          <View style={{ flex: 100 - clampedPercent }} />
        </View>
      </View>
    );
  }

  render() {
    const { visible } = this.props;
    const { calories, protein, carbs, fats, saving } = this.state;

    const canDecreaseCalories = calories > MIN_CALORIES;
    const canIncreaseCalories = calories < MAX_CALORIES;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={this.handleClose}
      >
        <View style={styles.modalContainer}>
          <Pressable style={styles.backdrop} onPress={this.handleClose} />

          <View style={styles.sheetContainer}>
            {/* Drag Handle */}
            <View style={styles.handleWrapper}>
              <View style={styles.dragHandle} />
            </View>

            {/* Header */}
            <Text style={styles.title}>Edit Calories & Nutrients</Text>
            <Text style={styles.subtitle}>Set your daily calories and macros</Text>

            {/* Kartu Kalori Harian */}
            <View style={styles.calorieCard}>
              <TouchableOpacity
                style={[
                  styles.largeCircleButton,
                  !canDecreaseCalories && styles.buttonDisabled,
                ]}
                onPress={() => this.handleAdjustCalories(-CALORIE_STEP)}
                disabled={!canDecreaseCalories}
                activeOpacity={0.75}
              >
                <Ionicons name="remove" size={20} color="#1F2937" />
              </TouchableOpacity>

              <View style={styles.calorieCenter}>
                <Text style={styles.calorieValue}>{calories}</Text>
                <Text style={styles.calorieUnit}>kcal per day</Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.largeCircleButton,
                  !canIncreaseCalories && styles.buttonDisabled,
                ]}
                onPress={() => this.handleAdjustCalories(CALORIE_STEP)}
                disabled={!canIncreaseCalories}
                activeOpacity={0.75}
              >
                <Ionicons name="add" size={20} color="#1F2937" />
              </TouchableOpacity>
            </View>

            {/* Daftar Makro */}
            <View style={styles.macroList}>
              {this.renderMacroRow('protein', 'Protein', protein)}
              {this.renderMacroRow('carbs', 'Carbs', carbs)}
              {this.renderMacroRow('fats', 'Fats', fats)}
            </View>

            {/* Tombol Save */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.buttonDisabled]}
                onPress={this.handleSave}
                disabled={saving}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: Platform.OS === 'ios' ? 32 : 22,
  },
  handleWrapper: {
    alignItems: 'center',
    marginBottom: 20,
  },
  dragHandle: {
    width: 56,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D8D8D8',
  },
  title: {
    fontSize: 21,
    fontWeight: '700',
    color: '#111111',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 20,
  },
  calorieCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF5EE',
    borderWidth: 1,
    borderColor: '#FFD6BF',
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 26,
  },
  largeCircleButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calorieCenter: {
    alignItems: 'center',
  },
  calorieValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FA5A00',
    lineHeight: 38,
  },
  calorieUnit: {
    fontSize: 12.5,
    color: '#6B7280',
    marginTop: 2,
  },
  macroList: {
    gap: 20,
    marginBottom: 32,
  },
  macroBlock: {
    gap: 8,
  },
  macroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  macroLabelGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  macroTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111111',
  },
  macroSubtitle: {
    fontSize: 12,
    color: '#8E8E93',
  },
  macroControlGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smallCircleButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroValueText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#111111',
    minWidth: 48,
    textAlign: 'center',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  progressTrack: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFE6D6',
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FA5A00',
  },
  footer: {
    paddingTop: 4,
  },
  saveButton: {
    backgroundColor: '#FA5A00',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
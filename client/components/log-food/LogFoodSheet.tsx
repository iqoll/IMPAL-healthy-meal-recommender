import React, { Component } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MealInput, MealType } from '@/types/meal';
import { showError } from '@/utils/showMessage';
import MealCategoryTabs from './MealCategoryTabs';
import MealOptionCard, { SavedMealOption } from './MealOptionCard';
import NewMealForm, { NewMealFormData } from './NewMealForm';

const DEFAULT_MEALS: SavedMealOption[] = [
  { id: '1', name: 'Bakso', calories: 325, protein: 20, carbs: 30, fats: 12 },
  { id: '2', name: 'Ayam Lalapan', calories: 325, protein: 30, carbs: 8, fats: 19 },
  { id: '3', name: 'Nasi Goreng', calories: 615, protein: 18, carbs: 80, fats: 24 },
];

type SheetMode = 'list' | 'new';

// Makro untuk sejumlah porsi, dibulatkan 1 desimal
const scaleMacro = (gramsPerPortion: number, portion: number) =>
  Math.round(gramsPerPortion * portion * 10) / 10;

interface LogFoodSheetProps {
  visible: boolean;
  onClose: () => void;
  meals?: SavedMealOption[];
  initialCategory?: MealType;
  onLogMeal?: (meal: MealInput) => void | Promise<void>; // Sheet tetap terbuka jika gagal (throw)
  onSaveToMyMeals?: (meal: SavedMealOption) => void;
  onSubmitNewMeal?: (data: NewMealFormData, category: MealType) => void;
}

interface LogFoodSheetState {
  selectedCategory: MealType;
  mode: SheetMode;
  savedMeals: SavedMealOption[];
}

export default class LogFoodSheet extends Component<LogFoodSheetProps, LogFoodSheetState> {
  private isLogging = false; // Cegah makanan tercatat dua kali karena tombol ter-tap berulang

  constructor(props: LogFoodSheetProps) {
    super(props);

    this.state = {
      selectedCategory: props.initialCategory || 'breakfast',
      mode: 'list',
      savedMeals: props.meals || DEFAULT_MEALS,
    };
  }

  componentDidUpdate(prevProps: LogFoodSheetProps) {
    if (!prevProps.visible && this.props.visible) {
      const { initialCategory } = this.props;

      if (initialCategory) {
        this.setState({
          mode: 'list',
          selectedCategory: initialCategory,
        });
      } else {
        this.setState({ mode: 'list' });
      }
    }

    if (prevProps.meals !== this.props.meals && this.props.meals) {
      this.setState({ savedMeals: this.props.meals });
    }
  }

  handleClose = () => {
    this.setState({ mode: 'list' });
    this.props.onClose();
  };

  handleSelectCategory = (category: MealType) => {
    this.setState({ selectedCategory: category });
  };

  // Simpan makanan; true jika berhasil
  private logMeal = async (meal: MealInput): Promise<boolean> => {
    if (this.isLogging) return false;
    this.isLogging = true;
    try {
      await this.props.onLogMeal?.(meal);
      return true;
    } catch (error) {
      showError('Failed to log meal', error);
      return false;
    } finally {
      this.isLogging = false;
    }
  };

  handleAddMeal = async ({ name, calories, protein, carbs, fats }: SavedMealOption) => {
    const type = this.state.selectedCategory;
    if (await this.logMeal({ name, calories, protein, carbs, fats, type })) this.handleClose();
  };

  handleOpenNewMealForm = () => {
    this.setState({ mode: 'new' });
  };

  handleBackToList = () => {
    this.setState({ mode: 'list' });
  };

  handleSubmitNewMeal = async (data: NewMealFormData) => {
    const { onSaveToMyMeals, onSubmitNewMeal } = this.props;
    const { selectedCategory } = this.state;

    const logged = await this.logMeal({
      name: data.name,
      calories: Math.round(data.calories * data.portion),
      protein: scaleMacro(data.protein, data.portion),
      carbs: scaleMacro(data.carbs, data.portion),
      fats: scaleMacro(data.fats, data.portion),
      type: selectedCategory,
    });
    if (!logged) return;

    if (data.saveToMyMeals) {
      const newSavedOption: SavedMealOption = {
        id: `custom-${Date.now()}`,
        name: data.name,
        calories: data.calories, // disimpan per porsi untuk "My meals"
        protein: data.protein,
        carbs: data.carbs,
        fats: data.fats,
      };
      this.setState((prev) => ({ savedMeals: [newSavedOption, ...prev.savedMeals] }));
      onSaveToMyMeals?.(newSavedOption);
    }

    onSubmitNewMeal?.(data, selectedCategory);
    this.handleClose();
  };

  renderListView() {
    const { selectedCategory, savedMeals } = this.state;

    return (
      <>
        <Text style={styles.title}>Log Food</Text>

        <MealCategoryTabs
          selectedCategory={selectedCategory}
          onSelectCategory={this.handleSelectCategory}
        />

        <TouchableOpacity
          style={styles.addNewButton}
          onPress={this.handleOpenNewMealForm}
          activeOpacity={0.75}
        >
          <Ionicons name="add" size={20} color="#FA5A00" />
          <Text style={styles.addNewText}>Add new meals</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>My meals</Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        >
          {savedMeals.map((meal) => (
            <MealOptionCard
              key={meal.id}
              meal={meal}
              onAddMeal={this.handleAddMeal}
            />
          ))}
        </ScrollView>
      </>
    );
  }

  render() {
    const { visible } = this.props;
    const { mode, selectedCategory } = this.state;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={this.handleClose}
      >
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable style={styles.backdrop} onPress={this.handleClose} />

          <View style={styles.sheetContainer}>
            <View style={styles.handleWrapper}>
              <View style={styles.dragHandle} />
            </View>

            {mode === 'list' ? (
              this.renderListView()
            ) : (
              <NewMealForm
                selectedCategory={selectedCategory}
                onBack={this.handleBackToList}
                onSubmit={this.handleSubmitNewMeal}
              />
            )}
          </View>
        </KeyboardAvoidingView>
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
    height: '86%',
    paddingHorizontal: 22,
    paddingTop: 14,
  },
  handleWrapper: {
    alignItems: 'center',
    marginBottom: 22,
  },
  dragHandle: {
    width: 56,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D8D8D8',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111111',
    marginBottom: 16,
  },
  addNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 22,
  },
  addNewText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FA5A00',
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111111',
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 28,
  },
});
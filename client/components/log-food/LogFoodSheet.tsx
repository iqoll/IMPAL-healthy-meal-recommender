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
import { MealEntry, MealType } from '@/types/meal';
import MealCategoryTabs from './MealCategoryTabs';
import MealOptionCard, { SavedMealOption } from './MealOptionCard';
import NewMealForm, { NewMealFormData } from './NewMealForm';

const DEFAULT_MEALS: SavedMealOption[] = [
  { id: '1', name: 'Bakso', calories: 325 },
  { id: '2', name: 'Ayam Lalapan', calories: 325 },
  { id: '3', name: 'Nasi Goreng', calories: 615 },
];

type SheetMode = 'list' | 'new';

interface LogFoodSheetProps {
  visible: boolean;
  onClose: () => void;
  meals?: SavedMealOption[];
  initialCategory?: MealType;
  onLogMeal?: (meal: MealEntry) => void;
  onSaveToMyMeals?: (meal: SavedMealOption) => void;
  onSubmitNewMeal?: (data: NewMealFormData, category: MealType) => void;
}

interface LogFoodSheetState {
  selectedCategory: MealType;
  mode: SheetMode;
  savedMeals: SavedMealOption[];
}

export default class LogFoodSheet extends Component<LogFoodSheetProps, LogFoodSheetState> {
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

  handleAddMeal = (meal: SavedMealOption) => {
    const { onLogMeal } = this.props;
    const { selectedCategory } = this.state;

    if (onLogMeal) {
      onLogMeal({
        id: `${meal.id}-${Date.now()}`,
        name: meal.name,
        calories: meal.calories,
        type: selectedCategory,
      });
    }

    this.handleClose();
  };

  handleOpenNewMealForm = () => {
    this.setState({ mode: 'new' });
  };

  handleBackToList = () => {
    this.setState({ mode: 'list' });
  };

  handleSubmitNewMeal = (data: NewMealFormData) => {
    const { onLogMeal, onSaveToMyMeals, onSubmitNewMeal } = this.props;
    const { selectedCategory } = this.state;

    const timestamp = Date.now();
    const totalCalories = Math.round(data.calories * data.portion);

    if (data.saveToMyMeals) {
      const newSavedOption: SavedMealOption = {
        id: `custom-${timestamp}`,
        name: data.name,
        calories: data.calories, // disimpan per porsi untuk "My meals"
      };

      this.setState((prev) => ({
        savedMeals: [newSavedOption, ...prev.savedMeals],
      }));

      if (onSaveToMyMeals) {
        onSaveToMyMeals(newSavedOption);
      }
    }

    if (onSubmitNewMeal) {
      onSubmitNewMeal(data, selectedCategory);
    }

    if (onLogMeal) {
      onLogMeal({
        id: `new-${timestamp}`,
        name: data.name,
        calories: totalCalories,
        type: selectedCategory,
      });
    }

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
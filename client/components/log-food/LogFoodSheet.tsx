import React, { Component } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MealEntry, MealType } from '@/types/meal';
import MealCategoryTabs from './MealCategoryTabs';
import MealOptionCard, { SavedMealOption } from './MealOptionCard';

const DEFAULT_MEALS: SavedMealOption[] = [
  { id: '1', name: 'Bakso', calories: 325 },
  { id: '2', name: 'Ayam Lalapan', calories: 325 },
  { id: '3', name: 'Nasi Goreng', calories: 615 },
];

interface LogFoodSheetProps {
  visible: boolean;
  onClose: () => void;
  meals?: SavedMealOption[];
  initialCategory?: MealType;
  onLogMeal?: (meal: MealEntry) => void;
  onPressAddNewMeal?: (selectedCategory: MealType) => void;
}

interface LogFoodSheetState {
  selectedCategory: MealType;
}

export default class LogFoodSheet extends Component<LogFoodSheetProps, LogFoodSheetState> {
  constructor(props: LogFoodSheetProps) {
    super(props);

    this.state = {
      selectedCategory: props.initialCategory || 'breakfast',
    };
  }

  handleSelectCategory = (category: MealType) => {
    this.setState({ selectedCategory: category });
  };

  handleAddMeal = (meal: SavedMealOption) => {
    const { onLogMeal, onClose } = this.props;
    const { selectedCategory } = this.state;

    if (onLogMeal) {
      onLogMeal({
        id: `${meal.id}-${Date.now()}`,
        name: meal.name,
        calories: meal.calories,
        type: selectedCategory,
      });
    }

    onClose();
  };

  handleAddNewMealPress = () => {
    const { onPressAddNewMeal } = this.props;
    const { selectedCategory } = this.state;

    if (onPressAddNewMeal) {
      onPressAddNewMeal(selectedCategory);
    }
  };

  render() {
    const { visible, onClose, meals = DEFAULT_MEALS } = this.props;
    const { selectedCategory } = this.state;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <View style={styles.sheetContainer}>
                <View style={styles.handleWrapper}>
                  <View style={styles.dragHandle} />
                </View>

                <Text style={styles.title}>Log Food</Text>

                <MealCategoryTabs
                  selectedCategory={selectedCategory}
                  onSelectCategory={this.handleSelectCategory}
                />

                <TouchableOpacity
                  style={styles.addNewButton}
                  onPress={this.handleAddNewMealPress}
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
                  {meals.map((meal) => (
                    <MealOptionCard
                      key={meal.id}
                      meal={meal}
                      onAddMeal={this.handleAddMeal}
                    />
                  ))}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  }
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'flex-end',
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
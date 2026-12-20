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
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MealType } from '@/types/meal';
import MealCategoryTabs from './MealCategoryTabs';
import MealOptionCard, { SavedMealOption } from './MealOptionCard';
import NewMealForm, { NewMealFormData } from './NewMealForm';

type SheetMode = 'list' | 'new';

interface LogFoodSheetProps {
  visible: boolean;
  onClose: () => void;
  meals: SavedMealOption[];  // daftar "My meals" dari server
  mealsLoading?: boolean;
  mealsError?: string | null;
  initialCategory?: MealType;
  // Disimpan ke server oleh parent. Throw error jika gagal -> pop up tetap terbuka.
  onAddSavedMeal: (meal: SavedMealOption, category: MealType) => Promise<void>;
  onSubmitNewMeal: (data: NewMealFormData, category: MealType) => Promise<void>;
}

interface LogFoodSheetState {
  selectedCategory: MealType;
  mode: SheetMode;
  submitting: boolean;
}

export default class LogFoodSheet extends Component<LogFoodSheetProps, LogFoodSheetState> {
  constructor(props: LogFoodSheetProps) {
    super(props);

    this.state = {
      selectedCategory: props.initialCategory || 'breakfast',
      mode: 'list',
      submitting: false,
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
  }

  handleClose = () => {
    if (this.state.submitting) return;
    this.setState({ mode: 'list' });
    this.props.onClose();
  };

  // Jalankan simpan ke server; berhasil -> tutup, gagal -> tetap terbuka (pesan error dari parent)
  private async submit(save: () => Promise<void>) {
    if (this.state.submitting) return;
    this.setState({ submitting: true });
    try {
      await save();
      this.setState({ submitting: false, mode: 'list' });
      this.props.onClose();
    } catch {
      this.setState({ submitting: false });
    }
  }

  handleSelectCategory = (category: MealType) => {
    this.setState({ selectedCategory: category });
  };

  handleAddMeal = (meal: SavedMealOption) => {
    const { selectedCategory } = this.state;
    this.submit(() => this.props.onAddSavedMeal(meal, selectedCategory));
  };

  handleOpenNewMealForm = () => {
    this.setState({ mode: 'new' });
  };

  handleBackToList = () => {
    this.setState({ mode: 'list' });
  };

  handleSubmitNewMeal = (data: NewMealFormData) => {
    const { selectedCategory } = this.state;
    this.submit(() => this.props.onSubmitNewMeal(data, selectedCategory));
  };

  renderSavedMeals() {
    const { meals, mealsLoading, mealsError } = this.props;
    const { submitting } = this.state;

    if (mealsLoading && meals.length === 0) {
      return <ActivityIndicator style={styles.stateBox} color="#FA5A00" />;
    }
    if (mealsError && meals.length === 0) {
      return <Text style={[styles.stateBox, styles.stateText]}>{mealsError}</Text>;
    }
    if (meals.length === 0) {
      return (
        <Text style={[styles.stateBox, styles.stateText]}>
          No saved meals yet. Add a new meal and tick &quot;Save to my meals&quot;.
        </Text>
      );
    }
    return meals.map((meal) => (
      <MealOptionCard key={meal.id} meal={meal} disabled={submitting} onAddMeal={this.handleAddMeal} />
    ));
  }

  renderListView() {
    const { selectedCategory } = this.state;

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
          {this.renderSavedMeals()}
        </ScrollView>
      </>
    );
  }

  render() {
    const { visible } = this.props;
    const { mode, selectedCategory, submitting } = this.state;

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
                submitting={submitting}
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
  stateBox: {
    marginTop: 24,
  },
  stateText: {
    fontSize: 13.5,
    color: '#8E8E93',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
});
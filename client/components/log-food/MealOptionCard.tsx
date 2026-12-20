import React, { Component } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface SavedMealOption {
  id: string;
  name: string;
  calories: number;
}

interface MealOptionCardProps {
  meal: SavedMealOption;
  disabled?: boolean; // saat sedang menyimpan, agar tidak tercatat dua kali
  onAddMeal: (meal: SavedMealOption) => void;
}

export default class MealOptionCard extends Component<MealOptionCardProps> {
  render() {
    const { meal, disabled, onAddMeal } = this.props;

    return (
      <View style={styles.card}>
        <View style={styles.infoContainer}>
          <Text style={styles.mealName}>{meal.name}</Text>
          <Text style={styles.mealCalories}>{meal.calories} Kcal / Portion</Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => onAddMeal(meal)}
          disabled={disabled}
          activeOpacity={0.6}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="add" size={22} color="#1E1E1E" />
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F6F6F7',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  infoContainer: {
    flex: 1,
    paddingRight: 12,
  },
  mealName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111111',
    marginBottom: 4,
  },
  mealCalories: {
    fontSize: 12.5,
    color: '#8E8E93',
  },
  addButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
import React, { Component } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MealType } from '@/types/meal';

const CATEGORIES: { type: MealType; label: string }[] = [
  { type: 'breakfast', label: 'Breakfast' },
  { type: 'lunch', label: 'Lunch' },
  { type: 'dinner', label: 'Dinner' },
  { type: 'snack', label: 'Snack' },
];

interface MealCategoryTabsProps {
  selectedCategory: MealType;
  onSelectCategory: (category: MealType) => void;
}

export default class MealCategoryTabs extends Component<MealCategoryTabsProps> {
  render() {
    const { selectedCategory, onSelectCategory } = this.props;

    return (
      <View style={styles.container}>
        {CATEGORIES.map((item) => {
          const isActive = item.type === selectedCategory;

          return (
            <TouchableOpacity
              key={item.type}
              style={[styles.pill, isActive ? styles.pillActive : styles.pillInactive]}
              onPress={() => onSelectCategory(item.type)}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.pillText,
                  isActive ? styles.pillTextActive : styles.pillTextInactive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pill: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillActive: {
    backgroundColor: '#FA5A00',
    borderColor: '#FA5A00',
  },
  pillInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  pillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  pillTextInactive: {
    color: '#1E1E1E',
  },
});
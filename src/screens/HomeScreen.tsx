import React from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import MealListItem from '../components/MealListItem';
import PrimaryButton from '../components/PrimaryButton';
import type { Meal } from '../types/meal';

interface HomeScreenProps {
  meals: Meal[];
  onSelectMeal: (mealId: string) => void;
  onAddMeal: () => void;
}

export default function HomeScreen({ meals, onSelectMeal, onAddMeal }: HomeScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>Nova</Text>
        <Text style={styles.subtitle}>Your meal carb history</Text>
      </View>

      {meals.length === 0 ? (
        <EmptyState
          title="No meals yet"
          subtitle="Photograph a meal to get a carb estimate from Claude."
        />
      ) : (
        <FlatList
          data={meals}
          keyExtractor={(meal) => meal.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <MealListItem meal={item} onPress={() => onSelectMeal(item.id)} />
          )}
        />
      )}

      <View style={styles.footer}>
        <PrimaryButton label="Photograph a meal" onPress={onAddMeal} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F0',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B6B6E',
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  separator: {
    height: 10,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E0E0E0',
  },
});

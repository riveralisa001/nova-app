import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import CaptureScreen from './src/screens/CaptureScreen';
import HomeScreen from './src/screens/HomeScreen';
import MealDetailScreen from './src/screens/MealDetailScreen';
import { addMeal, deleteMeal, loadMeals, recordCorrection } from './src/services/mealStore';
import type { Meal } from './src/types/meal';

type Route = { name: 'home' } | { name: 'capture' } | { name: 'detail'; mealId: string };

export default function App() {
  const [meals, setMeals] = useState<Meal[] | null>(null);
  const [route, setRoute] = useState<Route>({ name: 'home' });

  useEffect(() => {
    loadMeals().then(setMeals);
  }, []);

  if (meals === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2F6F4E" />
        <StatusBar style="auto" />
      </View>
    );
  }

  async function handleAnalyzed(meal: Meal) {
    const updated = await addMeal(meal);
    setMeals(updated);
    setRoute({ name: 'detail', mealId: meal.id });
  }

  async function handleSaveCorrection(mealId: string, correctedCarbsGrams: number, note: string | null) {
    const updated = await recordCorrection(mealId, {
      correctedCarbsGrams,
      note,
      correctedAt: new Date().toISOString(),
    });
    setMeals(updated);
  }

  async function handleDeleteMeal(mealId: string) {
    const updated = await deleteMeal(mealId);
    setMeals(updated);
    setRoute({ name: 'home' });
  }

  return (
    <View style={styles.root}>
      {route.name === 'home' && (
        <HomeScreen
          meals={meals}
          onSelectMeal={(mealId) => setRoute({ name: 'detail', mealId })}
          onAddMeal={() => setRoute({ name: 'capture' })}
        />
      )}

      {route.name === 'capture' && (
        <CaptureScreen
          pastMeals={meals}
          onAnalyzed={handleAnalyzed}
          onCancel={() => setRoute({ name: 'home' })}
        />
      )}

      {route.name === 'detail' &&
        (() => {
          const meal = meals.find((candidate) => candidate.id === route.mealId);
          if (!meal) {
            setRoute({ name: 'home' });
            return null;
          }
          return (
            <MealDetailScreen
              meal={meal}
              onSaveCorrection={handleSaveCorrection}
              onDelete={handleDeleteMeal}
              onBack={() => setRoute({ name: 'home' })}
            />
          );
        })()}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F0',
  },
});

import AsyncStorage from '@react-native-async-storage/async-storage';

import { MEALS_STORAGE_KEY } from '../constants/config';
import type { Correction, Meal } from '../types/meal';

export async function loadMeals(): Promise<Meal[]> {
  const raw = await AsyncStorage.getItem(MEALS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Meal[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveMeals(meals: Meal[]): Promise<void> {
  await AsyncStorage.setItem(MEALS_STORAGE_KEY, JSON.stringify(meals));
}

/** Prepends a new meal to storage and returns the updated list. */
export async function addMeal(meal: Meal): Promise<Meal[]> {
  const meals = await loadMeals();
  const updated = [meal, ...meals];
  await saveMeals(updated);
  return updated;
}

/** Records (or replaces) the user's correction for a meal and returns the updated list. */
export async function recordCorrection(
  mealId: string,
  correction: Correction,
): Promise<Meal[]> {
  const meals = await loadMeals();
  const updated = meals.map((meal) =>
    meal.id === mealId ? { ...meal, correction } : meal,
  );
  await saveMeals(updated);
  return updated;
}

export async function deleteMeal(mealId: string): Promise<Meal[]> {
  const meals = await loadMeals();
  const updated = meals.filter((meal) => meal.id !== mealId);
  await saveMeals(updated);
  return updated;
}

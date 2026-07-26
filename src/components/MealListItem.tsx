import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { finalCarbsGrams, type Meal } from '../types/meal';

interface MealListItemProps {
  meal: Meal;
  onPress: () => void;
}

export default function MealListItem({ meal, onPress }: MealListItemProps) {
  const topItems = meal.estimate.items.slice(0, 3).map((item) => item.name);
  const subtitle = topItems.length > 0 ? topItems.join(', ') : 'Meal';
  const createdAt = new Date(meal.createdAt);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Image source={{ uri: meal.photoUri }} style={styles.thumbnail} contentFit="cover" />
      <View style={styles.textGroup}>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
        <Text style={styles.timestamp}>
          {createdAt.toLocaleDateString()} · {createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      <View style={styles.carbsGroup}>
        <Text style={styles.carbsValue}>{Math.round(finalCarbsGrams(meal))}g</Text>
        {meal.correction && <Text style={styles.correctedTag}>corrected</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    gap: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#EDEDED',
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  timestamp: {
    fontSize: 12,
    color: '#8A8A8E',
  },
  carbsGroup: {
    alignItems: 'flex-end',
    gap: 2,
  },
  carbsValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2F6F4E',
  },
  correctedTag: {
    fontSize: 10,
    color: '#8A8A8E',
    textTransform: 'uppercase',
  },
});

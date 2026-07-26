import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import CarbEstimateCard from '../components/CarbEstimateCard';
import CorrectionForm from '../components/CorrectionForm';
import PrimaryButton from '../components/PrimaryButton';
import { finalCarbsGrams, type Meal } from '../types/meal';

interface MealDetailScreenProps {
  meal: Meal;
  onSaveCorrection: (mealId: string, correctedCarbsGrams: number, note: string | null) => void;
  onDelete: (mealId: string) => void;
  onBack: () => void;
}

export default function MealDetailScreen({ meal, onSaveCorrection, onDelete, onBack }: MealDetailScreenProps) {
  const [isCorrecting, setIsCorrecting] = useState(false);

  function confirmDelete() {
    Alert.alert('Delete meal?', 'This removes it from your history.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(meal.id) },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <PrimaryButton label="← Back" variant="outline" onPress={onBack} />

        <Image source={{ uri: meal.photoUri }} style={styles.photo} contentFit="cover" />

        <CarbEstimateCard estimate={meal.estimate} displayedCarbsGrams={finalCarbsGrams(meal)} />

        {isCorrecting ? (
          <CorrectionForm
            initialCarbsGrams={finalCarbsGrams(meal)}
            onCancel={() => setIsCorrecting(false)}
            onSubmit={(correctedCarbsGrams, note) => {
              onSaveCorrection(meal.id, correctedCarbsGrams, note);
              setIsCorrecting(false);
            }}
          />
        ) : (
          <View style={styles.actions}>
            <PrimaryButton
              label={meal.correction ? 'Edit correction' : "That's not quite right"}
              variant="outline"
              onPress={() => setIsCorrecting(true)}
            />
            <PrimaryButton label="Delete meal" variant="danger" onPress={confirmDelete} />
          </View>
        )}

        <Text style={styles.helperText}>
          Corrections help Nova calibrate future estimates for similar meals — Claude sees your recent
          corrections the next time it analyzes a photo.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F0',
  },
  content: {
    padding: 20,
    gap: 14,
  },
  photo: {
    width: '100%',
    height: 260,
    borderRadius: 16,
    backgroundColor: '#EDEDED',
  },
  actions: {
    gap: 10,
  },
  helperText: {
    fontSize: 12,
    color: '#8A8A8E',
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});

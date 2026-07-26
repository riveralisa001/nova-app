import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import { analyzeMealPhoto, ClaudeAnalysisError } from '../services/claudeService';
import { buildCorrectionContext } from '../utils/correctionContext';
import { prepareMealPhoto } from '../utils/image';
import type { Meal } from '../types/meal';

interface CaptureScreenProps {
  pastMeals: Meal[];
  onAnalyzed: (meal: Meal) => void;
  onCancel: () => void;
}

export default function CaptureScreen({ pastMeals, onAnalyzed, onCancel }: CaptureScreenProps) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  async function pickFromCamera() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera access needed', 'Enable camera access for Nova in Settings to photograph meals.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function pickFromLibrary() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo access needed', 'Enable photo library access for Nova in Settings to choose a meal photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleAnalyze() {
    if (!photoUri) return;
    setIsAnalyzing(true);
    try {
      const prepared = await prepareMealPhoto(photoUri);
      const estimate = await analyzeMealPhoto({
        base64Image: prepared.base64,
        mediaType: prepared.mediaType,
        correctionContext: buildCorrectionContext(pastMeals),
      });

      const meal: Meal = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        photoUri: prepared.uri,
        createdAt: new Date().toISOString(),
        estimate,
        correction: null,
      };

      onAnalyzed(meal);
    } catch (error) {
      const message =
        error instanceof ClaudeAnalysisError ? error.message : 'Something went wrong analyzing this photo.';
      Alert.alert('Analysis failed', message);
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>{photoUri ? 'Review photo' : 'Photograph your meal'}</Text>
      </View>

      <View style={styles.body}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.preview} contentFit="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Take a photo or choose one from your library.</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        {photoUri ? (
          <>
            <PrimaryButton label="Analyze meal" onPress={handleAnalyze} loading={isAnalyzing} />
            <PrimaryButton
              label="Retake"
              variant="outline"
              disabled={isAnalyzing}
              onPress={() => setPhotoUri(null)}
            />
          </>
        ) : (
          <>
            <PrimaryButton label="Take photo" onPress={pickFromCamera} />
            <PrimaryButton label="Choose from library" variant="outline" onPress={pickFromLibrary} />
          </>
        )}
        <PrimaryButton label="Cancel" variant="outline" disabled={isAnalyzing} onPress={onCancel} />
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
    fontSize: 22,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  preview: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#EDEDED',
  },
  placeholder: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#EDEDED',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  placeholderText: {
    fontSize: 14,
    color: '#6B6B6E',
    textAlign: 'center',
  },
  actions: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 10,
  },
});

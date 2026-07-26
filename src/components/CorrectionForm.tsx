import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import PrimaryButton from './PrimaryButton';

interface CorrectionFormProps {
  initialCarbsGrams: number;
  onSubmit: (correctedCarbsGrams: number, note: string | null) => void;
  onCancel: () => void;
}

export default function CorrectionForm({ initialCarbsGrams, onSubmit, onCancel }: CorrectionFormProps) {
  const [carbsText, setCarbsText] = useState(String(Math.round(initialCarbsGrams)));
  const [note, setNote] = useState('');

  const parsedCarbs = Number(carbsText);
  const isValid = carbsText.trim().length > 0 && Number.isFinite(parsedCarbs) && parsedCarbs >= 0;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Actual carbs (grams)</Text>
      <TextInput
        style={styles.input}
        value={carbsText}
        onChangeText={setCarbsText}
        keyboardType="numeric"
        placeholder="e.g. 45"
      />

      <Text style={styles.label}>What did Claude get wrong? (optional)</Text>
      <TextInput
        style={[styles.input, styles.noteInput]}
        value={note}
        onChangeText={setNote}
        placeholder="e.g. It's a large portion, not medium"
        multiline
      />

      <View style={styles.buttonRow}>
        <View style={styles.buttonHalf}>
          <PrimaryButton label="Cancel" variant="outline" onPress={onCancel} />
        </View>
        <View style={styles.buttonHalf}>
          <PrimaryButton
            label="Save correction"
            disabled={!isValid}
            onPress={() => onSubmit(parsedCarbs, note.trim().length > 0 ? note.trim() : null)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D8D8DC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  noteInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  buttonHalf: {
    flex: 1,
  },
});

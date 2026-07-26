import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { CarbEstimate } from '../types/meal';

const CONFIDENCE_COLORS: Record<CarbEstimate['confidence'], string> = {
  high: '#2F6F4E',
  medium: '#B08900',
  low: '#B3261E',
};

interface CarbEstimateCardProps {
  estimate: CarbEstimate;
  /** When set (a user correction exists), shown instead of / alongside the raw AI total. */
  displayedCarbsGrams?: number;
}

export default function CarbEstimateCard({ estimate, displayedCarbsGrams }: CarbEstimateCardProps) {
  const showingCorrection =
    displayedCarbsGrams !== undefined && displayedCarbsGrams !== estimate.totalCarbsGrams;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.totalCarbs}>
          {Math.round(displayedCarbsGrams ?? estimate.totalCarbsGrams)}g carbs
        </Text>
        <View style={[styles.confidencePill, { borderColor: CONFIDENCE_COLORS[estimate.confidence] }]}>
          <Text style={[styles.confidenceText, { color: CONFIDENCE_COLORS[estimate.confidence] }]}>
            {estimate.confidence} confidence
          </Text>
        </View>
      </View>

      {showingCorrection && (
        <Text style={styles.originalEstimate}>
          Claude's original estimate: {Math.round(estimate.totalCarbsGrams)}g
        </Text>
      )}

      {estimate.items.length > 0 && (
        <View style={styles.itemsList}>
          {estimate.items.map((item, index) => (
            <View key={`${item.name}-${index}`} style={styles.itemRow}>
              <View style={styles.itemTextGroup}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPortion}>{item.portionDescription}</Text>
              </View>
              <Text style={styles.itemCarbs}>{Math.round(item.estimatedCarbsGrams)}g</Text>
            </View>
          ))}
        </View>
      )}

      {estimate.notes && <Text style={styles.notes}>{estimate.notes}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalCarbs: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  confidencePill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  originalEstimate: {
    fontSize: 13,
    color: '#6B6B6E',
    fontStyle: 'italic',
  },
  itemsList: {
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemTextGroup: {
    flex: 1,
    paddingRight: 12,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  itemPortion: {
    fontSize: 13,
    color: '#6B6B6E',
  },
  itemCarbs: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  notes: {
    fontSize: 13,
    color: '#6B6B6E',
    paddingTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5E5',
  },
});

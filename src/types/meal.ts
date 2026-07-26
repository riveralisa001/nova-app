export type ConfidenceLevel = 'low' | 'medium' | 'high';

export interface FoodItemEstimate {
  name: string;
  portionDescription: string;
  estimatedCarbsGrams: number;
}

export interface CarbEstimate {
  totalCarbsGrams: number;
  confidence: ConfidenceLevel;
  items: FoodItemEstimate[];
  notes: string | null;
}

export interface Correction {
  correctedCarbsGrams: number;
  note: string | null;
  correctedAt: string;
}

export interface Meal {
  id: string;
  photoUri: string;
  createdAt: string;
  estimate: CarbEstimate;
  correction: Correction | null;
}

/** The carb count to actually use for a meal: the user's correction if present, else the AI estimate. */
export function finalCarbsGrams(meal: Meal): number {
  return meal.correction?.correctedCarbsGrams ?? meal.estimate.totalCarbsGrams;
}

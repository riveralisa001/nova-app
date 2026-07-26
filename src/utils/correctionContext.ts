import { MAX_CORRECTION_CONTEXT_ITEMS } from '../constants/config';
import type { Meal } from '../types/meal';

/**
 * Renders the user's most recent estimate corrections into a short text block that gets
 * added to the Claude prompt, so the model can calibrate toward this user's actual portion
 * sizes and habits instead of estimating from the photo alone every time.
 */
export function buildCorrectionContext(meals: Meal[]): string {
  const corrected = meals
    .filter((meal) => meal.correction !== null)
    .slice(0, MAX_CORRECTION_CONTEXT_ITEMS);

  if (corrected.length === 0) {
    return 'No past corrections yet — this is a new user with no calibration history.';
  }

  const lines = corrected.map((meal) => {
    const foodNames = meal.estimate.items.map((item) => item.name).join(', ') || 'unspecified meal';
    const original = meal.estimate.totalCarbsGrams;
    const corrected = meal.correction!.correctedCarbsGrams;
    const direction = corrected > original ? 'underestimated' : corrected < original ? 'overestimated' : 'was accurate on';
    const delta = Math.abs(corrected - original);
    const note = meal.correction!.note ? ` User note: "${meal.correction!.note}"` : '';
    return `- For "${foodNames}", the previous estimate (${original}g) ${direction} by ${delta}g — user corrected it to ${corrected}g.${note}`;
  });

  return [
    "Here is this user's recent history of corrections to past carb estimates. Use it to calibrate — if a similar food or portion pattern shows up again, weight your estimate toward what this user has confirmed in the past:",
    ...lines,
  ].join('\n');
}

import { ANTHROPIC_API_KEY, CLAUDE_MODEL } from '../constants/config';
import type { CarbEstimate } from '../types/meal';

const ANTHROPIC_MESSAGES_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

const SYSTEM_PROMPT = `You are the meal-analysis assistant inside Nova, a carb-tracking app for people managing diabetes. \
A user has photographed a meal. Estimate the total carbohydrates in grams as accurately as you can from what's visible: \
identify each distinguishable food/drink, estimate its portion size, and estimate its carb contribution. \
Be conservative and realistic — restaurant and home portions are often larger than they look in photos. \
If the photo is unclear, blurry, or doesn't show enough of the meal to estimate confidently, say so via the \
confidence field and notes rather than guessing wildly. Do not include internal reasoning, disclaimers about being \
an AI, or any XML/system tags in your output — respond with only the requested structured data.`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    totalCarbsGrams: {
      type: 'number',
      description: 'Best estimate of total carbohydrates for the whole meal, in grams.',
    },
    confidence: {
      type: 'string',
      enum: ['low', 'medium', 'high'],
      description: 'How confident this estimate is, given photo quality and how identifiable the food is.',
    },
    items: {
      type: 'array',
      description: 'Each distinguishable food or drink identified in the photo.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          portionDescription: {
            type: 'string',
            description: 'A short human-readable portion estimate, e.g. "1 cup, roughly 150g".',
          },
          estimatedCarbsGrams: { type: 'number' },
        },
        required: ['name', 'portionDescription', 'estimatedCarbsGrams'],
        additionalProperties: false,
      },
    },
    notes: {
      type: ['string', 'null'],
      description: 'Anything the user should know: uncertainty, hidden ingredients, photo quality issues, etc.',
    },
  },
  required: ['totalCarbsGrams', 'confidence', 'items', 'notes'],
  additionalProperties: false,
} as const;

interface ClaudeMessageResponse {
  stop_reason: string;
  stop_details?: { category?: string | null; explanation?: string | null } | null;
  content: Array<{ type: string; text?: string }>;
}

export class ClaudeAnalysisError extends Error {}

/**
 * Sends a prepared meal photo to Claude and returns a structured carb estimate.
 *
 * Uses plain `fetch` against the Messages API rather than `@anthropic-ai/sdk` — the official
 * SDK targets Node and browser runtimes and isn't validated against React Native's Hermes
 * engine/Metro bundler, whereas `fetch` is a stable global here. See README for the security
 * note on calling this directly from the client.
 */
export async function analyzeMealPhoto(params: {
  base64Image: string;
  mediaType: string;
  correctionContext: string;
}): Promise<CarbEstimate> {
  if (!ANTHROPIC_API_KEY) {
    throw new ClaudeAnalysisError(
      'No Anthropic API key configured. Set EXPO_PUBLIC_ANTHROPIC_API_KEY in your .env file and restart the app.',
    );
  }

  const response = await fetch(ANTHROPIC_MESSAGES_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 1536,
      thinking: { type: 'disabled' },
      system: SYSTEM_PROMPT,
      output_config: {
        effort: 'medium',
        format: { type: 'json_schema', schema: RESPONSE_SCHEMA },
      },
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: params.mediaType,
                data: params.base64Image,
              },
            },
            {
              type: 'text',
              text: `Analyze this meal photo and estimate its carbohydrates.\n\n${params.correctionContext}`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new ClaudeAnalysisError(
      `Claude API request failed (${response.status}): ${errorBody || response.statusText}`,
    );
  }

  const data = (await response.json()) as ClaudeMessageResponse;

  if (data.stop_reason === 'refusal') {
    throw new ClaudeAnalysisError(
      "Claude declined to analyze this photo. Try a clearer, well-lit photo of the meal.",
    );
  }

  const textBlock = data.content.find((block) => block.type === 'text' && block.text);
  if (!textBlock?.text) {
    throw new ClaudeAnalysisError('Claude returned no analysis for this photo.');
  }

  let parsed: CarbEstimate;
  try {
    parsed = JSON.parse(textBlock.text) as CarbEstimate;
  } catch {
    throw new ClaudeAnalysisError('Could not parse the carb estimate from Claude\'s response.');
  }

  return parsed;
}

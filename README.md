# Nova

Nova is a diabetes carb-tracking app: photograph a meal, get an AI carb estimate from
Claude, and correct it when it's wrong. Nova remembers your corrections and feeds a
summary of them back to Claude on future photos, so its estimates calibrate to your
actual portions and habits over time.

## Stack

- **Expo (React Native) + TypeScript** — managed workflow, SDK 57
- **Claude API** (`claude-opus-5`, vision + structured JSON output) for meal analysis
- **expo-image-picker** + **expo-image-manipulator** for capturing/compressing photos
- **AsyncStorage** for on-device meal history and corrections (no backend yet — see below)

## Project structure

```
App.tsx                      # entry point, screen routing, top-level state
src/
  components/                # small reusable UI pieces
    PrimaryButton.tsx
    CarbEstimateCard.tsx
    CorrectionForm.tsx
    MealListItem.tsx
    EmptyState.tsx
  screens/
    HomeScreen.tsx            # meal history list
    CaptureScreen.tsx         # take/pick a photo, trigger analysis
    MealDetailScreen.tsx      # view an estimate, correct it, delete it
  services/
    claudeService.ts          # calls the Claude API for carb estimation
    mealStore.ts               # AsyncStorage-backed persistence for meals
  utils/
    image.ts                   # resize/compress photos before upload
    correctionContext.ts       # turns past corrections into prompt context
  types/
    meal.ts                    # Meal / CarbEstimate / Correction types
  constants/
    config.ts                  # model name, image sizing, storage keys
```

## Setup

1. Install dependencies (already done if you just ran the project setup):
   ```
   npm install
   ```
2. Add your Anthropic API key:
   ```
   cp .env.example .env
   ```
   then edit `.env` and set `EXPO_PUBLIC_ANTHROPIC_API_KEY` to a real key from
   [console.anthropic.com](https://console.anthropic.com/).
3. Start the dev server:
   ```
   npx expo start
   ```

## Preview it on your phone with Expo Go

```
npx expo start
```

Then install **Expo Go** from the App Store or Google Play, and scan the QR code
that appears in the terminal (Android: Expo Go's built-in scanner; iOS: the system
Camera app). The app reloads live as you edit files.

## Security note on the API key

`EXPO_PUBLIC_ANTHROPIC_API_KEY` is bundled directly into the app's JavaScript at
build time, which means it ships inside the app binary and is extractable by
anyone who has the app installed. That's fine for local development and trying
things out on your own phone, but **don't ship a build to real users with an API
key embedded this way** — it lets anyone drain your Anthropic quota.

Before releasing Nova, move the call in `src/services/claudeService.ts` behind a
small backend or serverless function you control (it can be a single endpoint
that accepts an image and forwards the request to Claude with a server-side
key), and have the app call that instead of `api.anthropic.com` directly.

## How the "remembers corrections" loop works

1. After analyzing a photo, Claude's estimate is shown to the user.
2. If they correct it (`MealDetailScreen` → `CorrectionForm`), the correction is
   saved alongside the original estimate in `mealStore.ts`.
3. On the next photo, `correctionContext.ts` builds a short text summary of the
   most recent corrections (what was corrected, by how much, and any note the
   user left) and includes it in the prompt sent to Claude, so it can calibrate
   toward this user's actual portions instead of guessing cold every time.

This is a simple, on-device form of personalization — there's no fine-tuning or
server-side memory involved, just prompt context built from local history.

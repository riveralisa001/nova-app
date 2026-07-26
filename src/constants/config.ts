/**
 * process.env.EXPO_PUBLIC_* vars are inlined into the JS bundle at build time by Expo —
 * see https://docs.expo.dev/guides/environment-variables/. That means this key ships
 * inside the app binary and is extractable by anyone who has the app. Fine for local
 * development and prototyping; before shipping, move the Claude API call behind a
 * backend you control so the key never reaches the client. See README.md.
 */
export const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? '';

export const CLAUDE_MODEL = 'claude-opus-5';

/** Longest edge, in pixels, that meal photos are downsized to before upload. */
export const MAX_IMAGE_DIMENSION = 1024;

/** JPEG compression quality (0-1) applied before upload. */
export const IMAGE_COMPRESSION_QUALITY = 0.6;

/** How many past corrections to feed back to Claude as calibration context. */
export const MAX_CORRECTION_CONTEXT_ITEMS = 8;

export const MEALS_STORAGE_KEY = 'nova.meals.v1';

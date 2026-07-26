import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { IMAGE_COMPRESSION_QUALITY, MAX_IMAGE_DIMENSION } from '../constants/config';

export interface PreparedImage {
  uri: string;
  base64: string;
  mediaType: 'image/jpeg';
}

/**
 * Downsizes and JPEG-compresses a captured/picked photo before it's sent to the Claude API —
 * keeps upload size and token cost down without meaningfully hurting the model's ability to
 * read the plate.
 */
export async function prepareMealPhoto(sourceUri: string): Promise<PreparedImage> {
  const context = ImageManipulator.manipulate(sourceUri).resize({ width: MAX_IMAGE_DIMENSION });
  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({
    base64: true,
    compress: IMAGE_COMPRESSION_QUALITY,
    format: SaveFormat.JPEG,
  });

  if (!result.base64) {
    throw new Error('Image processing did not return base64 data.');
  }

  return { uri: result.uri, base64: result.base64, mediaType: 'image/jpeg' };
}

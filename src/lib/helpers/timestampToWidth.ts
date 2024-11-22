import { timestampToSeconds } from './stringHelpers';

/**
 * Calculate the width in pixels based on the start and end timestamps.
 * Computes the total duration in seconds and multiplies it by the zoom size.
 *
 * @param {string} start - The start timestamp.
 * @param {string} end - The end timestamp.
 * @param {number} [zoomSize=70] - The zoom factor to scale the width.
 * @returns {number} The calculated width in pixels.
 */
export const timestampToWidth = (
  start: string,
  end: string,
  zoomSize?: number,
) => {
  const startWidth = timestampToSeconds(start || '');
  const endWidth = timestampToSeconds(end || '');

  const totalClipSeconds = endWidth - startWidth;

  return +totalClipSeconds * (zoomSize ?? 70);
};

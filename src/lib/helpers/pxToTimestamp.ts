const padZero = (number: number) => {
  return String(number).padStart(2, '0');
};

const padZeroWithDecimal = (number: number) => {
  return String(number.toFixed(3)).padStart(6, '0');
};

/**
 * Convert a position in pixels to a timestamp format (HH:MM:SS.sss).
 * Calculate the hours, minutes, and seconds from the given position
 * based on the specified pixels per second.
 *
 * @param {number} position - The position in pixels.
 * @param {number} pixelsPerSecond - The number of pixels that correspond to one second.
 * @returns {string} The formatted timestamp.
 */
export const pxToTimestamp = (position: number, pixelsPerSecond: number) => {
  const seconds = position / pixelsPerSecond;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const timestamp = `${padZero(hours)}:${padZero(minutes)}:${padZeroWithDecimal(
    remainingSeconds,
  )}`;
  return timestamp;
};

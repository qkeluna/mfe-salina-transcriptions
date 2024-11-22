/**
 * Convert a duration in seconds to an array of formatted time strings.
 * Generates time strings in the format HH:MM:SS.mmm at hourly intervals.
 *
 * @param {number} length - The total duration in seconds to convert.
 * @returns {string[]} An array of formatted time strings.
 */
export const convertDurationToFormat = (length: number): string[] => {
  const intervals: string[] = [];
  const intervalSeconds = 3600; // interval

  for (let seconds = 0; seconds <= length; seconds += intervalSeconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds / 60) % 60);
    const secondsRemainder = seconds % 60;
    const milliseconds = 0;

    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secondsRemainder
      .toString()
      .padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
    intervals.push(timeStr);
  }

  return intervals;
};

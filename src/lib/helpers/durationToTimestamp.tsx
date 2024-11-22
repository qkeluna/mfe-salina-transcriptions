import { format as dateFormat } from 'date-fns';

/**
 * Convert a duration in seconds to a formatted timestamp string.
 * Calculate hours, minutes, and seconds from the given duration,
 * then format it according to the specified format or default to 'HH:mm:ss.SSS'.
 *
 * @param {number} duration - The duration in seconds to convert.
 * @param {string} [format] - Optional format string for the output timestamp.
 * @returns {string} The formatted timestamp string.
 */
export const durationToTimestamp = (duration: number, format?: string) => {
  const hours = Math.floor(duration / 3600);
  const minutes = Math.floor((duration % 3600) / 60);
  const remainingSeconds = duration % 60;

  const formattedTime = dateFormat(
    new Date().setHours(
      hours,
      minutes,
      Math.floor(remainingSeconds),
      (remainingSeconds % 1) * 1000,
    ),
    format ?? 'HH:mm:ss.SSS',
  );

  const convertedHrs = hours.toString().padStart(2, '0');

  const newFormattedTime = convertedHrs + formattedTime.substring(2);

  return format ? newFormattedTime : newFormattedTime;
};

import { toSeconds } from './stringHelpers';

/**
 * Check if the current time is between the start and end times.
 * @param {string | undefined | null} start - The start time as a string.
 * @param {string | undefined | null} end - The end time as a string.
 * @param {number | undefined} curr - The current time as a number.
 * @returns {boolean} True if current time is between start and end, otherwise false.
 */
export const isInBetweenCurrent = (
  start: string | undefined | null,
  end: string | undefined | null,
  curr: number | undefined,
) => {
  const timeStart = start ? +toSeconds(start) : 0;
  const timeEnd = end ? +toSeconds(end) : 0;

  if (!curr) return false;

  if (curr >= timeStart && curr <= timeEnd) return true;

  return false;
};

/**
 * Determine if the current time is before or equal to the end time.
 * @param {Object} params - The parameters object.
 * @param {string} params.end - The end time as a string.
 * @param {number} params.curr - The current time as a number.
 * @returns {boolean} True if current time is before or equal to end time, otherwise false.
 */
export const isInPrevTime = ({
  end,
  curr,
}: {
  start?: string;
  end: string;
  curr: number;
}) => {
  const timeEnd = +toSeconds(end || '');

  if (!curr) return false;

  if (curr <= timeEnd) return true;

  return false;
};

/**
 * Check if the title contains any of the specified keywords.
 * @param {string} title - The title to check.
 * @param {...string[]} keywordGroups - Groups of keywords to search for.
 * @returns {boolean} True if any keyword is found in the title, otherwise false.
 */
export const containsKeywords = (
  title: string,
  ...keywordGroups: string[][]
) => {
  const allKeywords = keywordGroups.flat();
  return allKeywords.some((keyword) => title.includes(keyword));
};

/**
 * Splits the given text into segments based on the specified character per line (CPL) limit.
 * Each segment will not exceed the defined CPL.
 *
 * @param {string} text - The text to be split into segments.
 * @param {number} cpl - The maximum number of characters allowed per segment.
 * @returns {string[]} An array of text segments.
 */
export const splitTextByCPL = (text: string, cpl: number) => {
  const words = text.split(' ');
  const segments = [];
  let currentSegment = '';

  words.forEach((word) => {
    if ((currentSegment + word).length <= cpl) {
      currentSegment += (currentSegment ? ' ' : '') + word;
    } else {
      if (currentSegment) {
        segments.push(currentSegment);
      }
      currentSegment = word;
    }
  });

  if (currentSegment) {
    segments.push(currentSegment);
  }

  return segments;
};

import { describe, it, expect, vi } from 'vitest';
import {
  isInBetweenCurrent,
  isInPrevTime,
  containsKeywords,
} from '@/lib/helpers/boolHelpers';

// This helper mock recreates the behavior of toSeconds for testing
// const mockToSeconds = (timeString: string | undefined): number => {
//   if (!timeString) return 0;
//   const parts = timeString.split(':');
//   const hours = parseInt(parts[0], 10);
//   const minutes = parseInt(parts[1], 10);
//   const seconds = parseInt(parts[2], 10);
//   return hours * 3600 + minutes * 60 + seconds;
// };

// Mock the stringHelpers module to avoid dependencies
vi.mock('@/lib/helpers/stringHelpers', () => ({
  toSeconds: (timeString: string | undefined | null): string => {
    if (!timeString) return '';
    // Parse "00:01:00" to 60 (seconds)
    const parts = timeString.split(':');
    // Using array.reduce instead of a for loop to avoid linter error
    return parts
      .reduce((acc, part) => acc * 60 + parseInt(part, 10), 0)
      .toString();
  },
}));

describe('boolHelpers', () => {
  // Tests for isInBetweenCurrent
  describe('isInBetweenCurrent', () => {
    it('should return true when current time is between start and end times', () => {
      // 00:01:00 converts to 60, 00:02:00 converts to 120, so 90 is between them
      expect(isInBetweenCurrent('00:01:00', '00:02:00', 90)).toBe(true);
    });

    it('should return true when current time equals start time', () => {
      // 00:01:00 converts to 60, current is also 60
      expect(isInBetweenCurrent('00:01:00', '00:02:00', 60)).toBe(true);
    });

    it('should return true when current time equals end time', () => {
      // 00:02:00 converts to 120, current is also 120
      expect(isInBetweenCurrent('00:01:00', '00:02:00', 120)).toBe(true);
    });

    it('should return false when current time is before start time', () => {
      // 00:01:00 converts to 60, 30 is before that
      expect(isInBetweenCurrent('00:01:00', '00:02:00', 30)).toBe(false);
    });

    it('should return false when current time is after end time', () => {
      // 00:02:00 converts to 120, 150 is after that
      expect(isInBetweenCurrent('00:01:00', '00:02:00', 150)).toBe(false);
    });

    it('should handle undefined or null values properly', () => {
      // undefined start means timeStart is 0, so 30 is >= 0 and should be true
      expect(isInBetweenCurrent(undefined, '00:02:00', 30)).toBe(true);
      // current 150 is > 120 (00:02:00), so should be false
      expect(isInBetweenCurrent('00:01:00', null, 150)).toBe(false);
      // undefined curr returns false directly
      expect(isInBetweenCurrent('00:01:00', '00:02:00', undefined)).toBe(false);
    });
  });

  // Tests for isInPrevTime
  describe('isInPrevTime', () => {
    it('should return true when current time is before end time', () => {
      // 00:02:00 converts to 120, 90 is before that
      expect(isInPrevTime({ end: '00:02:00', curr: 90 })).toBe(true);
    });

    it('should return true when current time equals end time', () => {
      // 00:02:00 converts to 120, current is also 120
      expect(isInPrevTime({ end: '00:02:00', curr: 120 })).toBe(true);
    });

    it('should return false when current time is after end time', () => {
      // 00:02:00 converts to 120, 150 is after that
      expect(isInPrevTime({ end: '00:02:00', curr: 150 })).toBe(false);
    });

    it('should handle missing current time properly', () => {
      // @ts-expect-error Testing incorrect usage
      expect(isInPrevTime({ end: '00:02:00' })).toBe(false);
    });
  });

  // Tests for containsKeywords
  describe('containsKeywords', () => {
    it('should return true when title contains any keyword', () => {
      expect(containsKeywords('Hello World', ['Hello', 'Test'])).toBe(true);
      expect(containsKeywords('Hello World', ['Test', 'World'])).toBe(true);
    });

    it('should return false when title contains none of the keywords', () => {
      expect(containsKeywords('Hello World', ['Test', 'Example'])).toBe(false);
    });

    it('should handle multiple keyword groups correctly', () => {
      expect(
        containsKeywords('Hello World', ['Test'], ['Example'], ['World']),
      ).toBe(true);
      expect(
        containsKeywords('Hello World', ['Test'], ['Example'], ['Universe']),
      ).toBe(false);
    });

    it('should be case sensitive', () => {
      expect(containsKeywords('Hello World', ['hello'])).toBe(false);
      expect(containsKeywords('Hello World', ['Hello'])).toBe(true);
    });

    it('should handle empty keyword arrays', () => {
      expect(containsKeywords('Hello World', [])).toBe(false);
    });

    it('should handle empty title', () => {
      expect(containsKeywords('', ['Test', 'Example'])).toBe(false);
    });
  });
});

// pxToTimestamp.test.js
import { pxToTimestamp } from '@/lib/helpers/pxToTimestamp';
import { it, describe, expect } from 'vitest';

describe('pxToTimestamp', () => {
  it('should convert position to timestamp correctly', () => {
    const pixelsPerSecond = 70;
    const position = 7000; // 7000 pixels

    // Expected calculations:
    // Seconds = position (7000) / pixelsPerSecond (70) = 100 seconds
    // Hours = Math.floor(100 / 3600) = 0 hours
    // Minutes = Math.floor((100 % 3600) / 60) = 1 minute
    // Remaining seconds = 100 % 60 = 40 seconds

    const result = pxToTimestamp(position, pixelsPerSecond);
    expect(result).toBe('00:01:40.000');
  });

  it('should handle position zero correctly', () => {
    const pixelsPerSecond = 50;
    const position = 0;

    // Expected calculations:
    // Seconds = 0 / 50 = 0 seconds
    // Hours = 0 hours
    // Minutes = 0 minutes
    // Remaining seconds = 0 seconds

    const result = pxToTimestamp(position, pixelsPerSecond);
    expect(result).toBe('00:00:00.000');
  });

  it('should handle large position values correctly', () => {
    const pixelsPerSecond = 100;
    const position = 86400000; // 86400000 pixels (equivalent to 24 hours in seconds)

    // Expected calculations:
    // Seconds = 86400000 / 100 = 864000 seconds
    // Hours = Math.floor(864000 / 3600) = 240 hours
    // Minutes = Math.floor((864000 % 3600) / 60) = 0 minutes
    // Remaining seconds = 864000 % 60 = 0 seconds

    const result = pxToTimestamp(position, pixelsPerSecond);
    expect(result).toBe('240:00:00.000');
  });

  it('should handle fractional seconds correctly', () => {
    const pixelsPerSecond = 30;
    const position = 4500; // 4500 pixels

    // Expected calculations:
    // Seconds = 4500 / 30 = 150 seconds
    // Hours = Math.floor(150 / 3600) = 0 hours
    // Minutes = Math.floor((150 % 3600) / 60) = 2 minutes
    // Remaining seconds = 150 % 60 = 30 seconds

    const result = pxToTimestamp(position, pixelsPerSecond);
    expect(result).toBe('00:02:30.000');
  });
});

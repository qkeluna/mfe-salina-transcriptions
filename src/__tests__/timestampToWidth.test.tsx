// timestampToWidth.test.js
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { it, describe, expect } from 'vitest';

describe('timestampToWidth', () => {
  it('should calculate width correctly without zoomSize', () => {
    const start = '00:00:10.000'; // 10 seconds
    const end = '00:01:00.000'; // 60 seconds

    // Expected calculations:
    // startWidth = 10 seconds
    // endWidth = 60 seconds
    // totalClipSeconds = 60 - 10 = 50 seconds
    // width = 50 * 70 = 3500 pixels

    const result = timestampToWidth(start, end);
    expect(result).toBe(3500);
  });

  it('should calculate width correctly with zoomSize', () => {
    const start = '00:00:30.000'; // 30 seconds
    const end = '00:01:30.000'; // 90 seconds
    const zoomSize = 50;

    // Expected calculations:
    // startWidth = 30 seconds
    // endWidth = 90 seconds
    // totalClipSeconds = 90 - 30 = 60 seconds
    // width = 60 * 50 = 3000 pixels

    const result = timestampToWidth(start, end, zoomSize);
    expect(result).toBe(3000);
  });

  it('should handle edge case with zero width', () => {
    const start = '00:00:00.000'; // 0 seconds
    const end = '00:00:00.000'; // 0 seconds

    // Expected calculations:
    // startWidth = 0 seconds
    // endWidth = 0 seconds
    // totalClipSeconds = 0 - 0 = 0 seconds
    // width = 0 * 70 = 0 pixels

    const result = timestampToWidth(start, end);
    expect(result).toBe(0);
  });

  it('should handle negative totalClipSeconds gracefully', () => {
    const start = '00:01:30.000'; // 90 seconds
    const end = '00:00:30.000'; // 30 seconds

    // Expected calculations:
    // startWidth = 90 seconds
    // endWidth = 30 seconds
    // totalClipSeconds = 30 - 90 = -60 seconds (negative)
    // width = -60 * 70 = -4200 pixels

    const result = timestampToWidth(start, end);
    expect(result).toBe(-4200);
  });
});

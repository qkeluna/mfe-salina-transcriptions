// timeUtils.test.js
import { durationToTimestamp } from '@/lib/helpers/durationToTimestamp';
import { it, describe, expect } from 'vitest';

describe('durationToTimestamp', () => {
  it('should convert duration to formatted timestamp with default format', () => {
    const duration = 3661; // 1 hour, 1 minute, 1 second
    const result = durationToTimestamp(duration);
    expect(result).toBe('01:01:01.000');
  });

  it('should convert duration to formatted timestamp with custom format', () => {
    const duration = 7325; // 2 hours, 2 minutes, 5 seconds
    const format = 'HH:mm:ss';
    const result = durationToTimestamp(duration, format);
    expect(result).toBe('02:02:05');
  });

  it('should handle duration less than a minute', () => {
    const duration = 30; // 30 seconds
    const result = durationToTimestamp(duration);
    expect(result).toBe('00:00:30.000');
  });

  it('should handle duration exactly one hour', () => {
    const duration = 3600; // 1 hour
    const result = durationToTimestamp(duration);
    expect(result).toBe('01:00:00.000');
  });

  it('should handle duration exactly one minute', () => {
    const duration = 60; // 1 minute
    const result = durationToTimestamp(duration);
    expect(result).toBe('00:01:00.000');
  });

  it('should handle duration exactly one second', () => {
    const duration = 1; // 1 second
    const result = durationToTimestamp(duration);
    expect(result).toBe('00:00:01.000');
  });

  it('should handle custom format without milliseconds', () => {
    const duration = 7325.678; // 2 hours, 2 minutes, 5.678 seconds
    const format = 'HH:mm:ss';
    const result = durationToTimestamp(duration, format);
    expect(result).toBe('02:02:05');
  });
});

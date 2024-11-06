// stringUtils.test.js
import { snakeCaseToTitleCase, toTitleCase } from '@/lib/helpers/toTitleCase';
import { it, describe, expect } from 'vitest';

describe('toTitleCase', () => {
  it('should convert string to title case', () => {
    const result = toTitleCase('hello world');
    expect(result).toBe('Hello world');
  });

  it('should handle empty string gracefully', () => {
    const result = toTitleCase('');
    expect(result).toBe('');
  });
});

describe('snakeCaseToTitleCase', () => {
  it('should convert snake_case string to title case', () => {
    const result = snakeCaseToTitleCase('snake_case_example');
    expect(result).toBe('Snake Case Example');
  });

  it('should handle empty string gracefully', () => {
    const result = snakeCaseToTitleCase('');
    expect(result).toBe('');
  });
});

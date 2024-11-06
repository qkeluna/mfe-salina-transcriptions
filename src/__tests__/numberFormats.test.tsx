// utils.test.js
import { abbreviateNumber, bytesToMB } from '@/lib/helpers/numberFormat';
import { it, describe, expect } from 'vitest';

describe('abbreviateNumber', () => {
  it('should abbreviate large numbers correctly', () => {
    expect(abbreviateNumber(1234)).toBe('1.2K');
    expect(abbreviateNumber(5678901)).toBe('5.7M');
    expect(abbreviateNumber(987654321)).toBe('987.7M');
    expect(abbreviateNumber(1234567890123)).toBe('1.2T');
  });

  it('should return the number if less than or equal to 999', () => {
    expect(abbreviateNumber(999)).toBe('999');
    expect(abbreviateNumber(0)).toBe('0');
  });

  it('should return formatted number with maximum 2 fraction digits for small numbers', () => {
    expect(abbreviateNumber(123.456)).toBe('123.46');
    expect(abbreviateNumber(987.654)).toBe('987.65');
  });
});

describe('bytesToMB', () => {
  it('should convert bytes to MB correctly', () => {
    expect(bytesToMB(1048576)).toBe('1.00');
    expect(bytesToMB(2097152)).toBe('2.00');
    expect(bytesToMB(3145728)).toBe('3.00');
    expect(bytesToMB(1024)).toBe('0.00');
  });

  it('should handle edge cases', () => {
    expect(bytesToMB(0)).toBe('0.00');
    expect(bytesToMB(1)).toBe('0.00');
  });

  it('should handle negative values gracefully', () => {
    expect(bytesToMB(-1048576)).toBe('-1.00');
  });

  it('should return NaN for non-numeric input', () => {
    expect(bytesToMB(NaN)).toBe('NaN');
  });
});

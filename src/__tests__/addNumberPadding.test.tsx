// numberUtils.test.js
import { addNumberPadding } from '@/lib/helpers/addNumberPadding';
import { it, describe, expect } from 'vitest';

describe('addNumberPadding', () => {
  it('should add padding zeros to number', () => {
    const result = addNumberPadding(5, 3);
    expect(result).toBe('005');
  });

  it('should handle already padded number', () => {
    const result = addNumberPadding(123, 3);
    expect(result).toBe('123');
  });

  it('should handle zero as input', () => {
    const result = addNumberPadding(0, 4);
    expect(result).toBe('0000');
  });

  it('should handle length longer than number length', () => {
    const result = addNumberPadding(7, 6);
    expect(result).toBe('000007');
  });

  it('should handle length same as number length', () => {
    const result = addNumberPadding(456, 3);
    expect(result).toBe('456');
  });

  it('should handle length less than number length', () => {
    const result = addNumberPadding(123456, 4);
    expect(result).toBe('123456');
  });
});

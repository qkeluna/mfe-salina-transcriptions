// initialsUtils.test.js
import { getInitials } from '@/lib/helpers/getInitials';
import { it, describe, expect } from 'vitest';

describe('getInitials', () => {
  it('should return initials from a full name', () => {
    const fullName = 'John Doe';
    const result = getInitials(fullName);
    expect(result).toBe('JD');
  });

  it('should handle single-word input', () => {
    const singleWord = 'Hello';
    const result = getInitials(singleWord);
    expect(result).toBe('H');
  });

  it('should handle empty input', () => {
    const emptyInput = '';
    const result = getInitials(emptyInput);
    expect(result).toBe('');
  });

  it('should handle input with multiple spaces', () => {
    const multipleSpaces = '  Jane   Doe  ';
    const result = getInitials(multipleSpaces);
    expect(result).toBe('JD');
  });

  it('should handle input with leading and trailing spaces', () => {
    const leadingTrailingSpaces = '   Adam Smith   ';
    const result = getInitials(leadingTrailingSpaces);
    expect(result).toBe('AS');
  });

  it('should handle input with special characters', () => {
    const specialCharacters = 'Mr. John-Doe';
    const result = getInitials(specialCharacters);
    expect(result).toBe('MJ');
  });

  it('should handle input with non-alphabetic characters', () => {
    const nonAlphabetic = '12345';
    const result = getInitials(nonAlphabetic);
    expect(result).toBe('1');
  });
});

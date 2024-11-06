// textUtils.test.js
import { ellipseText } from '@/lib/helpers/ellipseText';
import { it, describe, expect } from 'vitest';

describe('ellipseText', () => {
  it('should truncate text longer than count and append ellipsis', () => {
    const longText = 'This is a very long text that needs to be truncated';
    const result = ellipseText(longText, 20);
    expect(result).toBe('This is a very long ...');
  });

  it('should return original text if shorter than or equal to count', () => {
    const shortText = 'Short text';
    const result = ellipseText(shortText, 20);
    expect(result).toBe('Short text');
  });

  it('should handle edge case with count equal to zero', () => {
    const anyText = 'Any text';
    const result = ellipseText(anyText, 0);
    expect(result).toBe('...');
  });

  it('should handle empty text input', () => {
    const emptyText = '';
    const result = ellipseText(emptyText, 10);
    expect(result).toBe('');
  });

  it('should handle text exactly at the count length', () => {
    const borderlineText = 'Exactly thirty characters...';
    const result = ellipseText(borderlineText, 30);
    expect(result).toBe('Exactly thirty characters...');
  });
});

// useFormValidation.test.js
import { renderHook, act } from '@testing-library/react-hooks';
import { it, describe, expect } from 'vitest';
import { useFormValidation } from '@/hooks/useFormValidation';

describe('useFormValidation', () => {
  it("returns 'true' when email is valid", () => {
    const { result } = renderHook(() => useFormValidation());
    const { validateEmail } = result.current;
    expect(validateEmail('asd@google.com')).toBe(true);
  });

  it("returns 'false' when email is invalid", () => {
    const { result } = renderHook(() => useFormValidation());
    const { validateEmail } = result.current;
    expect(validateEmail('invalid-email')).toBe(false);
  });

  it("returns 'true' for valid name", () => {
    const { result } = renderHook(() => useFormValidation());
    const { validateName } = result.current;
    expect(validateName('John Doe')).toBe(true);
  });

  it("returns 'false' for invalid name (empty string)", () => {
    const { result } = renderHook(() => useFormValidation());
    const { validateName } = result.current;
    expect(validateName('')).toBe(false);
  });

  it("returns 'false' for invalid name (numbers)", () => {
    const { result } = renderHook(() => useFormValidation());
    const { validateName } = result.current;
    expect(validateName('12345')).toBe(false);
  });

  it("returns 'true' for valid name with hyphen", () => {
    const { result } = renderHook(() => useFormValidation());
    const { validateName } = result.current;
    expect(validateName('Mary-Jane')).toBe(true);
  });

  it("returns 'false' for invalid name with special characters", () => {
    const { result } = renderHook(() => useFormValidation());
    const { validateName } = result.current;
    expect(validateName('John@Doe')).toBe(false);
  });

  it('validates password correctly', () => {
    const { result } = renderHook(() => useFormValidation());
    const { validatePassword } = result.current;

    act(() => {
      validatePassword('Valid1@Password');
    });

    expect(result.current.passwordValidation).toEqual({
      haveDigits: true,
      haveSpecialChar: true,
      eightCharLong: true,
      haveUppercase: true,
    });

    act(() => {
      validatePassword('invalid');
    });

    expect(result.current.passwordValidation).toEqual({
      haveDigits: false,
      haveSpecialChar: false,
      eightCharLong: false,
      haveUppercase: false,
    });

    act(() => {
      validatePassword('Short1@');
    });

    expect(result.current.passwordValidation).toEqual({
      haveDigits: true,
      haveSpecialChar: true,
      eightCharLong: false,
      haveUppercase: true,
    });

    act(() => {
      validatePassword('NoSpecialChar1');
    });

    expect(result.current.passwordValidation).toEqual({
      haveDigits: true,
      haveSpecialChar: false,
      eightCharLong: true,
      haveUppercase: true,
    });
  });
});

import { useState } from 'react';

interface PasswordValidation {
  haveDigits: boolean;
  haveSpecialChar: boolean;
  eightCharLong: boolean;
  haveUppercase: boolean;
}

/**
 * Manages form validation for email, password, and names.
 *
 * @returns {Object} An object containing validation functions and password validation state.
 */
export const useFormValidation = () => {
  const [passwordValidation, setPasswordValidation] =
    useState<PasswordValidation>({
      haveDigits: false,
      haveSpecialChar: false,
      eightCharLong: false,
      haveUppercase: false,
    });

  /**
   * Validates the provided email against a regex pattern.
   *
   * @param {string} email - The email address to validate.
   * @returns {boolean} True if the email is valid, otherwise false.
   */
  const validateEmail = (email: string) => {
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    return emailRegex.test(email);
  };

  /**
   * Validates the provided password for specific criteria.
   *
   * @param {string} password - The password to validate.
   * @returns {PasswordValidation} An object indicating the validation results.
   */
  const validatePassword = (password: string) => {
    const regs = /^(?=.*[~`!@#$%^&*()--+={}[\]|\\:;"'<>,.?/_₹]).*$/;

    const validate = {
      haveDigits: password?.search(/[0-9]/) >= 0,
      haveSpecialChar: regs.test(password),
      eightCharLong: password?.length >= 8,
      haveUppercase: /[A-Z]/.test(password),
    };

    setPasswordValidation(validate);

    return validate;
  };

  /**
   * Validates the provided name against a regex pattern.
   *
   * @param {string} name - The name to validate.
   * @returns {boolean} True if the name is valid, otherwise false.
   */
  const validateName = (name: string) => {
    const nameRegex = /^[A-Za-z\s\\-]+$/;
    return !!name.trim().length && nameRegex.test(name);
  };

  return {
    validateEmail,
    validatePassword,
    passwordValidation,
    validateName,
  };
};

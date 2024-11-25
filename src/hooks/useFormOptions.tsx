import { useState } from 'react';

interface PasswordOption {
  hide: boolean;
  type: string;
}

/**
 * Manages password visibility options in a form.
 *
 * @returns {{ hidePassword: PasswordOption, hideHandler: () => void }} The current password visibility state and a handler to toggle it.
 */
export const useFormOptions = () => {
  const [hidePassword, setHidePassword] = useState<PasswordOption>({
    hide: true,
    type: 'password',
  });

  /**
   * Toggles the visibility of the password in the form.
   */
  const hideHandler = () =>
    setHidePassword((prev) => ({
      hide: !prev.hide,
      type: !prev.hide ? 'password' : 'text',
    }));

  return {
    hidePassword,
    hideHandler,
  };
};

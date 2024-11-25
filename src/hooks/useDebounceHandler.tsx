import { useCallback, useEffect } from 'react';
import _ from 'lodash';

/**
 * Debounces a function to limit the rate at which it is invoked.
 *
 * @template T - The type of the function to debounce.
 * @param {Object} params - The parameters for the hook.
 * @param {T} params.handleInputChange - The function to debounce.
 * @returns {T} The debounced function.
 */
const useDebounceHandler = <T extends (...args: any[]) => void>({
  handleInputChange,
}: {
  handleInputChange: T;
}) => {
  const debounceHandler = useCallback(_.debounce(handleInputChange, 800), [
    handleInputChange,
  ]);

  useEffect(() => {
    return () => {
      debounceHandler.cancel(); // Cancel the debounced function on unmount
    };
  }, [debounceHandler]);

  return debounceHandler;
};

export default useDebounceHandler;

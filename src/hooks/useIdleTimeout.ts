import { useEffect, useRef } from 'react';

/**
 * Sets up an idle timeout that triggers a callback function after a specified duration of inactivity.
 *
 * @param {number} idleTimeoutDuration - The duration in milliseconds before the timeout is triggered.
 * @param {function} onTimeout - The callback function to execute when the timeout occurs.
 */

const useIdleTimeout = (
  idleTimeoutDuration: number,
  onTimeout: () => void,
): void => {
  const idleTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleTimeout = () => {
      // Send logout message before executing the timeout callback
      // console.log('⏰ Idle timeout triggered');
      window.postMessage({ event: 'logout', reason: 'idle_timeout' }, '*');
      onTimeout();
    };

    const resetIdleTimer = (): void => {
      if (idleTimer.current) {
        clearTimeout(idleTimer.current);
      }
      idleTimer.current = setTimeout(handleTimeout, idleTimeoutDuration);
    };

    const clearIdleTimer = (): void => {
      if (idleTimer.current) {
        clearTimeout(idleTimer.current);
        idleTimer.current = null;
      }
    };

    const handleUserActivity = (): void => {
      resetIdleTimer();
    };

    document.addEventListener('mouseup', handleUserActivity);
    document.addEventListener('keypress', handleUserActivity);

    resetIdleTimer();

    return () => {
      document.removeEventListener('mouseup', handleUserActivity);
      document.removeEventListener('keypress', handleUserActivity);
      clearIdleTimer();
    };
  }, [idleTimeoutDuration, onTimeout]);
};

export default useIdleTimeout;

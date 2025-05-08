import { useEffect } from 'react';

/**
 * Custom hook that runs a callback whenever the browser tab becomes active.
 * @param callback Function to run when the tab becomes visible.
 */
export function useOnTabActive(callback: () => void, dependencies: any[] = []) {
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        callback();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Optionally trigger immediately if already visible
    if (document.visibilityState === 'visible') {
      callback();
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [callback, ...dependencies]);
}

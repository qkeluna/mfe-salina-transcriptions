import { useEffect, useState } from 'react';

interface NetworkStatus {
  isOnline: boolean;
  effectiveType: string;
  downlink: number;
  rtt: number;
  saveData: boolean;
}

const useNetworkStatus = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    effectiveType: 'unknown',
    downlink: 0,
    rtt: 0,
    saveData: false,
  });

  useEffect(() => {
    const updateNetworkStatus = () => {
      const connection =
        (navigator as any).connection ||
        (navigator as any).mozConnection ||
        (navigator as any).webkitConnection;

      setNetworkStatus({
        isOnline: navigator.onLine,
        effectiveType: connection?.effectiveType || 'unknown',
        downlink: connection?.downlink || 0,
        rtt: connection?.rtt || 0,
        saveData: connection?.saveData || false,
      });
    };

    // Initial check
    updateNetworkStatus();

    // Add event listeners
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    // Add connection change listener if available
    const connection =
      (navigator as any).connection ||
      (navigator as any).mozConnection ||
      (navigator as any).webkitConnection;

    if (connection) {
      connection.addEventListener('change', updateNetworkStatus);
    }

    return () => {
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);

      if (connection) {
        connection.removeEventListener('change', updateNetworkStatus);
      }
    };
  }, []);

  // const isLowConnection = () => {
  //   // Consider connection low if:
  //   // 1. Not online
  //   // 2. Effective type is 2g
  //   // 3. Downlink is less than 1 Mbps
  //   // 4. RTT is more than 200ms
  //   return (
  //     !networkStatus.isOnline ||
  //     networkStatus.effectiveType !== '4g' ||
  //     networkStatus.downlink < 1 ||
  //     networkStatus.rtt > 200
  //   );
  // };

  const isLowConnection =
    networkStatus.effectiveType !== '4g' &&
    networkStatus.effectiveType !== 'unknown';

  return {
    ...networkStatus,
    isLowConnection,
  };
};

export default useNetworkStatus;

/* eslint-disable no-underscore-dangle */
import { useState } from 'react';
import {
  QueryClient,
  QueryClientProvider as ReactQueryClientProvider,
} from 'react-query';

// Create a global reference for the shared QueryClient
declare global {
  interface Window {
    __SHARED_QUERY_CLIENT__?: QueryClient;
  }
}

const QueryClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(() => {
    // Check for existing QueryClient instance
    if (window.__SHARED_QUERY_CLIENT__) {
      return window.__SHARED_QUERY_CLIENT__;
    }

    // Create new QueryClient if none exists
    const client = new QueryClient();
    window.__SHARED_QUERY_CLIENT__ = client;
    return client;
  });

  return (
    <ReactQueryClientProvider client={queryClient}>
      {children}
    </ReactQueryClientProvider>
  );
};

export default QueryClientProvider;

import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ThemeProvider } from './components/ui/theme-provider';
import QueryClientProvider from './providers/QueryClientProvider';
import WebsocketProvider from './components/customs/Wrappers/WebsocketProvider';
import { CONFIG } from './config/config';
import { JoyrideProvider } from './providers/JoyrideProvider';

const Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <QueryClientProvider>
        <GoogleOAuthProvider clientId={CONFIG.GOOGLE_CLIENT_ID}>
          <WebsocketProvider>
            <JoyrideProvider>{children}</JoyrideProvider>
          </WebsocketProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default Provider;

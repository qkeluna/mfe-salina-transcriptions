import { io } from 'socket.io-client';
import { CONFIG } from './config/config';

// "undefined" means the URL will be computed from the `window.location` object

export const sockets = io(CONFIG.API_URL, {
  withCredentials: true,
  path: '/ws',
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

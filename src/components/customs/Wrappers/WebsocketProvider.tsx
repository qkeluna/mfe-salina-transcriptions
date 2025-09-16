import { CONFIG } from '@/config/config';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { io, Socket } from 'socket.io-client';

// Define the type for our context value
interface SocketContextType {
  socket: Socket;
  websocketIsConnected: boolean;
  websocketIsDisconnected: boolean;
}

// Create the context
const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
}

const WebsocketProvider = ({ children }: SocketProviderProps) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isDisconnected, setIsDisconnected] = useState<boolean>(false);

  if (!socketRef.current) {
    socketRef.current = io(CONFIG.API_URL, {
      withCredentials: true,
      path: '/ws',
      reconnection: true,
      reconnectionAttempts: Infinity,
      transports: ['websocket', 'polling'],
      reconnectionDelay: 1000,
    });
  }

  const socket = socketRef.current;

  useEffect(() => {
    // Handle connection and disconnection
    socket.on('connect', () => {
      console.warn('Connected to Websocket');
      setIsConnected(true);
      setIsDisconnected(false);
    });

    socket.on('disconnect', () => {
      console.warn('Disconnected from Websocket');
      setIsConnected(false);
      setIsDisconnected(true);
    });

    // Handle reconnection attempts
    socket.on('reconnect_attempt', (attempt) => {
      console.warn(`Reconnect attempt ${attempt}`);
    });

    socket.on('reconnect', () => {
      console.warn('Reconnected to Websocket');
      setIsConnected(true);
    });

    socket.on('reconnect_error', (error) => {
      console.warn('Reconnection error:', error);
    });

    socket.on('reconnect_failed', () => {
      console.warn('Failed to reconnect after maximum attempts');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const value = useMemo(
    () => ({
      socket,
      websocketIsConnected: isConnected,
      websocketIsDisconnected: isDisconnected,
    }),
    [socket, isConnected],
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};

export default WebsocketProvider;

// Hook to use the Socket context
export const useWebSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

/* eslint-disable no-underscore-dangle */
import Transcription from '@/pages/mainpages/Transcription';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useWebSocket } from '../Wrappers/WebsocketProvider';

/**
 * Establishes a connection to a WebSocket room based on the process ID from the URL parameters.
 * Renders the Transcription component.
 */
const TranscriptionParent = () => {
  const [searchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId');
  const { socket } = useWebSocket();

  useEffect(() => {
    socket.emit('join_room', processIdFromParams!);
  }, [processIdFromParams]);

  return <Transcription />;
};

export default TranscriptionParent;

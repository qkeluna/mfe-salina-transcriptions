/* eslint-disable no-underscore-dangle */
import Transcription from '@/pages/mainpages/Transcription';
// import { socket } from '@/socket';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useWebSocket } from '../Wrappers/WebsocketProvider';

const TranscriptionParent = () => {
  const [searchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId');
  const { socket } = useWebSocket();

  useEffect(() => {
    socket.emit('join_room', processIdFromParams!);
  }, [processIdFromParams]);

  // useEffect(() => {
  //   // console.log(!!videoDetailsApiError);

  //   if (
  //     !!videoDetailsApiError &&
  //     !response?.data.transcribe_timestamps.length &&
  //     !isLoadingApiResponse
  //   ) {
  //     handleGenerateSentence();
  //   }
  // }, [response?.data.transcribe_timestamps.length, isLoadingApiResponse]);

  // if (isLoadingVideoDetailsApi) {
  //   return null;
  // }

  // if (!isLoadingVideoDetailsApi && videoDetailsApiError) {
  //   return (
  //     <div className="flex flex-col items-center gap-4 justify-center w-full h-[35rem]">
  //       <ErrorPageIcon className="w-[20rem] aspect-auto" />
  //       <div className="text-center">
  //         <p className="font-semibold text-[1.4rem]">Something went wrong.</p>
  //         <p className="text-gray-600/80 font-medium">{`Sorry, we cannot find what you're looking for..`}</p>
  //       </div>
  //       <Button
  //         onClick={() => {
  //           window.location.href = '/home';
  //         }}
  //       >
  //         Back to homepage
  //       </Button>
  //     </div>
  //   );
  // }

  return <Transcription />;
};

export default TranscriptionParent;

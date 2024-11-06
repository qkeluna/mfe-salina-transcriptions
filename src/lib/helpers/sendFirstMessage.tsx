import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { useSearchParams } from 'react-router-dom';

type Payload = {
  fileId: string;
  roomId: string;
  generateImage: boolean;
  mode: string;
  transcribed_id: string;
};

const sendFirstMessage = () => {
  const { videoLink } = transcribeStore(['videoLink']);
  const { processed } = useChatWithVideo();
  // const [searchParams] = useSearchParams();
  // const processIdFromParams = searchParams.get('processId') || '';
  // const fileIdFromParams = searchParams.get('fileId') || '';
  // const roomIdFromParams = searchParams.get('roomId') || '';

  // type CommonPayloadType = {
  //   // chat_room_id: string;
  //   chatroomId: string;
  //   mode: 'short_summarize';
  //   message: string;
  //   // file_id: string;
  //   fileId: string;
  //   isGenerateImage: boolean;
  //   transcribed_id: string;
  // };

  const requestPayload = ({
    fileId,
    generateImage,
    mode,
    roomId,
    transcribed_id,
  }: Partial<Payload>) => {
    const commonPayload: Partial<Payload> = {
      roomId,
      mode,
      fileId,
      generateImage,
    };

    if (processed.file_type === 'youtube_link') {
      return {
        ...commonPayload,
        transcribed_id,
        youtube_link: videoLink,
      };
    }

    return commonPayload;
  };

  return {
    requestPayload,
  };
};

export default sendFirstMessage;

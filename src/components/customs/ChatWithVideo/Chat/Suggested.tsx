/* eslint-disable no-underscore-dangle */
import { Send } from '@/assets/icons';
// import { useSendMessage } from '@/hooks/useSendMessage';
import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { useAppEvents } from '@/zustand/stores/AppEvents';
// import { useScrollToBottom } from '@/hooks/useScrollToBottom';
// import { useWebsocketStream } from '@/hooks/useWebsocketStream';
import { useSendMessage } from '@/hooks/useSendMessage';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import BodyText from '../../Typography/BodyText';
import { Flex } from '../../Wrappers';

interface Props {
  suggested: string;
  disabled: boolean;
  styleIfNotChatHistory: string;
}

type PayloadType = {
  // chat_room_id: string;
  chatroomId: string;
  mode: 'search';
  message: string;
  // file_id: string;
  fileId: string;
  isGenerateImage: boolean;
  transcribed_id: string;
};

const Suggested = ({ suggested, styleIfNotChatHistory, disabled }: Props) => {
  // ref
  // const scrollToBottom = useScrollToBottom();
  // const { sendMessage } = useSendMessage();
  const { addConvo, setIsBotDone } = useAppEvents(['addConvo', 'setIsBotDone']);
  const [loading, setLoading] = useState<boolean>(false);
  // const mode = ['summarize', 'outline', 'premise'];

  const { reset: resetChatBotValue } = useChatBotResponseStore();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId') || '';
  const roomId = searchParams.get('roomId') || '';
  const fileID = searchParams.get('fileId') || '';

  // const { handleWebsocketRequest } = useWebsocketStream();
  const { sendMessage } = useSendMessage();

  const sendSuggested = async () => {
    if (loading) return;
    addConvo({ chat: [suggested], type: 'user', suggestedReplies: [''] });
    setLoading(true);
    resetChatBotValue();

    const payload: PayloadType = {
      chatroomId: roomId,
      // chat_room_id: roomId,
      mode: 'search',
      message: suggested,
      // file_id: fileID,
      fileId: fileID,
      transcribed_id: processId,
      isGenerateImage: false,
    };

    setIsBotDone(false);

    sendMessage(payload);
    // scrollToBottom(ref);
    setLoading(false);
  };

  return (
    <Flex
      onClick={sendSuggested}
      key={suggested}
      variant="betweenCentered"
      className={`slide w-full mb-2  rounded-full px-4 py-2 border border-gray-500 hover:bg-gray-200 ${styleIfNotChatHistory} ${
        loading ? 'cursor-wait' : 'cursor-pointer'
      } ${disabled ? 'pointer-events-none opacity-50' : ''}`}
    >
      <BodyText level={5} className="font-medium w-[95%]">
        {suggested}
      </BodyText>
      <Send className="h-4 w-4 [&>path]:fill-black" />
    </Flex>
  );
};

export default Suggested;

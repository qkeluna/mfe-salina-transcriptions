/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-underscore-dangle */
import { useRef } from 'react';
import { IChat } from '@/lib/typings/IBebotChatHistory';
import { Flex } from '../Wrappers';
import LazyLoader from '../LazyLoader/LazyLoader';
import HistoryChatCard from './HistoryChatCard';

interface Props {
  chat: IChat;
  isChatHistoryLoading: boolean;
  chatHistoryRefetch: () => void;
}

const History = ({ chat, isChatHistoryLoading, chatHistoryRefetch }: Props) => {
  // const { getChatHistory } = chatHistoryService();
  // const { chatRoomId, mode } = useMakeWithAiStore();
  const containerRef = useRef(null);

  // const {
  //   data: chatHistory,
  //   isLoading: getChatHistoryDataLoading,
  //   refetch: getChatHistoryRefetch,
  // } = getChatHistory({
  //   payload: {
  //     chat_room_id: chatRoomId!,
  //     agent_name: `salina_default_${mode}`,
  //     limit: 10,
  //   },
  // });

  // const getChatHistoryData = useMemo(() => {
  //   if (chatHistory) {
  //     return chatHistory.pages.flatMap((queryPage) => queryPage.data);
  //   }
  //   return [];
  // }, [chatHistory]);

  return (
    <Flex ref={containerRef} className="break-words pl-4 pr-3">
      {isChatHistoryLoading ? (
        <div className="h-[10rem] bg-red-500/0 w-full">
          <LazyLoader />
        </div>
      ) : (
        <HistoryChatCard chat={chat} refetch={chatHistoryRefetch} />
      )}
    </Flex>
  );
};

export default History;

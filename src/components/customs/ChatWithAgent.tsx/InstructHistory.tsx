/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unescaped-entities */
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo, useRef } from 'react';
import { Flex } from '../Wrappers';
import InstructChatCard from './InstructChatCard';

const InstructHistory = () => {
  const containerRef = useRef(null);
  const {
    agentDetails,
    chat: chatDetails,
    setChat,
  } = useChatStore(['agentDetails', 'chat', 'setChat']);
  const { getMessageThread } = messageThreadService();

  const {
    data: infiniteQueryData,
    // isLoading: getChatHistoryDataLoading,
    // fetchNextPage: getChatHistoryNextPage,
    // hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    // isRefetching: getChatHistoryDataRefetching,
  } = getMessageThread({
    chat_thread_id: agentDetails?.chat_thread_id!,
    sort: 'date-created-desc',
    limit: 100,
    page: 1,
  });

  const getChatHistoryData = useMemo(() => {
    if (infiniteQueryData) {
      const data = infiniteQueryData.pages.flatMap(
        (queryPage) => queryPage.data,
      );

      return data
        ?.map((chatHistory, index) => {
          return {
            ...chatHistory,
            index,
          };
        })
        .filter((chatHistory) => chatHistory.role !== 'user');
      // .sort((a, b) => {
      //   const dateComparison =
      //     new Date(b.date_created).getTime() -
      //     new Date(a.date_created).getTime();

      //   if (dateComparison === 0) {
      //     return b.index - a.index;
      //   }

      //   return dateComparison;
      // });
    }
    return [];
  }, [infiniteQueryData]);

  useEffect(() => {
    if (chatDetails.instruchPanelActive === 'history') getChatHistoryRefetch();
  }, [chatDetails.instruchPanelActive]);

  useEffect(() => {
    setChat({
      ...chatDetails,
      refetchBuboy: getChatHistoryRefetch,
      buboyChatJoinedTextResponse: getChatHistoryData[0]?.content!,
    });
  }, [getChatHistoryData]);

  return (
    <Flex
      ref={containerRef}
      className="flex-col h-[calc(100vh-240px)] gap-4 overflow-auto scrollbar"
    >
      {getChatHistoryData.map((chat) => {
        return <InstructChatCard key={chat._id} chat={chat} />;
      })}
    </Flex>
  );
};

export default InstructHistory;

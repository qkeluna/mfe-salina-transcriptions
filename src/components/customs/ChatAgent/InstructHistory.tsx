/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unescaped-entities */
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo, useRef } from 'react';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useNavigate } from 'react-router-dom';
import LazyLoader from '../LazyLoader/LazyLoader';
import { Flex } from '../Wrappers';
import InstructChatCard from './InstructChatCard';

const InstructHistory = () => {
  // const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const {
    chat: chatDetails,
    setChat,
    setIsLoading,
  } = useChatStore(['chat', 'setChat', 'setIsLoading']);
  const { getMessageThread } = messageThreadService();
  // const { createChatThread } = chatThreadService();
  // const { mutateAsync: createChatThreadMutation } =
  //   useMutation(createChatThread);

  // const ThreadId = searchParams.get('chatThreadId');

  const { currentThreadId } = useAgentListStore(['currentThreadId']);
  // const agentId = searchParams.get('agentId');

  const {
    data: infiniteQueryData,
    isLoading: getChatHistoryDataLoading,
    // fetchNextPage: getChatHistoryNextPage,
    // hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    error: chatHistoryError,
    // isRefetching: getChatHistoryDataRefetching,
  } = getMessageThread({
    chat_thread_id: currentThreadId,
    sort: 'date-created-desc',
    limit: 100,
    page: 1,
  });

  useEffect(() => {
    setIsLoading(getChatHistoryDataLoading);
  }, [getChatHistoryDataLoading, setIsLoading]);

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

  // useEffect(() => {
  //   if (chatDetails.instruchPanelActive === 'history') {
  //     setBuboyResponse(getChatHistoryData[0]?.content!);
  //   }
  // }, [chatDetails.instruchPanelActive]);

  useEffect(() => {
    setChat({
      ...chatDetails,
      // refetchBuboy: getChatHistoryRefetch,
      buboyChatJoinedTextResponse: getChatHistoryData[0]?.content!,
    });
  }, [getChatHistoryData]);

  useEffect(() => {
    if (chatHistoryError) {
      navigate(MAIN_ROUTES.HOME);
    }
  }, [chatHistoryError]);

  return (
    <Flex
      ref={containerRef}
      className="flex-col h-[calc(100vh-150px)] break-words whitespace-pre-line w-full pr-3 overflow-auto gap-4 scrollbar"
    >
      {getChatHistoryDataLoading ? (
        <div className="h-[10rem] bg-red-500/0 w-full">
          <LazyLoader />
        </div>
      ) : (
        getChatHistoryData.map((chat) => {
          return (
            <InstructChatCard
              key={chat._id}
              chat={chat}
              refetch={getChatHistoryRefetch}
            />
          );
        })
      )}
    </Flex>
  );
};

export default InstructHistory;

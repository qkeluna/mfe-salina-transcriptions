/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unescaped-entities */
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo, useRef } from 'react';
import LazyLoader from '../../LazyLoader/LazyLoader';
import { Flex } from '../../Wrappers';
import ShareInstructChatCard from './ShareInstructChatCard';

const ShareInstructHistory = () => {
  // const [searchParams] = useSearchParams();
  const containerRef = useRef(null);
  const {
    chat: chatDetails,
    setChat,
    setIsLoading,
  } = useChatStore(['chat', 'setChat', 'setIsLoading']);
  const { getGuestMessages } = chatThreadService();

  // const { mutateAsync: createGuestChatThreadMutation } = useMutation(
  //   createGuestChatThread,
  // );

  const { currentThreadId } = useAgentListStore(['currentThreadId']);
  // const agentId = searchParams.get('agentId');
  // const ThreadId = searchParams.get('guestChatThreadId');

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       if (!ThreadId) {
  //         const createChatThreadResponse = await createGuestChatThreadMutation({
  //           agent_id: agentId!,
  //         });

  //         const chatThreadId = createChatThreadResponse._id;
  //         setCurrentThreadId(chatThreadId);
  //       } else {
  //         setCurrentThreadId(ThreadId);
  //       }
  //     } catch (error) {
  //       const {errorMessage} = extractServerErrorMessage(error);
  //       toast({
  //         variant: 'destructive',
  //         title: toastLang.error,
  //         description: message,
  //       });
  //     }
  //   };

  //   fetchData();
  // }, []);

  const {
    data: infiniteQueryData,
    isLoading: getChatHistoryDataLoading,
    // fetchNextPage: getChatHistoryNextPage,
    // hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    // isRefetching: getChatHistoryDataRefetching,
  } = getGuestMessages({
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
  //   if (chatDetails.instruchPanelActive === 'history') getChatHistoryRefetch();
  // }, [chatDetails.instruchPanelActive]);

  useEffect(() => {
    setChat({
      ...chatDetails,
      // refetchBuboy: getChatHistoryRefetch,
      buboyChatJoinedTextResponse: getChatHistoryData[0]?.content!,
    });
  }, [getChatHistoryData]);

  return (
    <Flex
      ref={containerRef}
      className="flex-col h-[calc(100vh-150px)] break-words pr-3 whitespace-pre-line w-full overflow-auto gap-4  scrollbar"
    >
      {getChatHistoryDataLoading ? (
        <div className="h-[10rem] bg-red-500/0 w-full">
          <LazyLoader />
        </div>
      ) : (
        getChatHistoryData.map((chat) => {
          return (
            <ShareInstructChatCard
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

export default ShareInstructHistory;

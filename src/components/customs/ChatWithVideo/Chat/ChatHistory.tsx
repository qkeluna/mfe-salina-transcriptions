/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable no-underscore-dangle */
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { salinaChatRoomService } from '@/dataServices/salina/chatHistory';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { IChatroomAutoGenerateRequestPayload } from '@/lib/typings/IBebotChatroom';
import { cn } from '@/lib/utils';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { RefObject, useEffect, useMemo } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
// import { useSendMessage } from '@/hooks/useSendMessage';
// import { useWebsocketStream } from '@/hooks/useWebsocketStream';
// import sendFirstMessage from '@/lib/helpers/sendFirstMessage';
import { useAppEvents } from '@/zustand/stores/AppEvents';
// import { useSendMessage } from '@/hooks/useSendMessage';
import { Assistant, User } from '..';
import AgentSelected from '../../Chat/AgentSelected';
import ContextCleared from '../../Chat/ContextCleared';
import LazyLoader from '../../LazyLoader/LazyLoader';
import ChatBotResponse from './ChatBotResponse';
// import { useAppEvents } from '@/zustand/stores/AppEvents';

const ChatHistory = ({
  parentRef,
}: {
  parentRef?: RefObject<HTMLDivElement>;
}) => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  // const { sendMessage } = useSendMessage();

  // const { requestPayload } = sendFirstMessage();
  // const location = useLocation();
  // const { state } = location;
  const roomIdFromParams = searchParams.get('roomId') || '';
  const fileIdFromParams = searchParams.get('fileId') || '';
  // const processIdFromParams = searchParams.get('processId') || '';
  const { botResponse, setBotResponse } = useChatBotResponseStore();
  const { getInfiniteChatHistory } = salinaChatRoomService();
  const { setchatWithVideoHistory, setRefetchChatHistory } = useChatWithVideo();
  const { autoGenerateChatroomName } = bebotChatroomService();
  const { setChat, chat } = useChatStore(['setChat', 'chat']);
  // const { handleWebsocketRequest } = useWebsocketStream();
  // const { sendMessage } = useSendMessage();

  const { mutateAsync: autoGenerateChatroomNameMutation } = useMutation(
    autoGenerateChatroomName,
  );
  // const chatContainer = document.getElementById('chat-with-video-container');
  const scrollToBottom = useScrollToBottom();

  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const { addConvo } = useAppEvents(['addConvo']);

  const {
    data: infiniteQueryData,
    // isLoading: getChatHistoryDataLoading,
    fetchNextPage: getChatHistoryNextPage,
    hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
  } = getInfiniteChatHistory(
    {
      chat_room_id: roomIdFromParams!,
      page: 1,
      limit: 10,
    },
    roomIdFromParams !== '' &&
      roomIdFromParams !== 'null' &&
      botResponse.isDone, // conditional if this function would be called in the first load
  );

  const getChatHistoryData = useMemo(() => {
    if (infiniteQueryData) {
      const data = infiniteQueryData.pages.flatMap(
        (queryPage) => queryPage.data,
      );

      return data;
    }
    return [];
  }, [infiniteQueryData]);

  const handleAutoGenerateChatroomName = (
    payload: IChatroomAutoGenerateRequestPayload,
  ) => {
    autoGenerateChatroomNameMutation(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries(['chatrooms']);
        // getChatHistoryRefetch();
      },
      // onError: (error: any) => {
      //   toast({
      //     variant: 'destructive',
      //     title: toastLang.error,
      //     description: error.response?.data.message || errorLang.tryAgain,
      //   });
      // },
    });
  };

  useEffect(() => {
    if (getChatHistoryData.length === 2 && !getChatHistoryDataRefetching) {
      handleAutoGenerateChatroomName({
        chat_room_id: roomIdFromParams || '',
        chat: getChatHistoryData[0].content,
        file_id: fileIdFromParams || '',
        remaining_tokens: 100000,
      });
    }

    if (getChatHistoryData.length === 1 && !getChatHistoryDataRefetching) {
      // const response = requestPayload();

      setBotResponse({
        isFetching: true,
        isTyping: true,
      });

      addConvo({ chat: [''], type: 'assistant', suggestedReplies: [''] });

      setTimeout(() => {
        // sendMessage(response);
        // sendMessage(response);
      }, 1000);
    }

    setchatWithVideoHistory(getChatHistoryData);
  }, [getChatHistoryData]);

  // useEffect(() => {
  //   if (!botResponse.isTyping) {
  //     getChatHistoryRefetch();
  //     // queryClient.invalidateQueries({
  //     //   queryKey: ['salina_chat_history', roomIdFromParams],
  //     // });
  //   }
  // }, [botResponse.isTyping]);

  useEffect(() => {
    if (getChatHistoryhasNextPage && topInview) {
      getChatHistoryNextPage();
    }
  }, [topInview]);

  useEffect(() => {
    // if (topInview && parentRef && parentRef.current) {
    //   const container = parentRef.current;
    // container.scrollTo({
    //   top: container.scrollTop + 280,
    //   behavior: 'smooth',
    // });

    //   return;
    // }
    if (
      parentRef &&
      parentRef.current &&
      getChatHistoryData.length !== 0 &&
      !topInview
    ) {
      scrollToBottom(parentRef);
    }
    setChat({
      ...chat,
      refetch: getChatHistoryRefetch,
    });

    setRefetchChatHistory(getChatHistoryRefetch);
  }, [getChatHistoryData]);

  // useEffect(() => {
  //   if (botResponse.isDone) {
  //     console.log(botResponse.isDone);
  //   }
  // }, [botResponse.isDone]);

  if (!roomIdFromParams) return '';

  return (
    <>
      <div className="flex flex-col-reverse">
        {getChatHistoryData.map((chatResponse) => {
          return chatResponse.role.toLowerCase() === 'assistant' ? (
            <>
              <div className="w-full">
                {chatResponse.agent_name &&
                  chatResponse.agent_name.length > 0 && (
                    <div className="w-full">
                      <AgentSelected
                        agentName={
                          chatResponse.agent_name as Array<string | string[]>
                        }
                      />
                    </div>
                  )}
              </div>
              <div>{chatResponse.is_context_cleared && <ContextCleared />}</div>
              <Assistant
                key={`assistant-response-id-${chatResponse._id}`}
                isHistory
                chatResponse={chatResponse}
              />
            </>
          ) : (
            <User
              key={`user-response-id-${chatResponse._id}`}
              chatResponse={chatResponse}
              isHistory
            />
          );
        })}

        <div
          className={cn(
            'hidden',

            getChatHistoryhasNextPage && 'block',
          )}
          ref={topRef}
        >
          <LazyLoader />
        </div>
      </div>
      <ChatBotResponse />
    </>
  );
};

export default ChatHistory;

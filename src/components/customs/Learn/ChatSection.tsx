/* eslint-disable no-underscore-dangle */
import { learnLang } from '@/lib/lang/learnLang';
import { useEffect, useRef } from 'react';
// import { useSearchParams } from 'react-router-dom';
import { useLearnLayout } from '@/zustand/stores/learnStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
// import { useSendMessage } from '@/hooks/useSendMessage';
import ChatHistory from '@/components/customs/ChatWithVideo/Chat/ChatHistory';
// import { useQueryClient } from 'react-query';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
// import Uploaded from '../ChatWithVideo/Uploaded';
import { cn } from '@/lib/utils';
import HeaderLayout from './HeaderLayout';
import { ChatBar } from '../ChatWithVideo';
import { Flex } from '../Wrappers';
// import Uploaded from '../ChatWithVideo/Uploaded';

const ChatSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  // const queryClient = useQueryClient();
  // const { chatHistory, getChatHistory } = useGetChatHistory();
  const { layout, setLayout } = useLearnLayout();
  // const [searchParams] = useSearchParams();
  // const roomId = searchParams.get('roomId');
  // const fileId = searchParams.get('fileId');
  // const { getSuggestedReplies } = useSendMessage();
  // const { chatHistory } = useGetChatHistory();

  const { processed, chatWithVideoHistory } = useChatWithVideo();
  const { botResponse } = useChatBotResponseStore();
  const { setSelectedAgent } = useChatroomStore();
  const scrollToBottom = useScrollToBottom();
  // const { setchatWithVideoHistory } = useChatWithVideo();

  const layoutHeight =
    !layout?.transcriptSummary.open || layout.activeLayout === 'oneThird'
      ? 'h-[calc(100vh-12.5rem)] pb-44'
      : 'h-[calc(100vh-29.5rem)]';
  const isChatbarEnabled =
    !layout?.transcriptSummary.open || layout.activeLayout === 'oneThird';

  const closeSection = () => {
    const updateLayout: any = {
      ...layout,
      chat: {
        ...layout.chat,
        open: false,
      },
    };

    setLayout(updateLayout);
  };

  // const retriveChatHistory = async () => {
  //   if (
  //     botResponse.isDone ||
  //     (!botResponse.isTyping &&
  //       processed.progress_bar.percentDone === '100%' &&
  //       processed.process_status === 'done')
  //   ) {
  //     await getSuggestedReplies(roomId!, fileId!);
  //     queryClient.invalidateQueries({
  //       queryKey: ['salina_chat_history', roomId!],
  //     });

  //     setBotResponse({ isTyping: false });
  //   }
  // };

  // useEffect(() => {
  //   if (!roomId) return;

  //   retriveChatHistory();
  // }, [roomId, botResponse.isDone, processed.process_status]);

  useEffect(() => {
    if (
      processed.progress_bar.percentDone === '100%' &&
      processed.process_status === 'done'
    ) {
      setTimeout(() => {
        scrollToBottom(containerRef);
      }, 100);
    }
  }, [botResponse.chatJoinedTextResponse, botResponse.isTyping]);

  useEffect(() => {
    if (
      chatWithVideoHistory &&
      chatWithVideoHistory.length > 0 &&
      Array.isArray(chatWithVideoHistory[0].agent_name) &&
      chatWithVideoHistory[0].agent_name.length > 0
    ) {
      if (
        typeof chatWithVideoHistory[0].agent_name[0] === 'string' &&
        chatWithVideoHistory[0].agent_name.length === 1
      ) {
        setSelectedAgent(chatWithVideoHistory[0].agent_name[0] as string);
      } else if (
        typeof chatWithVideoHistory[0].agent_name[1] === 'string' &&
        chatWithVideoHistory[0].agent_name.length === 2 &&
        chatWithVideoHistory[0].agent_name[0].length === 0
      ) {
        setSelectedAgent(chatWithVideoHistory[0].agent_name[1] as string);
      } else if (
        chatWithVideoHistory[0].agent_name.length === 2 &&
        typeof chatWithVideoHistory[0].agent_name[1] === 'string'
      ) {
        setSelectedAgent(chatWithVideoHistory[0].agent_name[1] as string);
      } else if (
        chatWithVideoHistory[0].agent_name.length === 2 &&
        Array.isArray(chatWithVideoHistory[0].agent_name[1])
      ) {
        setSelectedAgent('');
      } else if (
        Array.isArray(chatWithVideoHistory[0].agent_name) &&
        chatWithVideoHistory[0].agent_name.length === 0
      ) {
        setSelectedAgent('');
      } else {
        setSelectedAgent('');
      }
    }
  }, [chatWithVideoHistory]);

  return (
    <div
      className={`bg-white overflow-hidden relative h-full w-full shadow rounded-md ${
        !layout.chat.open && 'hidden'
      }`}
    >
      <HeaderLayout
        isFor="chat"
        onClose={closeSection}
        isClosable
        headerClassName="h-[60px]"
      >
        {learnLang.headerTitle.chat}
      </HeaderLayout>

      <div
        ref={containerRef}
        className={cn(
          `bg-red-400/0 px-4 scrollbar flex flex-col-reverse ${layoutHeight}`,
        )}
      >
        <div>
          {/* <Uploaded isHistory /> */}
          <ChatHistory parentRef={containerRef} />
        </div>
      </div>

      {isChatbarEnabled && (
        <Flex
          variant="centered"
          className="w-full h-fit absolute bottom-0 left-0 bg-red-500/0"
        >
          <div
            className={cn(
              'max-w-[36rem] w-full mx-4 p-4 rounded-lg bg-background-500',
              (layout.activeLayout === 'half' ||
                layout.activeLayout === 'oneThird' ||
                layout.activeLayout === 'threeForth') &&
                'max-w-[auto] mx-0',
            )}
          >
            <ChatBar
              ref={containerRef}
              isReused
              id={
                chatWithVideoHistory && chatWithVideoHistory.length > 0
                  ? chatWithVideoHistory[0]._id
                  : ''
              }
            />
          </div>
        </Flex>
      )}
    </div>
  );
};

export default ChatSection;

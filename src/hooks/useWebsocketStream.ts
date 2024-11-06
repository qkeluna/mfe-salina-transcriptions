/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { useToast } from '@/components/ui/use-toast';
import { CONFIG } from '@/config/config';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { IChat, MessageType } from '@/lib/typings/IBebotChatHistory';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useWebsocketStore } from '@/zustand/stores/webSocketStore';
import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
// import { useAppEvents } from '@/zustand/stores/AppEvents';
import { WebSockectPayload } from '@/lib/typings/IWebSocket';
import { useSendMessage } from './useSendMessage';

export const useWebsocketStream = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { getChatHistory } = chatHistoryService();
  const { updateChatRoom } = bebotChatroomService();
  // const { reset } = useAppEvents();
  const location = useLocation();
  const { pathname } = location;

  const isInChatWithVideo = pathname.includes('/video/chat');

  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);
  const { currentRoomId } = useChatroomStore();
  const { user } = useAuthStore();
  const { selectedModel, selectedSearchSource } = useMainStore([
    'selectedModel',
    'selectedSearchSource',
  ]);
  const { setChatSocket, stop, setStop } = useWebsocketStore();
  const { setIsBotTyping, setIsLoading, setIsDoneFetching } = useChatStore([
    'setIsBotTyping',
    'setIsLoading',
    'setIsDoneFetching',
  ]);
  const { logsParameter } = useLogStore();

  const [searchParams] = useSearchParams();
  const query = searchParams.get('query');
  const fileID = searchParams.get('fileID');
  const roomIdFromParams = searchParams.get('roomId');
  const aiSearch = searchParams.get('search');
  const { setBotResponse: setBotResponseStore, reset: resetBotResponseStore } =
    useChatBotResponseStore();
  const { refetchChatHistory } = useChatWithVideo();
  const { getSuggestedReplies } = useSendMessage();
  const [botResponse, setBotResponse] = useState('');
  // const [isBotTyping, setIsBotTyping] = useState(false);
  // const [stopResponse, setStopResponse] = useState(false);
  // const [currentWebsocket, setCurrentWebsocket] = useState<WebSocket>();

  const {
    data: chatHistory,
    isLoading,
    fetchNextPage,
    hasNextPage,
    refetch: chatHistoryRefresh,
  } = getChatHistory(
    {
      payload: {
        chat_room_id: currentRoomId!,
        page: 1,
        limit: 10,
      },
    },
    // currentRoomId
    //   ? {
    //       chat_room_id: currentRoomId,
    //       page: 1,
    //       limit: 10,
    //     }
    //   : undefined,
  );

  const getChatHistoryData = useMemo(() => {
    if (chatHistory) {
      return chatHistory.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatHistory]);

  const chatData =
    getChatHistoryData &&
    getChatHistoryData.length > 0 &&
    getChatHistoryData
      .map((item: IChat) => {
        return {
          id: item._id,
          message: item.content,
          type: item.role,
          // sourceContent:
          //   item.sources && item.sources.length > 0 ? item.sources : [],
          suggestion: item.suggested_replies,
          file: item.files && item.files.length > 0 ? item.files : undefined,
          // isSummarizedText: true,
          isContextCleared: item.is_context_cleared,
          feedback: item.feedback,
          isAgentSelected: item.is_agent_selected,
          agentName: item.agent_name,
          imageUrl: item.image_url,
          imageErrorMsg: item.error_message,
          scrapedLinks: item.scraped_links,
          createdDate: item.date_created,
        };
      })
      .reverse();

  const [messages, setMessages] = useState<MessageType[]>(
    chatData || [
      {
        type: 'user',
        id: '0',
        message: query || '',
        file: undefined,
        feedback: null,
      },
    ],
  );

  const handleUpdateChatroom = async (
    chat_room_id: string,
    isSummarized?: boolean,
    model?: string,
  ) => {
    try {
      await updateChatroomMutation({
        chat_room_id,
        is_summarized: isSummarized,
        model_id:
          model === 'gpt-3.5-turbo-16k'
            ? '65264163b9e834b0b9cfc997'
            : model === 'gpt-4'
              ? '6526414bb9e834b0b9cfc996'
              : undefined,
      });
      queryClient.invalidateQueries(['chatrooms']);
    } catch (error) {
      console.error(error);
    }
  };

  const handleWebsocketRequest = ({
    isChatWithVideo,
    chat_room_id,
    file_id,
    isGenerateImage,
    agent_name,
    message,
    mode,
    transcribed_id,
    youtube_link,
  }: WebSockectPayload) => {
    const socket = new WebSocket(`${CONFIG.WS_LLM_URL}/${chat_room_id}`);
    setChatSocket(socket);
    setIsLoading(true);

    // console.log({ isGenerateImage });

    resetBotResponseStore();

    setBotResponseStore({
      isDone: false,
      isTyping: true,
      isFetching: true,
    });

    if (stop) {
      setStop(false);
    }

    setMessages((prev) => [
      ...prev,
      { type: 'assistant', id: '1', message: '', feedback: null },
    ]);

    socket.onopen = () => {
      // console.log('websocket connected');
      const commonPayload = {
        file_id: file_id !== '' ? file_id : undefined,
        user_id: user ? user._id : '',
        chat_room_id,
        access_token: user ? user.token : '',
        model: selectedModel,
        mode,
        remaining_tokens: 100000,
        is_ai_search:
          !selectedSearchSource ||
          (selectedSearchSource && selectedSearchSource.key === 'salina')
            ? false
            : !!(
                (aiSearch ||
                  (selectedSearchSource &&
                    selectedSearchSource.key !== 'salina')) &&
                !isGenerateImage
              ),
        selected_focus:
          selectedSearchSource && selectedSearchSource.key !== 'salina'
            ? selectedSearchSource.key
            : 'any',
        timezone: logsParameter?.timezone,
        use_image_generator: isGenerateImage,
        message: message || query,
        agent_name: agent_name || undefined,
      };

      if (isChatWithVideo) {
        socket.send(
          JSON.stringify({
            ...commonPayload,
            transcribed_id: transcribed_id ?? '',
            platform: 'salina',
            youtube_link,
          }),
        );
      } else {
        socket.send(
          JSON.stringify({
            ...commonPayload,
            platform: fileID ? 'kurii' : 'bebot',
          }),
        );
      }
    };

    socket.onmessage = (event) => {
      // console.log('receiving message');
      // console.log(socket.readyState);
      const content = JSON.parse(event.data.startsWith('{') && event.data);

      if (content.content) {
        setIsBotTyping(true);

        setBotResponseStore({
          isFetching: false,
          chatJoinedTextResponse: content.content ? content.content : '',
        });
      }

      setBotResponse(
        (prev) => `${prev}${content.content ? content.content : ''}`,
      );

      if (event.data.includes('Signal: Request received...')) {
        setBotResponseStore({
          canStopGenerate: true,
        });
      }

      if (
        event.data.includes('Streaming has successfully generated') ||
        event.data.includes('Stream Response Successful')
      ) {
        if (isChatWithVideo) {
          refetchChatHistory();
          getSuggestedReplies(roomIdFromParams!, fileID!);
          setBotResponseStore({
            hasSuggestedReply: false,
          });
          socket.send('stop');
          socket.close();
        } else {
          resetBotResponseStore();
          setIsDoneFetching(true);
          queryClient.invalidateQueries(['chat_history']);
          chatHistoryRefresh();
          setIsBotTyping(false);
          setIsLoading(false);
          setBotResponse('');
          socket.send('stop');
          socket.close();
        }

        setStop(false);
      }

      if (stop) {
        // console.log('stoop');
        // chatHistoryRefresh();

        setBotResponse('');
        setIsBotTyping(false);
        setIsLoading(false);
        queryClient.invalidateQueries(['chatrooms']);
      }
    };

    socket.onerror = () => {
      socket.close();
      resetBotResponseStore();
      // console.log('cant connect to websocket');
      toast({
        variant: 'destructive',
        title: 'Connection Error',
        description: `Cannot establish websocket connection`,
      });

      // console.log(event);
    };

    socket.onclose = () => {
      // console.log('websocket closed');
      setStop(false);
      chatHistoryRefresh();
      setBotResponse('');
      setIsBotTyping(false);
      setIsLoading(false);
      queryClient.invalidateQueries(['chatrooms']);

      if (mode === 'short_summarize') {
        handleUpdateChatroom(chat_room_id as string, true);
      }

      if (isGenerateImage && isChatWithVideo) {
        refetchChatHistory();
        getSuggestedReplies(roomIdFromParams!, fileID!);
        setBotResponseStore({
          hasSuggestedReply: false,
          isFetching: false,
        });
      }
    };

    setTimeout(() => {
      if (socket.readyState === 3 && isInChatWithVideo) {
        // socket.close();
        handleWebsocketRequest({
          chat_room_id,
          file_id,
          isGenerateImage,
          agent_name,
          message,
          mode,
          transcribed_id,
          youtube_link,
        });
      }
    }, 6000);

    // clearTimeout(timer);
  };

  return {
    handleWebsocketRequest,
    botResponse,
    setBotResponse,
    messages,
    setMessages,
    isLoading,
    fetchNextPage,
    hasNextPage,
    chatHistoryRefresh,
    getChatHistoryData,
    chatHistory,
    chatData,
  };
};

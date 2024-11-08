/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import ChatBotChat from '@/components/customs/ChatAgent/ChatBotChat';
import InstructBot from '@/components/customs/ChatAgent/InstructBot';
import { Flex } from '@/components/customs/Wrappers';
import { agentServices } from '@/dataServices/buboy/agentServices';
// import { chatStore } from '@/zustand/stores/chatStore';
// import { useEffect } from 'react';
// import { toast } from '@/components/ui/use-toast';
// import { errorLang } from '@/lib/lang/errorLang';
// import { toastLang } from '@/lib/lang/toastLang';
import ShareChatBotChat from '@/components/customs/ChatAgent/ShareAgentChat/ShareChatBotChat';
import ShareInstructBot from '@/components/customs/ChatAgent/ShareAgentChat/ShareInstructBot';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useEffect } from 'react';
import { useMutation } from 'react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
// import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatStore } from '@/zustand/stores/chatStore';

const ShareAgents = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { shareAgents } = agentServices();
  const {
    createChatThread,
    getChatThread,
    createGuestChatThread,
    getGuestChatThread,
  } = chatThreadService();
  const { user } = useAuthStore();
  const { setThreadId, setCurrentThreadId } = useAgentListStore([
    'setThreadId',
    'setCurrentThreadId',
  ]);
  const { setBuboyResponse, chat, setChat } = useChatStore([
    'setBuboyResponse',
    'chat',
    'setChat',
  ]);

  const agent = params.get('agent');
  const agentId = params.get('agentId');
  const shareId = params.get('share_id');
  const chatThreadId = params.get('chatThreadId');
  const guestChatThreadId = params.get('guestChatThreadId');

  const { mutateAsync: createChatThreadMutation } =
    useMutation(createChatThread);

  const { mutateAsync: createGuestChatThreadMutation } = useMutation(
    createGuestChatThread,
  );

  // const currentURL = window.location.href;

  const getAgent = async () => {
    try {
      const response = await shareAgents({ share_id: shareId! });
      if (response.success) {
        if (user.is_user_verified) {
          const createChatThreadResponse = await createChatThreadMutation({
            agent_id: response.data[0].agent[0]._id,
          });
          const getChatThreadResponse = await getChatThread({
            chat_thread_id: createChatThreadResponse._id,
          });

          setCurrentThreadId(
            getChatThreadResponse.data[0].chat_thread_id[0]._id,
          );
          setThreadId(getChatThreadResponse.data[0].chat_thread_id[0]._id);

          const URL = `/shared?agent=${agent}&agentId=${agentId}&share_id=${shareId}&chatThreadId=${getChatThreadResponse.data[0].chat_thread_id[0]._id}`;
          setBuboyResponse('');
          setChat({ ...chat, instruchPanelActive: 'result' });
          navigate(URL);
        } else {
          const createGuestChatThreadResponse =
            await createGuestChatThreadMutation({
              agent_id: response.data[0].agent[0]._id,
            });
          const getGuestChatThreadResponse = await getGuestChatThread({
            chat_thread_id: createGuestChatThreadResponse._id,
            sort: 'date-created-desc',
          });
          setCurrentThreadId(
            getGuestChatThreadResponse.data[0].chat_thread_id[0]._id,
          );
          setThreadId(getGuestChatThreadResponse.data[0].chat_thread_id[0]._id);
          const URL = `/shared?agent=${agent}&agentId=${agentId}&share_id=${shareId}&guestChatThreadId=${getGuestChatThreadResponse.data[0].chat_thread_id[0]._id}`;
          setBuboyResponse('');
          setChat({ ...chat, instruchPanelActive: 'result' });
          navigate(URL);
        }
      }
      return response;
    } catch (error) {
      // const { message } = extractServerErrorMessage(error);

      // toast({
      //   variant: 'destructive',
      //   title: toastLang.error,
      //   description: message || errorLang.tryAgain,
      // });

      if (user.is_user_verified) {
        navigate(MAIN_ROUTES.HOME);
      } else {
        navigate(AUTH_ROUTES.LOGIN);
      }
    }
  };

  useEffect(() => {
    if (shareId) {
      getAgent();
    }
  }, [shareId, navigate]);

  return (
    <div
      className={`bg-input-and-foreground-main h-screen overflow-hidden ${
        !user.is_user_verified && ' border-none overflow-x-hidden'
      }`}
    >
      {user.is_user_verified && chatThreadId && (
        <Flex
          variant="centered"
          className={`flex-col relative gap-4 overflow-hidden ${
            agent === 'chat_bot' && 'mt-4'
          }`}
        >
          {agent === 'chat_bot' && <ChatBotChat />}
          {agent === 'instruct_bot' && <InstructBot />}
        </Flex>
      )}
      {!user.is_user_verified && guestChatThreadId && (
        <Flex
          variant="centered"
          className={`flex-col gap-4 w-screen relative ${
            agent === 'chat_bot' && 'mt-14'
          } overflow-hidden`}
        >
          {agent === 'chat_bot' && <ShareChatBotChat />}
          {agent === 'instruct_bot' && <ShareInstructBot />}
        </Flex>
      )}
    </div>
  );
};

export default ShareAgents;

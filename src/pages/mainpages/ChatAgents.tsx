/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import ChatBotChat from '@/components/customs/ChatAgent/ChatBotChat';
import InstructBot from '@/components/customs/ChatAgent/InstructBot';
import { Flex } from '@/components/customs/Wrappers';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

const ChatAgents = () => {
  const { chat, setChat } = useChatStore(['chat', 'setChat']);

  const [searchParams] = useSearchParams();
  const location = useLocation();
  const agent = searchParams.get('agent');

  useEffect(() => {
    if (agent?.includes('chatbot')) {
      setChat({
        ...chat,
        chatWithAgentsNavActive: 'chat',
      });
    } else {
      setChat({
        ...chat,
        chatWithAgentsNavActive: '',
      });
    }
  }, [location]);

  return (
    <div className={`h-auto `}>
      {/* {agent === 'chatbot' && (
        <div className="flex gap-3 items-center ">
          <h1 className="font-medium text-lg flex items-2center gap-3">
            <span
              className="cursor-pointer"
              onClick={() => navigate(`${MAIN_ROUTES.AGENTS.MY_AGENTS}`)}
            >
              My Agents
            </span>{' '}
            <ArrowDownHalfTriangle className="w-4 -rotate-90" />{' '}
            <span className="font-semibold">{ellipseText(botName, 50)}</span>
          </h1>
          {user._id === agentUserId && (
            <Button
              variant="outline"
              onClick={() => {
                if (agent === 'chatbot') {
                  window.location.href = `${MAIN_ROUTES.AGENTS.VIEW_CHAT_BOT}?agent=${id}&thread=${chatThreadId}`;
                } else {
                  window.location.href = `${MAIN_ROUTES.AGENTS.VIEW_INSTRUCT_BOT}?agent=${id}&thread=${chatThreadId}`;
                }
              }}
            >
              <span className="flex items-center justify-center gap-1 text-xs font-medium">
                Edit Agent
              </span>
            </Button>
          )}
        </div>
      )} */}

      <div className={`bg-input-and-foreground-main rounded-lg  h-full `}>
        <Flex
          variant="centered"
          className={`flex-col relative h-full gap-4 ${
            agent === 'chatbot' && 'pt-4'
          }`}
        >
          {agent === 'chatbot' && <ChatBotChat />}
          {agent === 'instructbot' && <InstructBot />}
        </Flex>
      </div>
    </div>
  );
};

export default ChatAgents;

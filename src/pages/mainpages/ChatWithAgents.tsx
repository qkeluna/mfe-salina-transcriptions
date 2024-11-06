import { ChatBubble } from '@/assets/icons';
import ChatWithAgentNav, {
  INavRoutes,
} from '@/components/customs/ChatNav/ChatWithAgentNav';
import ChatBot from '@/components/customs/ChatWithAgent.tsx/ChatBot';
import InstructBot from '@/components/customs/ChatWithAgent.tsx/InstructBot';
import { Flex } from '@/components/customs/Wrappers';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { BookIcon, Wand } from 'lucide-react';
import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

const ChatWithAgents = () => {
  const { chat, setChat } = useChatStore(['chat', 'setChat']);
  const { setShowAgentSidebar } = useMainStore(['setShowAgentSidebar']);

  const [params] = useSearchParams();
  const location = useLocation();

  const agent = params.get('agent');

  const navRoutes: INavRoutes[] = [
    {
      path: '/chat',
      icon: <ChatBubble className="w-3.5" />,
      name: 'Chat',
      key: 'chat',
      onClick: () => {
        if (agent?.includes('chatbot')) return;
        setShowAgentSidebar(false);
        setChat({
          ...chat,
          instructChatActive: !chat.instructChatActive,
          chatWithAgentsNavActive:
            chat.chatWithAgentsNavActive === 'chat' ? '' : 'chat',
        });
      },
    },
    {
      path: `/learn`,
      icon: <BookIcon className="w-3.5 text-[#3738A8]" />,
      name: 'Learn',
      key: 'learn',
      disable: true,
    },
    {
      path: `/create`,
      icon: <Wand className="w-3.5 text-[#3738A8]" />,
      name: 'Create',
      key: 'create',
      disable: true,
    },
  ];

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
    <Flex variant="centered" className="flex-col gap-4">
      <div className="flex">
        <ChatWithAgentNav
          activeState={chat.chatWithAgentsNavActive}
          navRoutes={navRoutes}
        />
      </div>
      {agent === 'chatbot' && <ChatBot />}
      {agent === 'instructbot' && <InstructBot />}
    </Flex>
  );
};

export default ChatWithAgents;

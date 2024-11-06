/* eslint-disable react/no-unescaped-entities */
import { BookIcon, Buboy } from '@/assets/icons';
import { useChatStore } from '@/zustand/stores/chatStore';
import ChatWithAgentNav, { INavRoutes } from '../ChatNav/ChatWithAgentNav';
import { Flex } from '../Wrappers';
import InstructHistory from './InstructHistory';
import InstructResult from './InstructResult';

const InstructRightPanel = () => {
  const { chat, setChat } = useChatStore(['chat', 'setChat']);

  const navRoutes: INavRoutes[] = [
    {
      path: `/result`,
      icon: <Buboy className="w-3.5 fill-[#3738A8] text-[#3738A8]" />,
      name: 'Result',
      key: 'result',
      onClick: () => {
        setChat({ ...chat, instruchPanelActive: 'result' });
      },
    },
    {
      path: `/history`,
      icon: <BookIcon className="w-3.5 text-[#3738A8]" />,
      name: 'History',
      key: 'history',
      onClick: () => {
        setChat({ ...chat, instruchPanelActive: 'history' });
      },
    },
  ];

  return (
    <Flex className="w-full h-full flex-col gap-4 bg-[#E8EDF2] p-4">
      <div>
        <ChatWithAgentNav
          activeState={chat.instruchPanelActive}
          containerBg="bg-[#F1F5F9]"
          navRoutes={navRoutes}
        />
      </div>
      <div className="h-full w-full">
        {/* card */}
        {chat.instruchPanelActive === 'history' ? (
          <InstructHistory />
        ) : (
          <InstructResult />
        )}
      </div>
    </Flex>
  );
};

export default InstructRightPanel;

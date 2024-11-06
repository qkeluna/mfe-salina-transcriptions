/* eslint-disable react/no-unescaped-entities */
import { useChatStore } from '@/zustand/stores/chatStore';
// import { useEffect } from 'react';
import Result from '@/assets/icons/Result';
import WorkHistory from '@/assets/icons/WorkHistory';
import { Flex } from '../../Wrappers';
// import InstructHistory from './InstructHistory';
// import InstructResult from './InstructResult';
import ChatWithAgentNav, { INavRoutes } from '../../ChatNav/ChatWithAgentNav';
import ShareInstructHistory from './ShareInstructHistory';
import ShareInstructResult from './ShareInstructResult';

const ShareInstructRightPanel = () => {
  const { chat, setChat, isLoading } = useChatStore([
    'chat',
    'setChat',
    'isLoading',
  ]);

  const navRoutes: INavRoutes[] = [
    {
      path: `/result`,
      icon: (
        <Result
          className={`w-4 h-4 ${
            chat.instruchPanelActive === 'result'
              ? 'text-primary-500 stroke-primary-500 '
              : 'text-black stroke-textPrimary-400'
          } ${isLoading && 'pointer-events-none opacity-30'}`}
        />
      ),
      name: 'Results',
      key: 'result',
      onClick: () => {
        setChat({ ...chat, instruchPanelActive: 'result' });
      },
    },
    {
      path: `/history`,
      icon: (
        <WorkHistory
          className={`w-4 h-4 ${
            chat.instruchPanelActive === 'history'
              ? 'text-primary-500 stroke-primary-500 '
              : 'text-black stroke-textPrimary-400'
          }`}
        />
      ),
      name: 'History',
      key: 'history',
      onClick: () => {
        setChat({ ...chat, instruchPanelActive: 'history' });
      },
    },
  ];

  return (
    <Flex className="w-auto h-full flex-col gap-4 pl-4 pt-4">
      <div>
        <ChatWithAgentNav
          activeState={chat.instruchPanelActive}
          containerBg="bg-home-card"
          navRoutes={navRoutes}
        />
      </div>
      <div className="h-full w-full">
        {/* card */}
        {chat.instruchPanelActive === 'history' ? (
          <ShareInstructHistory />
        ) : (
          <ShareInstructResult />
        )}
      </div>
    </Flex>
  );
};

export default ShareInstructRightPanel;

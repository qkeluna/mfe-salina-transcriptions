/* eslint-disable react/no-unescaped-entities */
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AgentSidebar from '../Sidebar/AgentSidebar';
import { Flex } from '../Wrappers';
import Chat from './Chat';
import InstructLeftPanel from './InstructLeftPanel';
import InstructRightPanel from './InstructRightPanel';

const InstructBot = () => {
  const [searchParams] = useSearchParams();
  const chatRoomId = searchParams.get('chatRoomId');
  const agentId = searchParams.get('agentId');

  const { getAgentsDao } = userAgentService();

  const { setCurrentRoomId } = useChatroomStore();
  const { setAgentDetails, payloads, setPayloads, chat, setChat } =
    useChatStore([
      'setAgentDetails',
      'payloads',
      'setPayloads',
      'chat',
      'setChat',
    ]);
  const { showAgentSidebar } = useMainStore(['showAgentSidebar']);

  const getAgentDetails = async () => {
    if (!agentId) return;
    try {
      const data = await getAgentsDao({
        _id: agentId,
      });

      setAgentDetails(data.data[0]);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!agentId && !chatRoomId) return;
    setPayloads({
      ...payloads,
      agentId,
      chatRoomId,
    });

    setCurrentRoomId(chatRoomId!);
    setChat({ ...chat, instructChatActive: false });
    getAgentDetails();
  }, [agentId, chatRoomId]);

  return (
    <Flex className="flex flex-1 h-full w-full gap-4">
      {chat.instructChatActive && chat.chatWithAgentsNavActive === 'chat' && (
        <Chat />
      )}
      {showAgentSidebar && chat.instructChatActive ? (
        // <AgentSidebar platform="buboy" />
        <div className="hidden">asad</div>
      ) : (
        <div className="bg-white w-full h-[calc(100vh-146px)] flex flex-col items-center justify-start relative rounded-lg overflow-y-auto scrollbar">
          <Flex className="h-full">
            {/* left side */}
            <InstructLeftPanel />
            {!showAgentSidebar && <InstructRightPanel />}
          </Flex>
        </div>
      )}
      {showAgentSidebar && <AgentSidebar platform="buboy" />}
    </Flex>
  );
};

export default InstructBot;

import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AgentSidebar from '../Sidebar/AgentSidebar';
import { Flex } from '../Wrappers';
import Chat from './Chat';

const ChatBot = () => {
  const [searchParams] = useSearchParams();
  const chatRoomId = searchParams.get('chatRoomId');
  const agentId = searchParams.get('agentId');

  const { getAgentsDao } = userAgentService();

  const { setCurrentRoomId } = useChatroomStore();

  const { setAgentDetails, payloads, setPayloads } = useChatStore([
    'setAgentDetails',
    'payloads',
    'setPayloads',
  ]);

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
    getAgentDetails();
  }, [agentId, chatRoomId]);

  return (
    <Flex className="flex flex-1 w-full gap-4">
      <Chat />
      <AgentSidebar platform="buboy" width="300px" />
    </Flex>
  );
};

export default ChatBot;

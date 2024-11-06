import { userAgentService } from '@/dataServices/buboy/userAgent';
// import { agentListStore } from '@/zustand/stores/agentStore';
// import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Flex } from '../Wrappers';
import ChatBotChat from './ChatBotChat';

const ChatBot = () => {
  const [searchParams] = useSearchParams();
  const chatRoomId = searchParams.get('chatThreadId');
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
    <Flex>
      <ChatBotChat />
    </Flex>
  );
};

export default ChatBot;

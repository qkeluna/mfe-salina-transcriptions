import { useAppEvents, IChat } from '@/zustand/stores/AppEvents';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { Assistant, User } from '@/components/customs/ChatWithVideo';

const ChatBotResponse = () => {
  const { convo } = useAppEvents(['convo']);
  const { botResponse } = useChatBotResponseStore();

  return (
    <div>
      {convo?.map(
        (chat: IChat) =>
          chat.type === 'user' && <User key={chat.chat_id} chat={chat} />,
      )}

      {convo.length !== 0 && (
        <Assistant
          key="assistan-typing-key-1"
          isAssistantTyping={botResponse.isTyping}
          response={botResponse.chatJoinedTextResponse}
        />
      )}
    </div>
  );
};

export default ChatBotResponse;

import { useChatStore } from '@/zustand/stores/chatStore';
import AnimatedButton from '../Chat/AnimatedButton';
import Heading from '../Typography/Heading';

interface Props {
  suggestedReplies: any;
  onClick?: (suggestedReply: string) => void;
}

const ChatSuggestedReply = ({ suggestedReplies, onClick }: Props) => {
  const { chat } = useChatStore(['chat']);

  return (
    <div className="my-4 w-full">
      <Heading className="font-semibold mb-4" level={6}>
        Related
      </Heading>
      <div className="flex flex-col items-start justify-evenly gap-2">
        {suggestedReplies.map((item: string, idx: number) => (
          <AnimatedButton
            key={`suggested-${item}`}
            id={`suggested-reply-main-chat-route-${idx}`}
            item={item}
            onClick={() => {
              if (onClick && !chat.botIsTyping) {
                onClick(item);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default ChatSuggestedReply;

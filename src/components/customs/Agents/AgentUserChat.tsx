import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CONFIG } from '@/config/config';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useRef } from 'react';
import { ProfileAvatar } from '@/assets/icons';
import AgentMessageActions from './AgentMessageActions';

interface Props {
  message: string;
  id: string;
  isBotTyping?: boolean;
  refetch?: () => void;
  agentStatus?: string;
  // handleDeleteChat: (payload: IDeleteChatRequestPayload) => void;
  // feedback: boolean | null;
  // handleChatFeedback: (payload: IChatFeedbackRequestPayload) => void;
}

const AgentUserChat = ({
  message,
  id,
  isBotTyping,
  refetch,
  agentStatus,
}: Props) => {
  const { user } = useAuthStore();
  const currentRef = useRef<HTMLDivElement>(null);
  return (
    <div className="flex flex-col items-end max-w-[75%] gap-2 my-4">
      <div className="flex items-center gap-2">
        <span className="text-secondary-500 text-sm font-medium truncate break-all max-w-[200px]">
          {ellipseText(user?.username, 20)}
        </span>
        <Avatar className="h-8 w-8">
          <AvatarImage
            src={`${CONFIG.API_URL}${user?.profile_image}` || ''}
            alt="user"
          />
          <AvatarFallback>
            <ProfileAvatar className="w-7" />
          </AvatarFallback>
        </Avatar>
      </div>
      <div
        className="bg-gray-200 w-full text-left px-4 py-2 rounded-lg text-sm overflow-hidden whitespace-normal break-words"
        ref={currentRef}
      >
        <div ref={currentRef} className="">
          {message}
        </div>

        <AgentMessageActions
          className="items-start justify-start"
          chatId={id}
          innerText={currentRef?.current?.innerText}
          isAssistant
          refetch={refetch}
          isBotTyping={isBotTyping}
          agentStatus={agentStatus}
        />

        {/* {id !== '0' && (
          <MessageActions
            className="items-end justify-end"
            handleDeleteChat={handleDeleteChat}
            chatId={id}
            isAssistant={false}
            innerText={currentRef?.current?.innerText}
            feedback={feedback}
            handleChatFeedback={handleChatFeedback}
          />
        )} */}
      </div>
    </div>
  );
};

export default AgentUserChat;

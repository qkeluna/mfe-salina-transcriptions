import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import { useChatBotBuilderStore } from '@/zustand/stores/chatBotBuilderStore';
import { useState } from 'react';
import {
  AiFillDislike,
  AiFillLike,
  AiOutlineCopy,
  AiOutlineDelete,
  AiOutlineDislike,
  AiOutlineLike,
  AiOutlineShareAlt,
} from 'react-icons/ai';
// import { useQueryClient } from 'react-query';
import { useLocation } from 'react-router-dom';

interface Props {
  className?: string;
  chatId: string;
  isAssistant: boolean;
  innerText?: string;
  feedback?: boolean | null;
  welcomeMessage?: boolean;
  refetch?: () => void;
  isBotTyping?: boolean;
  agentStatus?: string;
}

const AgentMessageActions = ({
  className,
  chatId,
  isAssistant,
  innerText,
  feedback,
  welcomeMessage,
  refetch,
  isBotTyping,
  agentStatus,
}: Props) => {
  const { handleBuboyDeleteChat } = useChatHooks();
  const { setIsError } = useChatBotBuilderStore();
  // const queryClient = useQueryClient();
  const { pathname } = useLocation();
  const instruct = pathname.includes('/instruct-bot');
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const handleDeleteChat = async () => {
    setIsDeleteLoading(true);
    try {
      await handleBuboyDeleteChat({
        _id: chatId,
      });

      if (refetch) {
        await refetch();
      }
      setIsDeleteLoading(false);
      toast({
        variant: 'success',
        title: 'Message deleted',
        description: 'The message has been successfully deleted.',
      });
    } catch (error) {
      setIsError(true);
      console.error(error);
    }
  };
  return (
    <div className={`flex ${className} gap-2 mt-4`} key={chatId}>
      {isAssistant && (
        <>
          <Button
            id="like-button-agent"
            variant="ghost"
            className="h-5 w-5 p-0  items-center hidden justify-center hover:bg-hover-main"
            onClick={() => {
              //   if (!feedback) {
              //     handleChatFeedback({ chat_id: chatId, feedback: true });
              //   } else {
              //     handleChatFeedback({ chat_id: chatId, feedback: null });
              //   }
            }}
          >
            {feedback ? (
              <AiFillLike className="text-primary-500 text-base" />
            ) : (
              <AiOutlineLike className="text-icon-main text-base" />
            )}
          </Button>
          <Button
            id="dislike-button-agent"
            variant="ghost"
            className="h-5 w-5 p-0 hidden items-center justify-center hover:bg-hover-main"
            onClick={() => {
              //   if (feedback === null || feedback) {
              //     handleChatFeedback({ chat_id: chatId, feedback: false });
              //   } else {
              //     handleChatFeedback({ chat_id: chatId, feedback: null });
              //   }
            }}
          >
            {feedback === false ? (
              <AiFillDislike className="text-red-500 text-base" />
            ) : (
              <AiOutlineDislike className="text-icon-main text-base" />
            )}
          </Button>
        </>
      )}

      <Button
        id="share-alt-button-agent"
        variant="ghost"
        className="h-5 w-5 p-0 hidden items-center justify-center hover:bg-hover-main"
      >
        <AiOutlineShareAlt className="text-icon-main text-base" />
      </Button>
      <Button
        id="copy-button-agent"
        variant="ghost"
        className="h-5 w-5 p-0 flex items-center justify-center hover:bg-hover-main"
        onClick={() => copyText(innerText || '')}
        disabled={isBotTyping}
      >
        <AiOutlineCopy className="text-icon-main text-base" />
      </Button>
      {!welcomeMessage && agentStatus === 'Success' && (
        <Button
          id="delete-button-agent"
          variant="ghost"
          className={`h-5 w-5 p-0 flex items-center justify-center hover:bg-hover-main ${
            instruct && 'hidden'
          }`}
          onClick={handleDeleteChat}
          disabled={isBotTyping || isDeleteLoading}
        >
          <AiOutlineDelete className="text-icon-main text-base" />
        </Button>
      )}
    </div>
  );
};

export default AgentMessageActions;

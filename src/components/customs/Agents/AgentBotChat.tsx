/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-unstable-nested-components */
import SalinaLogo from '@/assets/New Salina Logo.svg';
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
// import { ellipseText } from '@/lib/helpers/ellipseText';
import { markDownElements } from '@/hooks/useMarkDown';
import { getInitials } from '@/lib/helpers/getInitials';
import { IMessages } from '@/lib/typings/IAgentChatThread';
import { Icon } from '@iconify/react';
import { useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import LazyLoader from '../LazyLoader/LazyLoader';
import Heading from '../Typography/Heading';
import AgentMessageActions from './AgentMessageActions';

interface Props {
  message: string;
  suggestedReplies?: string[];
  avatar: string | null;
  avatarName: string;
  handleChat: (text?: string) => void;
  setMessages: React.Dispatch<React.SetStateAction<IMessages[]>>;
  // handleDeleteChat: (payload: IDeleteChatRequestPayload) => void;
  id: string;
  feedback?: boolean | null;
  //   handleChatFeedback: (payload: IChatFeedbackRequestPayload) => void;
  //   imageUrl?: string;
  //   imageErrorMsg?: string;
  //   setImageModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  //   setPreviewImageUrl: React.Dispatch<React.SetStateAction<string>>;
  isBotTyping?: boolean;
  welcomeMessage?: boolean;
  isInstruct?: boolean;
  refetch?: () => void;
  agentStatus?: string;
}

const AgentBotChat = ({
  message,
  suggestedReplies,
  setMessages,
  avatar,
  avatarName,
  handleChat,
  id,
  feedback,
  isBotTyping,
  welcomeMessage,
  isInstruct,
  refetch,
  agentStatus,
}: Props) => {
  //   const { currentFileId } = useFileStore();
  const currentRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className={`flex flex-col items-start w-[75%] gap-2 ${isInstruct && 'w-full'}`}
    >
      <div className="flex items-center gap-2">
        <Avatar className="h-8 w-8 border border-black/30">
          <AvatarImage asChild src={SalinaLogo}>
            <img src={avatar || ''} alt="" />
          </AvatarImage>
          <AvatarFallback className="flex items-center justify-center bg-white w-full border">
            {getInitials(avatarName)}
          </AvatarFallback>
        </Avatar>
        <span className="text-text-paragraph text-sm font-medium truncate break-all max-w-[200px]">
          {avatarName}
        </span>
      </div>
      <div className="bg-background-main w-full text-text-paragraph text-left px-4 py-2 rounded-lg text-sm">
        {message === '' && isBotTyping ? (
          <LazyLoader />
        ) : (
          <div ref={currentRef}>
            {' '}
            <ReactMarkdown
              children={message}
              remarkPlugins={[remarkGfm]}
              components={markDownElements({ customP: 'mb-2' })}
            />
            {!isBotTyping && (
              <AgentMessageActions
                className="items-start justify-start"
                chatId={id}
                innerText={currentRef?.current?.innerText}
                isAssistant
                feedback={feedback}
                welcomeMessage={welcomeMessage}
                refetch={refetch}
                agentStatus={agentStatus}
              />
            )}
            {/* <MessageActions
              className="items-start justify-start"
              handleDeleteChat={handleDeleteChat}
              chatId={id}
              innerText={currentRef?.current?.innerText}
              isAssistant
              feedback={feedback}
              handleChatFeedback={handleChatFeedback}
            /> */}
          </div>
        )}

        {suggestedReplies && suggestedReplies.length > 0 && (
          <div className="my-4">
            <Heading className="font-semibold mb-4" level={6}>
              Related
            </Heading>
            <div className="flex flex-col items-start justify-evenly gap-2">
              {suggestedReplies.map((item) => (
                <Button
                  id="send-button-agent"
                  variant="outline"
                  className="rounded-full w-full h-fit  text-left text-xs font-medium "
                  onClick={() => {
                    setMessages((prev) => [
                      ...prev,
                      {
                        _id: prev.length.toString(),
                        chat_thread_id: [],
                        role: 'user',
                        content: item,
                        suggested_replies: [],
                        date_created: '',
                        date_updated: '',
                        is_context_cleared: false,
                        feedback: false,
                        files: {
                          file_name: '',
                          file_size: '',
                        },
                        is_pinned: false,
                      },
                    ]);
                    handleChat(item);
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="whitespace-break-spaces break-words text-left line-clamp-2 bg-red-500/0 w-full">
                      {item}
                    </span>

                    <Icon
                      icon="fluent:send-24-filled"
                      color="#000000"
                      className="h-4 w-4"
                    />
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* <Sources /> */}
      </div>
    </div>
  );
};

export default AgentBotChat;

/* eslint-disable no-underscore-dangle */
import { Textarea } from '@/components/ui/textarea';
import useChatHooks from '@/hooks/useChatHooks';
import { markDownElements } from '@/hooks/useMarkDown';
import { IMessages } from '@/lib/typings/IAgentChatThread';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Flex } from '../Wrappers';
import InstructChatCardHeader from './InstructChatCardHeader';

interface Props {
  chat: IMessages;
}

const InstructChatCard = ({ chat }: Props) => {
  const [isEdit, setIsEdit] = useState(false);
  const [cardContent, setCardContent] = useState<string>(chat.content!);
  const { handleBuboyUpdateChat } = useChatHooks();
  const { chat: chatStoreChat } = useChatStore(['chat']);

  const handleOnClickEditButton = () => {
    setIsEdit(!isEdit);
  };

  const handleUpdateContent = () => {
    const payload = {
      _id: chat._id,
      feedback: chat.feedback,
      is_pinned: !chat.is_pinned,
      content: cardContent,
    };
    handleBuboyUpdateChat(payload, () => {
      setIsEdit(false);
    });
  };

  return (
    <Flex
      className={`bg-[#F1F5F9] max-w-[ ${
        chatStoreChat.instructChatActive ? '225px' : '550px'
      }] w-full p-2 flex-col px-4 gap-2 rounded-md`}
    >
      {/* Header */}
      <InstructChatCardHeader
        chat={chat}
        onClickEditButton={handleOnClickEditButton}
      />

      {/* Content */}
      <div className="text-sm break-words whitespace-pre-line truncate w-[650px]">
        {isEdit ? (
          <div>
            <Textarea
              placeholder="Type anything..."
              id={`edit-instruct-chat-${chat._id}`}
              className="border-none scrollbar bg-white w-[650px] h-56 resize-none"
              defaultValue={cardContent}
              onChange={(e) => setCardContent(e.target.value)}
              onKeyDown={(e: any) => {
                if (e.shiftKey && e.code === 'Enter') {
                  setCardContent(`${e.target.value}\n\n`);
                }

                if (
                  e.code === 'Enter' &&
                  !e.ctrlKey &&
                  !e.altKey &&
                  !e.shiftKey
                ) {
                  e.preventDefault();

                  handleUpdateContent();
                }
              }}
              onBlur={handleUpdateContent}
            />
          </div>
        ) : (
          <ReactMarkdown
            children={cardContent as string}
            remarkPlugins={[remarkGfm]}
            components={markDownElements({
              id: chat?._id,
            })}
          />
        )}
      </div>
    </Flex>
  );
};

export default InstructChatCard;

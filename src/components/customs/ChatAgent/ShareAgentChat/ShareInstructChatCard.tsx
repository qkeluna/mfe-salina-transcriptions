/* eslint-disable no-underscore-dangle */
import { Textarea } from '@/components/ui/textarea';
import useChatHooks from '@/hooks/useChatHooks';
import { markDownElements } from '@/hooks/useMarkDown';
import { IGuestMessage } from '@/lib/typings/IAgentChatThread';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Flex } from '../../Wrappers';
import ShareInstructChatCardHeader from './ShareInstructChatCardHeader';

interface Props {
  chat: IGuestMessage;
  refetch?: () => void;
}

const ShareInstructChatCard = ({ chat, refetch }: Props) => {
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
      className={`border border-stroke-card max-w-[ ${
        chatStoreChat.instructChatActive ? '225px' : '550px'
      }] w-full p-2 flex-col px-4 gap-2 rounded-md`}
    >
      {/* Header */}
      <ShareInstructChatCardHeader
        chat={chat}
        onClickEditButton={handleOnClickEditButton}
        refetch={refetch}
      />

      {/* Content */}
      <div className="text-sm break-words truncate w-full">
        {isEdit ? (
          <div>
            <Textarea
              placeholder="Type anything..."
              id={`edit-instruct-chat-${chat._id}`}
              className="border-none scrollbar bg-white w-auto h-56 resize-none"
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
              // customeOl: '-mt-6 -mb-6',
              // customUl: '-mt-2 mb-0',
              // customLi: 'mt-2',
              // customH1: 'mb-2',
              // customH2: 'mb-2',
              // customH3: 'mb-2',
              // customH4: 'mb-2',
            })}
          />
        )}
      </div>
    </Flex>
  );
};

export default ShareInstructChatCard;

/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-cycle */
/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from '@/components/ui';
import useStreamMessage, {
  NewStreamMessagePayloads,
} from '@/hooks/useStreamMessage';
import { homeLang } from '@/lib/lang/homeLang';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import { Flex } from '../Wrappers';
import ChatBarActions from './ChatBarActions';

export interface Hide {
  webSearch: boolean;
  docs: boolean;
  video: boolean;
  agents: boolean;
}

interface Props {
  handleClearAgent?: () => void;
  hide?: Hide;
}

const ChatBar = ({ handleClearAgent, hide }: Props) => {
  const { user } = useAuthStore();
  const [message, setMessage] = useState('');

  const { fileList, setFileList } = useFileStore();
  const { payloads, setPayloads, chat, setChat } = useChatStore([
    'payloads',
    'setPayloads',
    'chat',
    'setChat',
  ]);
  const { selectedModel, generateImage } = useMainStore([
    'selectedModel',
    'generateImage',
  ]);
  const { handleStreamMessageNew } = useStreamMessage();

  const handleSendMessage = () => {
    if (!message) return;

    const payload: NewStreamMessagePayloads = {
      chat_room_id: payloads.chatRoomId!,
      message,
      is_ai_search: payloads.is_ai_search,
      selected_focus: payloads.selected_focus,
      model: chat.activeBot?.model || selectedModel,
      mode: fileList.length ? undefined : payloads.mode,
      remaining_tokens: payloads.remaining_tokens,
      platform: payloads.platform,
      agent_name: !generateImage
        ? chat.latestChat?.agent_name?.[0] ||
          chat.latestChat?.agent_name ||
          chat.activeBot?.agent_name
        : undefined,
      user_id: user._id,
      isGenerateImage: generateImage,
    };

    setMessage('');
    setPayloads({ ...payloads, message });
    setChat({ ...chat, botIsTyping: true });

    const handleError = () => {
      if (fileList.length > 0) setFileList([]);
      setPayloads({ ...payloads, message: '' });
      setChat({ ...chat, chatJoinedTextResponse: '', botIsTyping: false });
    };

    const doneProgress = () => {
      if (chat.refetch) chat.refetch();
    };

    handleStreamMessageNew(payload, {
      onProgress: (joinedText: string) => {
        setChat({
          ...chat,
          chatJoinedTextResponse: joinedText,
          botIsTyping: true,
        });
      },
      onDoneProgress: doneProgress,
      onError: handleError,
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        // If Shift + Enter, insert a newline
        setMessage((prevMessage) => `${prevMessage}\n`);
      } else {
        e.preventDefault();
        handleSendMessage();
      }
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  };

  return (
    <Flex className="bg-[#E8F1FF] w-full p-4 rounded-md flex-col gap-2">
      <Flex variant="centered" className="bg-white rounded-md gap-2 px-2">
        {/* <div className="ml-2 cursor-pointer">
          <ClearContext />
        </div> */}

        <textarea
          id="chat-with-agent-input"
          value={message}
          tabIndex={0}
          rows={1}
          placeholder={homeLang.placeholders.searchBar}
          className="py-4 px-2 rounded-md text-start w-full m-0 resize-none text-[#171719]  focus:ring-0 focus-visible:ring-0 text-[16px] md:text-sm"
          style={{
            overflowY: 'hidden',
            fontFamily: 'Inter',
            backgroundColor: 'white',
            outlineWidth: '0px',
          }}
          spellCheck="false"
          onChange={onChange}
          onKeyDown={onKeyDown}
        />

        <Button
          id="chat-with-agent-button"
          onClick={handleSendMessage}
          disabled={chat.botIsTyping}
        >
          {chat.botIsTyping ? (
            <AnimatedLoader
              className="max-md:h-[24px] max-md:w-[24px] text-text-paragraph"
              width="21"
              height="21"
            />
          ) : (
            <Icon
              className="max-md:h-[24px] max-md:w-[24px]"
              icon="fluent:send-24-filled"
              color="#ffffff"
              width="21"
              height="21"
            />
          )}
        </Button>
      </Flex>
      <Flex>
        <ChatBarActions handleClearAgent={handleClearAgent} hide={hide} />
      </Flex>
    </Flex>
  );
};

export default ChatBar;

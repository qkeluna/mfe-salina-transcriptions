/* eslint-disable no-nested-ternary */
// /* eslint-disable react/no-unescaped-entities */
// import React from 'react';
// import ClockIcon from '@/assets/icons/ClockIcon';
// import EditIcon from '@/assets/icons/EditIcon';
// import StarFilledIcon from '@/assets/icons/StarFilledIcon';
// import DeleteIcon from '@/assets/icons/DeleteIcon';
// import { Copy } from '@/assets/icons';
import { markDownElements } from '@/hooks/useMarkDown';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import LazyLoader from '../LazyLoader/LazyLoader';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import { Flex } from '../Wrappers';

const InstructResult = () => {
  const parentRef = useRef<HTMLDivElement>(null);
  const { chat } = useChatStore(['chat']);
  const scrollToBottom = useScrollToBottom();

  useEffect(() => {
    if (chat.buboyBotIsTyping && parentRef && parentRef.current) {
      scrollToBottom(parentRef);
    }
  }, [chat.buboyChatJoinedTextResponse]);

  return (
    <div
      ref={parentRef}
      className=" h-[calc(100vh-240px)] overflow-auto scrollbar"
    >
      {chat.buboyChatJoinedTextResponse.length || chat.buboyBotIsTyping ? (
        <Flex className="bg-[#F1F5F9] p-2 px-4 rounded-md">
          {chat.buboyChatJoinedTextResponse.length ? (
            <div className="text-sm break-words whitespace-pre-line truncate max-w-[650px]">
              <ReactMarkdown
                children={chat.buboyChatJoinedTextResponse as string}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  id: 'buboy',
                })}
              />
            </div>
          ) : (
            <div className="h-[10rem] bg-red-500/0 w-full flex justify-center items-center">
              <LazyLoader />
            </div>
          )}
        </Flex>
      ) : (
        <Flex className="bg-[#F1F5F9] p-2 flex-col px-4 rounded-md w-full min-h-[200px] justify-center items-center">
          <Heading level={5} className="font-bold">
            No Results yet!
          </Heading>
          <SubHeading level={6} className="text-gray-400">
            Click on Generate to start generating results
          </SubHeading>
        </Flex>
      )}
    </div>
  );
};

export default InstructResult;

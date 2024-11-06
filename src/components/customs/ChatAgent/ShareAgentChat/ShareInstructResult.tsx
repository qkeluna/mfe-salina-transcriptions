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
import LazyLoader from '../../LazyLoader/LazyLoader';
import Heading from '../../Typography/Heading';
import SubHeading from '../../Typography/SubHeading';
import { Flex } from '../../Wrappers';

const ShareInstructResult = () => {
  const parentRef = useRef<HTMLDivElement>(null);
  const { chat, setBuboyResponse, buboyResponse } = useChatStore([
    'chat',
    'setBuboyResponse',
    'buboyResponse',
  ]);
  const scrollToBottom = useScrollToBottom();

  useEffect(() => {
    if (chat.buboyBotIsTyping && parentRef && parentRef.current) {
      setBuboyResponse(chat.buboyChatJoinedTextResponse);
      scrollToBottom(parentRef);
    }
  }, [chat.buboyChatJoinedTextResponse]);

  return (
    <div
      ref={parentRef}
      className=" h-[calc(100vh-130px)] pb-4 w-full overflow-auto scrollbar"
    >
      {buboyResponse.length > 0 || chat.buboyBotIsTyping ? (
        <Flex className="bg-input-and-foreground-main pl-0.5 pr-2 rounded-md w-auto">
          {buboyResponse.length > 0 ? (
            <div className="text-sm break-words truncate w-full">
              <ReactMarkdown
                children={buboyResponse as string}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  id: 'buboy',
                  // customeOl: '-mt-6 -mb-6',
                  // customUl: '-mt-2 mb-0',
                  // customLi: 'mt-2',
                  // customH1: 'mb-2',
                  // customH2: 'mb-2',
                  // customH3: 'mb-2',
                  // customH4: 'mb-2',
                })}
              />
            </div>
          ) : (
            <div className="h-[5rem] bg-red-500/0 w-full flex justify-center items-center">
              <LazyLoader />
            </div>
          )}
        </Flex>
      ) : (
        <Flex className="bg-input-and-foreground-main p-2 flex-col px-4 rounded-md w-full min-h-[200px] justify-center items-center">
          <Heading level={5} className="font-bold">
            No Results yet!
          </Heading>
          <SubHeading level={6} className="text-gray-600">
            Click on Generate to start generating results
          </SubHeading>
        </Flex>
      )}
    </div>
  );
};

export default ShareInstructResult;

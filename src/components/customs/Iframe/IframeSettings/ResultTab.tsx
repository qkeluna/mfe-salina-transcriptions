import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { markDownElements } from '@/hooks/useMarkDown';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import LazyLoader from '../../LazyLoader/LazyLoader';

type Props = {
  isEmbeded?: boolean;
};

const ResultTab = ({ isEmbeded }: Props) => {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { botResponse } = useChatBotResponseStore();
  const scrollToBottom = useScrollToBottom();

  useEffect(() => {
    if (botResponse.isTyping && parentRef && parentRef.current) {
      scrollToBottom(parentRef);
    }
  }, [botResponse.isTyping, botResponse.chatJoinedTextResponse]);
  return (
    <div
      ref={parentRef}
      className={cn(
        'scrollbar pt-2 bg-yellow-500/0 h-[calc(100svh-15.5rem)]',
        isEmbeded && ' h-[calc(100svh-3.5rem)]',
      )}
    >
      {botResponse.isFetching && (
        <div>
          <LazyLoader parentClassName="bg-transparent" />
        </div>
      )}

      {!botResponse.isFetching && (
        <p className="break-words rounded-md w-fit max-w-[95%]">
          <ReactMarkdown
            children={`${botResponse.chatJoinedTextResponse}`}
            remarkPlugins={[remarkGfm]}
            components={markDownElements({
              customP:
                'line whitespace-wrap mb-6 break-words text-[1rem] leading-[1.5rem]',
              customA: 'mb-6 text-[1rem] leading-[1.5rem] underline',
              customH1: 'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
              customH2:
                'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
              customH3:
                'mb-2 mt-10 leading-[1.5rem] text-[1.2rem] font-semibold',
              // customPre: 'auto w-max-[5rem]',
            })}
          />
        </p>
      )}
    </div>
  );
};

export default ResultTab;

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { markDownElements } from '@/hooks/useMarkDown';
import Logo from '@/assets/New Salina Favicon.svg';
import LazyLoader from '../LazyLoader/LazyLoader';

type Props = {
  avatarUrl: string;
  botResponse?: string;
  isHistory?: boolean;
  isFetching?: boolean;
  welcomeMessage?: string;
  agentName: string;
};

const BotChat = ({
  avatarUrl,
  botResponse,
  isHistory,
  isFetching,
  welcomeMessage,
  agentName,
}: Props) => {
  return (
    <div className="space-y-[.5rem]">
      <div className="flex items-center gap-4">
        <div className="rounded-full flex-shrink-0 bg-red-500/0 w-[2rem] overflow-hidden">
          <img
            src={avatarUrl || Logo}
            alt=""
            className="aspect-square w-full"
          />
        </div>
        <p title={agentName} className="truncate">
          {agentName}
        </p>
      </div>
      <div className="">
        {!isHistory && isFetching && (
          <LazyLoader parentClassName="bg-transparent" />
        )}
        {!isFetching && (
          <p className="bg-[#F2F2F2] break-words rounded-md px-2 py-2 w-fit max-w-[90%]">
            <ReactMarkdown
              children={welcomeMessage || botResponse}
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
    </div>
  );
};

export default BotChat;

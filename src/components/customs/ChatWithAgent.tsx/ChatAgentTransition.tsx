import { truncatedFileName } from '@/lib/helpers/stringHelpers';

interface Props {
  left: string;
  joined: string;
}

const ChatAgentTransition = ({ left, joined }: Props) => {
  const highlight = 'text-blue-400';

  return (
    <div className="flex w-full items-center gap-2 h-[100px]">
      <div className="grow shrink basis-0 h-[0px] border border-slate-300" />
      <div className="flex h-full w-fit items-center justify-center gap-1 break-words text-[13px]">
        <p className="max-w-[600px] text-center ">
          Bot assistant{' '}
          <span className={highlight} title={left}>
            {truncatedFileName({ value: left, maxLength: 25 })}
          </span>{' '}
          has <span className={highlight}>left</span>, Bot assistant{' '}
          <span className={highlight} title={joined}>
            {truncatedFileName({ value: joined, maxLength: 25 })}
          </span>{' '}
          has
          <span className={highlight}> joined.</span>
        </p>
      </div>
      <div className="grow shrink basis-0 h-[0px] border border-slate-300" />
    </div>
  );
};

export default ChatAgentTransition;

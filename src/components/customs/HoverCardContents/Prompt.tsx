import { ExclamationCircleFilled } from '@/assets/icons';

const Prompt = () => {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <ExclamationCircleFilled color="#eab308" />
        <span className="font-bold text-xs">Prompt</span>
      </div>
      <span className="text-xs font-normal">
        A prompt is a specific set of instructions for the{' '}
        <span className="font-bold">L</span>arge{' '}
        <span className="font-bold">L</span>
        anguage <span className="font-bold">M</span>odel (which ChatGPT is).
        Your prompt enables the <span className="font-bold">LLM</span> to do
        what you want it to do. Effective prompts tend to offer some context to
        the task as well as some specifically regarding the output that you
        want. Here&apos;s a nice{' '}
        <a
          target="_blank"
          className="!text-blue-600 !underline"
          href="https://huit.harvard.edu/news/ai-prompts"
          rel="noreferrer"
        >
          article
        </a>{' '}
        on prompt writing that you might find helpful.
      </span>
    </div>
  );
};

export default Prompt;

/* eslint-disable jsx-a11y/no-static-element-interactions */

import { WarningIcon } from '@/assets/icons';
import { Button } from '@/components/ui';
import { useMainStore } from '@/zustand/stores/mainStore';

/* eslint-disable jsx-a11y/click-events-have-key-events */
interface Props {
  path: string;
  isFor: 'transcript' | 'sentences';
}

const TranscriptInProgressModal = ({ path, isFor }: Props) => {
  const { closeModal } = useMainStore(['closeModal']);

  const modalText =
    isFor === 'transcript'
      ? 'The transcript is still being processed. Please wait for it to complete.'
      : 'Chapters cannot be generated until sentence processing is complete. Please start the sentence processing in the Sentences tab.';

  return (
    <div className="space-y-3 p-6">
      <div className="flex items-start gap-2">
        <WarningIcon className="text-yellow-500 w-[1.3rem] flex-shrink-0 translate-y-[15%]" />
        <div className="flex flex-col items-start justify-center gap-1.5">
          <h1 className="font-bold text-xl">{path}</h1>
          <p className="font-medium text-textPrimary-400">{modalText}</p>
        </div>
      </div>
      <div className="w-full flex justify-end">
        <Button onClick={() => closeModal()}>Go back</Button>
      </div>
    </div>
  );
};

export default TranscriptInProgressModal;

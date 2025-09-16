/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useMainStore } from '@/zustand/stores/mainStore';

interface Props {
  path: string;
  isFor: 'transcript' | 'sentences';
}

/**
 * Renders a modal indicating the progress of transcript or sentence processing.
 * Displays a warning message based on the type of processing in progress.
 *
 * @param {string} props.path - The path or title to display in the modal.
 * @param {'transcript' | 'sentences'} props.isFor - Indicates whether the modal is for transcript or sentence processing.
 */
const TranscriptInProgressModal = ({ path, isFor }: Props) => {
  const { closeModal } = useMainStore(['closeModal']);

  const modalText =
    isFor === 'transcript'
      ? 'The transcript is still being processed. Please wait for it to complete.'
      : 'Chapters cannot be generated until sentence processing is complete. Please start the sentence processing in the Sentences tab.';

  return (
    <div className="space-y-3 p-6">
      <div className="flex items-start gap-2">
        <Icon.WarningIcon className="w-[1.3rem] flex-shrink-0 translate-y-[15%] text-yellow-500" />
        <div className="flex flex-col items-start justify-center gap-1.5">
          <h1 className="text-xl font-bold">{path}</h1>
          <p className="font-medium text-textPrimary-400">{modalText}</p>
        </div>
      </div>
      <div className="flex w-full justify-end">
        <Button onClick={() => closeModal()}>Go back</Button>
      </div>
    </div>
  );
};

export default TranscriptInProgressModal;

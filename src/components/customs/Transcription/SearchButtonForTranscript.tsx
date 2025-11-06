/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { SearchIcon } from 'lucide-react';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const SearchButtonForTranscript = () => {
  const { isFindAndReplaceModalOpen, setIsFindAndReplaceModalOpen } =
    useMainStore(['isFindAndReplaceModalOpen', 'setIsFindAndReplaceModalOpen']);
  const { status } = useVideoStore(['status']);
  const { isTranscriptEditing, isTranslationsEditing } = transcribeStore([
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);
  const { isTranslatingTranscript } = useTranslatedStore([
    'isTranslatingTranscript',
  ]);

  return (
    <div className="flex h-full items-center">
      <TooltipWrapper side="bottom" content="Search">
        <div
          className={cn(
            'cursor-pointer rounded-md duration-300 hover:bg-hover-dropdown',
            (status !== 'complete' ||
              isTranscriptEditing ||
              isTranslationsEditing ||
              isTranslatingTranscript) &&
              'pointer-events-none opacity-50',
          )}
          onClick={() =>
            setIsFindAndReplaceModalOpen(!isFindAndReplaceModalOpen)
          }
        >
          <SearchIcon
            size={20}
            className="m-1 aspect-square cursor-pointer text-[#C4C4C4]"
          />
        </div>
      </TooltipWrapper>
    </div>
  );
};

export default SearchButtonForTranscript;

/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { useMainStore } from '@/zustand/stores/mainStore';
import { SearchIcon } from 'lucide-react';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const SearchButtonForTranscript = () => {
  const { isFindAndReplaceModalOpen, setIsFindAndReplaceModalOpen } =
    useMainStore(['isFindAndReplaceModalOpen', 'setIsFindAndReplaceModalOpen']);

  return (
    <div className="flex h-full items-center">
      <TooltipWrapper side="bottom" content="Search">
        <div
          className="cursor-pointer rounded-md duration-300 hover:bg-hover-dropdown"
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

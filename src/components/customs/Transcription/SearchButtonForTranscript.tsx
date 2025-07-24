import TooltipWrapper from '../Wrappers/TooltipWrapper';
import { useMainStore } from '@/zustand/stores/mainStore';
import { SearchIcon } from 'lucide-react';

const SearchButtonForTranscript = () => {
  const { isFindAndReplaceModalOpen, setIsFindAndReplaceModalOpen } =
    useMainStore(['isFindAndReplaceModalOpen', 'setIsFindAndReplaceModalOpen']);

  return (
    <div className="flex items-center h-full">
      <TooltipWrapper side="bottom" content="Search">
        <div
          className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300"
          onClick={() =>
            setIsFindAndReplaceModalOpen(!isFindAndReplaceModalOpen)
          }
        >
          <SearchIcon
            size={20}
            className="aspect-square text-[#7B7B80] cursor-pointer m-1"
          />
        </div>
      </TooltipWrapper>
    </div>
  );
};

export default SearchButtonForTranscript;

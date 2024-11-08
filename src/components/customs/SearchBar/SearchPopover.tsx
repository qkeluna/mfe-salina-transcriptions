import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useMainStore } from '@/zustand/stores/mainStore';
import { SearchIcon } from 'lucide-react';
import { Button } from '../../ui';
import SearchContent from './SeachContent';

interface Options {
  fileProgress: number;
  fileStatus: string;
}

interface Props {
  options?: Options;
}

const SearchPopover = ({ options }: Props) => {
  const { useImageGenerator, selectedSearchSource } = useMainStore([
    'useImageGenerator',
    'selectedSearchSource',
  ]);

  return (
    <Popover>
      <PopoverTrigger>
        <Button
          id="source-button-search"
          variant="outline"
          className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
          // onClick={() => setSearchPopoverOpen(!searchPopoverOpen)}
          icon={selectedSearchSource && selectedSearchSource.icon}
          disabled={
            !!useImageGenerator ||
            !!(
              options &&
              options.fileProgress <= 100 &&
              options.fileStatus === 'Processing'
            )
          }
        >
          {/* <SearchIcon className="w-3" color="black" /> */}
          {selectedSearchSource ? (
            selectedSearchSource.title
          ) : (
            <SearchIcon className="w-3" color="black" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="p-4 w-auto bg-white rounded-md border shadow-sm"
        align="start"
      >
        <SearchContent />
      </PopoverContent>
    </Popover>
  );
};

export default SearchPopover;

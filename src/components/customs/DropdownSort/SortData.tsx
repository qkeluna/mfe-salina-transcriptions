import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { ArrowUpWideNarrow } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router-dom';

type SortItems = {
  value: string;
  label: string;
};

interface Props {
  setSort: React.Dispatch<React.SetStateAction<string>>;
  sortItems: SortItems[];
  selectTriggerClassName?: string;
  isNotAvailable?: boolean;
  isInChat?: boolean;
  refetch?: () => void;
}

const SortData = ({
  setSort,
  sortItems,
  selectTriggerClassName,
  isNotAvailable,
  isInChat,
  refetch,
}: Props) => {
  const [, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();

  return (
    <Select
      onValueChange={(value) => {
        if (pathname.includes('agents')) {
          setSearchParams(
            (prev) => {
              prev.set('sort', value);
              return prev;
            },
            { replace: true },
          );
        }
        setSort(value);

        if (refetch) {
          setTimeout(() => {
            refetch();
          }, 0);
        }
      }}
      disabled={isNotAvailable}
    >
      <SelectTrigger
        id="sort-dropdown-component"
        icon={
          <ArrowUpWideNarrow className={cn('size-5', isInChat && 'mr-0')} />
        }
        className={cn(
          'm-0 w-min justify-start gap-1 px-3 py-2 text-sm font-normal duration-300 hover:bg-hover-main focus:outline-0 focus:ring-0',
          selectTriggerClassName,
        )}
        hasChevron={false}
      >
        {!isInChat && (
          <SelectValue className="font-normal" placeholder="Sort" />
        )}
      </SelectTrigger>
      <SelectContent
        align="end"
        className="border-none bg-popup-menu p-2 shadow-inputFieldFocused"
      >
        {sortItems.map((sort) => (
          <SelectItem
            key={sort.value}
            value={sort.value}
            id={`${sort.value}-button`}
            className="cursor-pointer hover:bg-card-hover hover:text-text-paragraph focus:bg-card-hover"
          >
            {sort.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default SortData;

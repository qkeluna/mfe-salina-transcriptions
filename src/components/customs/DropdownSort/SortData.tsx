import Icon from '@/assets/icons/Icon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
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
  // const queryClient = useQueryClient();
  const [, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();

  return (
    <Select
      onValueChange={(value) => {
        // queryClient.invalidateQueries({
        //   queryKey: ['myFiles_infiniteFolders_fromModal'],
        // });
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
          <Icon.SortIcon
            className={cn('h-4 w-4 mr-1', isInChat && 'mr-0 size-5')}
          />
        }
        className={cn(
          'w-min m-0 gap-1 py-2 px-3 text-sm justify-start focus:ring-0 focus:outline-0 hover:bg-hover-main duration-300 font-normal',
          selectTriggerClassName,
        )}
        hasChevron={false}
      >
        {!isInChat && (
          <SelectValue className="font-normal" placeholder="Sort" />
        )}
      </SelectTrigger>
      <SelectContent align="end">
        {/* <SelectItem value="agent-name-asc">A - Z</SelectItem>
        <SelectItem value="agent-name-desc">Z - A</SelectItem>
        <SelectItem value="date-created-desc">Latest</SelectItem>
        <SelectItem value="date-created-asc">Oldest</SelectItem> */}

        {sortItems.map((sort) => {
          return (
            <SelectItem
              key={`${sort.value}`}
              value={sort.value}
              id={`${sort.value}-button`}
            >
              {sort.label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
};

export default SortData;

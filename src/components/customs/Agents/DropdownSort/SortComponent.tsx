/* eslint-disable no-nested-ternary */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/ui/theme-provider';
import { SORT_ITEMS, TOP_SORT_ITEM } from '@/lib/lang/agentLang';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useSearchParams } from 'react-router-dom';

interface SortComponentProps {
  onSelectSort: (label: string, isTopSortItem: boolean) => void;
}

const SortComponent: React.FC<SortComponentProps> = ({ onSelectSort }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { setSortLabel } = useAgentListStore(['setSortLabel']);
  const activeSort = searchParams.get('sort');
  const { theme } = useTheme();

  return (
    <DropdownMenuContent className="w-auto">
      <DropdownMenuGroup>
        {SORT_ITEMS.map((item) => (
          <DropdownMenuItem
            id={`${item.value}-item-sort`}
            key={item.value}
            textValue={item.value}
            className={`cursor-pointer ${
              activeSort === item.value && theme === 'light'
                ? 'bg-[#f1f5f9]'
                : activeSort === item.value && theme === 'dark'
                  ? 'bg-hover-dropdown'
                  : ''
            }`}
            onClick={() => {
              setSortLabel(item.label);
              setSearchParams({ sort: item.value });
              onSelectSort(item.label, false); // Notify the parent component
            }}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Top</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              {TOP_SORT_ITEM.map((item) => (
                <DropdownMenuItem
                  id={`${item.value}-item-topsort`}
                  key={item.value}
                  textValue={item.value}
                  className={`cursor-pointer ${
                    activeSort === item.value && theme === 'light'
                      ? 'bg-[#f1f5f9]'
                      : activeSort === item.value && theme === 'dark'
                        ? 'bg-hover-dropdown'
                        : ''
                  }`}
                  onClick={() => {
                    setSortLabel(item.label);
                    setSearchParams({ sort: item.value });
                    onSelectSort(item.label, true); // Notify the parent component
                  }}
                >
                  {item.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
};

export default SortComponent;

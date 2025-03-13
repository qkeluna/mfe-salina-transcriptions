import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';
import Icon from '@/assets/icons/Icon';
import { useState } from 'react';
import { SearchIcon } from 'lucide-react';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useMainStore } from '@/zustand/stores/mainStore';

interface ExpandableSearchBarProps {
  type: 'original' | 'translated';
  className?: string;
}

const ExpandableSearchBar = ({ type, className }: ExpandableSearchBarProps) => {
  const {
    [type]: {
      query: searchQuery,
      currentIndex: currentHighlightIndex,
      totalHighlights,
    },
    setCurrentHighlightIndex,
  } = useHighlightSearchStore([
    'original',
    'translated',
    'setSearchQuery',
    'setCurrentHighlightIndex',
    'setHideFOSHeader',
  ]);
  const { isFindAndReplaceModalOpen, setIsFindAndReplaceModalOpen } =
    useMainStore(['isFindAndReplaceModalOpen', 'setIsFindAndReplaceModalOpen']);

  const { scrollToHighlight } = useHighlightSearch(type);
  const [isExpanded] = useState(!!searchQuery);

  const moveHighlight = (direction: 'prev' | 'next') => {
    if (!totalHighlights) return;

    let newIndex = currentHighlightIndex;

    if (direction === 'next') {
      newIndex = (currentHighlightIndex + 1) % totalHighlights;
    } else {
      newIndex =
        currentHighlightIndex <= 0
          ? totalHighlights - 1
          : currentHighlightIndex - 1;
    }

    setCurrentHighlightIndex(type, newIndex);
    scrollToHighlight(newIndex);
  };

  // const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
  //   const newQuery = e.target.value;

  //   if (!newQuery.trim()) {
  //     resetHighlight();
  //     return;
  //   }

  //   setSearchQuery(type, newQuery);
  //   setCurrentHighlightIndex(type, -1);

  //   if (transcript) {
  //     scanTextForHighlights(transcript, newQuery, 'segment_idx');
  //   }
  // };

  // const handleBlur = () => {
  //   if (!searchQuery?.trim()) {
  //     setIsExpanded(false);
  //     setHideFOSHeader(false);
  //   }
  // };

  return (
    <div className={cn('relative flex items-center gap-2', className)}>
      <HoverCard>
        <HoverCardTrigger>
          {/* <Input
            id={`expandable-search-input-${type}`}
            icon={
              <SearchIcon
                size={20}
                className="aspect-square text-[#7B7B80] cursor-pointer"
                onClick={() => {
                  setSearchQuery(type, '');
                  setIsExpanded(!isExpanded);
                  setHideFOSHeader(!isExpanded);
                }}
              />
            }
            iconPosition={!isExpanded ? 'left-1/2 -translate-x-1/2' : ''}
            searchTextOffset="pl-[2.5rem]"
            inputEndOffset={
              searchQuery && !isFindAndReplaceModalOpen && totalHighlights > 0
                ? '70px'
                : ''
            }
            placeholder={placeholder}
            className={cn(
              'w-[32px] transition-all duration-300 px-0 ease-in-out bg-background-main text-text-paragraph hover:border-stroke-main focus-within:border-stroke-main',
              isExpanded && 'w-[225px] px-3',
            )}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onFocus={() => {
              setIsExpanded(true);
              setHideFOSHeader(true);
            }}
            value={
              (searchQuery && !isFindAndReplaceModalOpen && searchQuery) || ''
            }
          /> */}
          <Button
            icon={
              <SearchIcon
                size={20}
                className="aspect-square text-[#7B7B80] cursor-pointer"
              />
            }
            variant="ghost"
            className="border border-stroke-card hover:bg-hover-main px-2"
            onClick={() =>
              setIsFindAndReplaceModalOpen(!isFindAndReplaceModalOpen)
            }
          />
        </HoverCardTrigger>
        <HoverCardContent className="w-fit">Search</HoverCardContent>
      </HoverCard>

      {searchQuery && isExpanded && totalHighlights > 0 && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <span className="text-xs font-medium text-text-main">
            {currentHighlightIndex + 1}/{totalHighlights}
          </span>
          <div className="flex">
            <Icon.ArrowDownHalfTriangle
              className="cursor-pointer rotate-180 text-icon-main select-none"
              onClick={() => moveHighlight('prev')}
            />
            <Icon.ArrowDownHalfTriangle
              className="cursor-pointer text-icon-main select-none"
              onClick={() => moveHighlight('next')}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpandableSearchBar;

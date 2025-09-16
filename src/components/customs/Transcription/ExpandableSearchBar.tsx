import { cn } from '@/lib/utils';
import { Input } from '@/components/ui';
import Icon from '@/assets/icons/Icon';
import React, { useState } from 'react';
import { SearchIcon } from 'lucide-react';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { ISegments } from '@/zustand/stores/videoStore';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useMainStore } from '@/zustand/stores/mainStore';

interface ExpandableSearchBarProps {
  transcript?: ISegments[];
  type: 'original' | 'translated';
  className?: string;
  placeholder?: string;
}

const ExpandableSearchBar = ({
  transcript,
  type,
  className,
  placeholder = 'Find in transcript',
}: ExpandableSearchBarProps) => {
  const {
    [type]: {
      query: searchQuery,
      currentIndex: currentHighlightIndex,
      totalHighlights,
    },
    setSearchQuery,
    setCurrentHighlightIndex,
    setHideFOSHeader,
  } = useHighlightSearchStore([
    'original',
    'translated',
    'setSearchQuery',
    'setCurrentHighlightIndex',
    'setHideFOSHeader',
  ]);
  const { isFindAndReplaceModalOpen } = useMainStore([
    'isFindAndReplaceModalOpen',
  ]);

  const { scanTextForHighlights, scrollToHighlight, resetHighlight } =
    useHighlightSearch(type);
  const [isExpanded, setIsExpanded] = useState(!!searchQuery);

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newQuery = e.target.value;

    if (!newQuery.trim()) {
      resetHighlight();
      return;
    }

    setSearchQuery(type, newQuery);
    setCurrentHighlightIndex(type, -1);

    if (transcript) {
      scanTextForHighlights(transcript, newQuery, 'segment_idx');
    }
  };

  const handleBlur = () => {
    if (!searchQuery?.trim()) {
      setIsExpanded(false);
      setHideFOSHeader(false);
    }
  };

  return (
    <div className={cn('relative flex items-center gap-2', className)}>
      <HoverCard>
        <HoverCardTrigger>
          <Input
            id={`expandable-search-input-${type}`}
            icon={
              <SearchIcon
                size={20}
                className="aspect-square cursor-pointer text-[#7B7B80]"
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
              'w-[32px] bg-background-main px-0 text-text-paragraph transition-all duration-300 ease-in-out focus-within:border-stroke-main hover:border-stroke-main',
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
          />
        </HoverCardTrigger>
        <HoverCardContent className="w-fit">Search</HoverCardContent>
      </HoverCard>

      {searchQuery && isExpanded && totalHighlights > 0 && (
        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">
          <span className="text-xs font-medium text-text-main">
            {currentHighlightIndex + 1}/{totalHighlights}
          </span>
          <div className="flex">
            <Icon.ArrowDownHalfTriangle
              className="rotate-180 cursor-pointer select-none text-icon-main"
              onClick={() => moveHighlight('prev')}
            />
            <Icon.ArrowDownHalfTriangle
              className="cursor-pointer select-none text-icon-main"
              onClick={() => moveHighlight('next')}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpandableSearchBar;

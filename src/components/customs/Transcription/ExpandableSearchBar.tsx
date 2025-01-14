/* eslint-disable consistent-return */
/* eslint-disable jsx-a11y/no-noninteractive-tabindex */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-param-reassign */
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui';
import Icon from '@/assets/icons/Icon';
import React, { useState } from 'react';
import { SearchIcon } from 'lucide-react';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';

const ExpandableSearchBar = ({
  contentContainerName,
}: {
  contentContainerName: string;
}) => {
  const {
    searchQuery,
    setSearchQuery,
    currentHighlightIndex,
    setCurrentHighlightIndex,
    totalHighlights,
    setTotalHighlights,
  } = useHighlightSearchStore([
    'searchQuery',
    'setSearchQuery',
    'currentHighlightIndex',
    'setCurrentHighlightIndex',
    'totalHighlights',
    'setTotalHighlights',
  ]);

  const [isExpanded, setIsExpanded] = useState(false);

  const moveHighlight = (direction: 'prev' | 'next') => {
    if (!totalHighlights) return;

    let newIndex = currentHighlightIndex;
    if (direction === 'next') {
      newIndex = (currentHighlightIndex + 1) % totalHighlights;
    } else if (direction === 'prev') {
      newIndex =
        (currentHighlightIndex - 1 + totalHighlights) % totalHighlights;
    }

    setCurrentHighlightIndex(newIndex);

    const activeHighlight = document.querySelector(
      `.highlight[data-highlight-index="${newIndex}"]`,
    );
    if (activeHighlight) {
      activeHighlight.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newQuery = e.target.value;
    setSearchQuery(newQuery);

    setCurrentHighlightIndex(-1);

    setTimeout(() => {
      const highlights = document.querySelectorAll(
        `.${contentContainerName} .highlight`,
      );
      setTotalHighlights(highlights.length);
    }, 0);
  };

  const handleBlur = () => {
    if (!searchQuery.trim()) {
      setIsExpanded(false);
    }
  };

  return (
    <div className="relative">
      <Input
        id="expandable-search-input"
        icon={
          <SearchIcon
            size={20}
            className="aspect-square text-[#7B7B80] cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          />
        }
        iconPosition={!isExpanded ? 'left-1/2 -translate-x-1/2' : ''}
        searchTextOffset="pl-[2.5rem]"
        placeholder="Find in transcript"
        className={cn(
          'w-[32px] transition-all duration-300 px-0 ease-in-out bg-background-main text-text-paragraph hover:border-stroke-main focus-within:border-stroke-main',
          isExpanded && 'w-[200px] px-3',
        )}
        onChange={handleInputChange}
        onBlur={handleBlur}
        value={searchQuery}
      />

      {searchQuery && isExpanded && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <span className="text-xs font-medium text-text-main">
            {currentHighlightIndex + 1}/{totalHighlights}
          </span>
          <div className="flex">
            <Icon.ArrowDownHalfTriangle
              className="cursor-pointer rotate-180 text-icon-main"
              onClick={() => moveHighlight('prev')}
            />
            <Icon.ArrowDownHalfTriangle
              className="cursor-pointer text-icon-main"
              onClick={() => moveHighlight('next')}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpandableSearchBar;

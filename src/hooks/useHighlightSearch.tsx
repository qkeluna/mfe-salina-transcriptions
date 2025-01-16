/* eslint-disable no-cond-assign */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-plusplus */
import { cn } from '@/lib/utils';
import {
  HighlightPosition,
  useHighlightSearchStore,
} from '@/zustand/stores/highlightSearchStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useCallback } from 'react';

export const useHighlightSearch = (type: 'original' | 'translated') => {
  const {
    [type]: {
      query: searchQuery,
      positions: highlightPositions,
      currentIndex: currentHighlightIndex,
    },
    activeSearch,
    setHighlightPositions,
    setTotalHighlights,
    setSearchQuery,
    setActiveSearch,
  } = useHighlightSearchStore([
    'original',
    'translated',
    'activeSearch',
    'setHighlightPositions',
    'setTotalHighlights',
    'setSearchQuery',
    'setActiveSearch',
  ]);

  const { listRef } = useReactVirtualizedStore(['listRef']);

  const scanTextForHighlights = useCallback(
    (items: any[], query: string, indexKey: string = 'segment_idx') => {
      // console.log('items', items);

      if (!query.trim()) {
        setHighlightPositions(type, []);
        setTotalHighlights(type, 0);
        setSearchQuery(type, '');
        setActiveSearch(null);
        return;
      }

      setSearchQuery(type, query);
      setActiveSearch(type);

      const positions: HighlightPosition[] = [];
      const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedQuery, 'giu');

      items.forEach((item) => {
        const matches = [...(item.timestamp_text.matchAll(regex) || [])];
        // console.log('matches', matches);

        matches.forEach((match) => {
          // console.log('match.index', match.index);

          if (match.index !== undefined) {
            positions.push({
              segmentIndex: item[indexKey],
              textPosition: match.index,
              globalIndex: positions.length,
              text: match[0],
              timestamp_start: item.timestamp_start,
            });
          }
        });
      });

      setHighlightPositions(type, positions);
      setTotalHighlights(type, positions.length);
    },
    [
      type,
      setHighlightPositions,
      setTotalHighlights,
      setSearchQuery,
      setActiveSearch,
    ],
  );

  const scrollToHighlight = useCallback(
    (index: number) => {
      const highlightElement = document.querySelector(
        `[data-highlight-index="${index}"][data-highlight-type="${type}"]`,
      );

      if (!highlightElement) {
        if (listRef?.current) {
          const targetHighlight = highlightPositions[index];
          if (targetHighlight) {
            listRef.current.scrollToRow(targetHighlight.segmentIndex);
          }
        }

        setTimeout(() => {
          const retryElement = document.querySelector(
            `[data-highlight-index="${index}"][data-highlight-type="${type}"]`,
          );
          if (retryElement) {
            retryElement.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
          }
        }, 100);
        return;
      }

      const rect = highlightElement.getBoundingClientRect();
      const headerHeight = 95;

      if (rect.top < headerHeight || rect.bottom > window.innerHeight) {
        highlightElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    },
    [listRef, highlightPositions, type],
  );

  const renderHighlightedText = useCallback(
    (text: string, currentIndex: number) => {
      if (!searchQuery.trim() || activeSearch !== type) return text;

      const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedQuery})`, 'giu');

      const currentHighlights = highlightPositions.filter(
        (highlight) => highlight.segmentIndex === currentIndex,
      );
      console.log('highlightPositions', highlightPositions);
      console.log('currentHighlights', currentHighlights);

      const parts = text.split(regex);
      let highlightIdx = 0;

      return parts.map((part, idx) => {
        if (regex.test(part)) {
          const highlightInfo = currentHighlights[highlightIdx++];
          console.log('highlightInfo', highlightInfo);

          return (
            <span
              key={`highlight-${currentIndex}-${idx}`}
              className={cn(
                'highlight',
                currentHighlightIndex === highlightInfo?.globalIndex &&
                  'active',
              )}
              data-highlight-index={highlightInfo?.globalIndex}
              data-highlight-type={type}
              data-segment-index={currentIndex}
            >
              {part}
            </span>
          );
        }
        return part;
      });
    },
    [
      searchQuery,
      activeSearch,
      type,
      highlightPositions,
      currentHighlightIndex,
    ],
  );

  return {
    scanTextForHighlights,
    renderHighlightedText,
    scrollToHighlight,
    isActiveSearch: activeSearch === type,
    searchQuery,
    currentHighlightIndex,
    totalHighlights: highlightPositions.length,
    highlightPositions,
  };
};

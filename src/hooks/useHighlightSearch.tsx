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
    setHighlightPositions,
    setTotalHighlights,
    setSearchQuery,
    setCurrentHighlightIndex,
  } = useHighlightSearchStore([
    'original',
    'translated',
    'setHighlightPositions',
    'setTotalHighlights',
    'setSearchQuery',
    'setCurrentHighlightIndex',
  ]);

  const { listRef } = useReactVirtualizedStore(['listRef']);

  const resetHighlight = useCallback(() => {
    setHighlightPositions(type, []);
    setTotalHighlights(type, 0);
    setSearchQuery(type, '');
    setCurrentHighlightIndex(type, -1);
  }, [
    type,
    setHighlightPositions,
    setTotalHighlights,
    setSearchQuery,
    setCurrentHighlightIndex,
  ]);

  const getRegex = (query: string) => {
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const isAlphaNumeric = /^[a-zA-Z0-9\s]+$/.test(escapedQuery);

    return isAlphaNumeric
      ? new RegExp(`(\\b${escapedQuery}\\b)`, 'giu')
      : new RegExp(`(${escapedQuery})`, 'giu');
  };

  const scanTextForHighlights = useCallback(
    (items: any[], query: string, indexKey: string = 'segment_idx') => {
      if (!query.trim()) {
        resetHighlight();
        return;
      }

      setSearchQuery(type, query);

      const positions: HighlightPosition[] = [];
      const regex = getRegex(query);

      items.forEach((item) => {
        const matches = [
          ...(indexKey === 'sentence_idx'
            ? item.sentence.matchAll(regex)
            : item.timestamp_text.matchAll(regex) || []),
        ];

        matches.forEach((match) => {
          if (match.index !== undefined) {
            positions.push({
              segmentIndex: item[indexKey],
              textPosition: match.index,
              globalIndex: positions.length,
              text: match[0],
              timestamp_start: item.timestamp_start,
              ...(item.chapterId !== undefined && {
                chapterId: item.chapterId,
              }),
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
      resetHighlight,
    ],
  );

  const scrollToHighlight = useCallback(
    (index: number) => {
      const highlightElement = document.querySelector(
        `[data-highlight-index="${index}"][data-highlight-type="${type}"]`,
      );

      // const transcriptContainer = document.querySelector(
      //   '[data-transcript-container]',
      // );

      // console.log('transcriptContainer', transcriptContainer);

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
      if (!searchQuery.trim()) return text;

      const regex = getRegex(searchQuery);

      const currentHighlights = highlightPositions.filter(
        (highlight) => highlight.segmentIndex === currentIndex,
      );
      // console.log('highlightPositions', highlightPositions);
      // console.log('currentHighlights', currentHighlights);

      const parts = text.split(regex);
      let highlightIdx = 0;

      return parts.map((part, idx) => {
        if (regex.test(part)) {
          const highlightInfo = currentHighlights[highlightIdx++];
          // console.log('highlightInfo', highlightInfo);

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
    [searchQuery, type, highlightPositions, currentHighlightIndex],
  );

  return {
    scanTextForHighlights,
    renderHighlightedText,
    scrollToHighlight,
    isActiveSearch: !!searchQuery,
    searchQuery,
    currentHighlightIndex,
    totalHighlights: highlightPositions.length,
    highlightPositions,
    resetHighlight,
    getRegex,
  };
};

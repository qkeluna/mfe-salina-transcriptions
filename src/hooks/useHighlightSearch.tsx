/* eslint-disable no-param-reassign */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-cond-assign */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-plusplus */
import { persistVideoTranscriptIDB } from '@/lib/helpers/localforagehelper';
import {
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import {
  HighlightPosition,
  useHighlightSearchStore,
} from '@/zustand/stores/highlightSearchStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useCallback, useState } from 'react';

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
    isMatchCase,
  } = useHighlightSearchStore([
    'original',
    'translated',
    'setHighlightPositions',
    'setTotalHighlights',
    'setSearchQuery',
    'setCurrentHighlightIndex',
    'isMatchCase',
  ]);
  const { isFindAndReplaceModalOpen } = useMainStore([
    'isFindAndReplaceModalOpen',
  ]);

  const { listRef } = useReactVirtualizedStore(['listRef']);

  const [isReplacing, setIsReplacing] = useState(false);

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

  const getMatchCase = () => {
    if (isFindAndReplaceModalOpen) {
      if (isMatchCase) {
        return 'g';
      }
      return 'giu';
    }
    return 'giu';
  };

  const getRegex = (query: string) => {
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const isAlphaNumeric = /^[a-zA-Z0-9\s]+$/.test(escapedQuery);

    const matchCase = getMatchCase();

    return isAlphaNumeric
      ? new RegExp(`(\\b${escapedQuery}\\b)`, matchCase)
      : new RegExp(`(${escapedQuery})`, matchCase);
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
              transcription_segment: item.transcription_segment,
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
      isMatchCase,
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

  const replaceAllMatches = useCallback(
    async (
      items: any[],
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
      numberpagescached: number,
      setTranscription: ((data: any[]) => void) | undefined,
      updateTranscript: (data: {
        process_id: string;
        transcribe_timestamps: any[];
      }) => Promise<any>,
    ) => {
      if (!findQuery.trim() || !items.length) {
        return {
          success: false,
          message: 'Invalid query or no items to search',
        };
      }

      // Create a regex for finding matches
      const regex = getRegex(findQuery);

      // Create a deep copy of the items to avoid mutating the original
      const updatedItems = JSON.parse(JSON.stringify(items));
      let totalReplacements = 0;

      // Get unique segment indices from highlight positions
      const affectedSegmentIndices = [
        ...new Set(
          highlightPositions.map((position) => position.transcription_segment),
        ),
      ];

      console.log('affectedSegmentIndices', affectedSegmentIndices);

      if (affectedSegmentIndices.length === 0) {
        return {
          success: false,
          replacements: 0,
          message: 'No matches found to replace',
        };
      }

      setIsReplacing(true);

      // Only update the affected segments
      affectedSegmentIndices.forEach((segmentIndex) => {
        const item = updatedItems[segmentIndex];

        if (item && item.timestamp_text) {
          const originalText = item.timestamp_text;
          const newText = originalText.replace(regex, replaceQuery);

          // Only update if there was a change
          if (newText !== originalText) {
            item.timestamp_text = newText;
            totalReplacements += (originalText.match(regex) || []).length;

            // Also update the text in each segment
            if (item.segments && Array.isArray(item.segments)) {
              // Distribute the new text across segments proportionally
              const words = newText
                .split(' ')
                .filter((word: string) => word.trim() !== '');
              const segmentCount = item.segments.length;
              const wordsPerSegment = Math.ceil(words.length / segmentCount);

              item.segments.forEach((segment: any, idx: number) => {
                const startIdx = idx * wordsPerSegment;
                const endIdx = Math.min(
                  (idx + 1) * wordsPerSegment,
                  words.length,
                );
                const segmentWords = words.slice(startIdx, endIdx);
                segment.timestamp_text = segmentWords.join(' ');

                // Update the individual words in the segment
                if (segment.words && Array.isArray(segment.words)) {
                  const start = timestampToSeconds(segment.timestamp_start);
                  const end = timestampToSeconds(segment.timestamp_end);
                  const totalDuration = end - start;
                  const wordDuration = totalDuration / segmentWords.length;

                  // Create new word segments with updated text
                  segment.words = segmentWords.map(
                    (word: string, wordIdx: number) => {
                      // If there's an existing word at this index, use its properties
                      const existingWord = segment.words[wordIdx];
                      const segmentStart = start + wordIdx * wordDuration;
                      const segmentEnd = segmentStart + wordDuration;

                      return {
                        timestamp_end:
                          existingWord?.timestamp_end ||
                          convertSecondsToTimestamp(segmentEnd),
                        timestamp_start:
                          existingWord?.timestamp_start ||
                          convertSecondsToTimestamp(segmentStart),
                        confidence: existingWord?.confidence || 1.0,
                        speaker: existingWord?.speaker || null,
                        timestamp_text: word,
                        word_segment_idx: wordIdx,
                      };
                    },
                  );
                }
              });
            }
          }
        }
      });

      // Extract only the segments that need to be updated for the API
      const segmentsToUpdate = affectedSegmentIndices
        .flatMap((index) => {
          const item = updatedItems[index];
          if (!item || !item.segments) return [];

          // Return all segments from this item
          return item.segments.map((segment: any) => ({
            _id: segment._id,
            segment_idx: segment.segment_idx,
            timestamp_text: segment.timestamp_text,
            timestamp_start: segment.timestamp_start,
            timestamp_end: segment.timestamp_end,
            proofread: segment.proofread || false,
            words: segment.words || [],
          }));
        })
        .filter((segment) => segment._id);

      console.log('segmentsToUpdate', segmentsToUpdate);
      console.log('totalReplacements', totalReplacements);

      // Only proceed if we made replacements
      if (totalReplacements > 0) {
        try {
          // Persist to IndexedDB (still need to save the whole transcript)
          await persistVideoTranscriptIDB(
            processId || '',
            null,
            numberpagescached,
            updatedItems,
          );

          // If we have a process ID, update via API - only send affected segments
          if (processId) {
            try {
              await updateTranscript({
                process_id: processId,
                transcribe_timestamps: segmentsToUpdate,
              });
            } catch (error) {
              console.error('Failed to update transcript via API:', error);
              // Continue anyway since we've updated IndexedDB
            }
          }

          // Update the UI with the complete updated transcript
          if (setTranscription) {
            setTranscription(updatedItems);
          }

          // Re-run search to update highlights
          scanTextForHighlights(updatedItems, findQuery, 'segment_idx');

          setIsReplacing(false);
          return {
            success: true,
            replacements: totalReplacements,
            message: `Replaced ${totalReplacements} occurrences`,
            updatedSegments: segmentsToUpdate, // Return only the affected segments
          };
        } catch (error) {
          setIsReplacing(false);

          console.error('Error during replace operation:', error);
          return {
            success: false,
            message: 'Failed to save changes',
          };
        }
      }

      return {
        success: false,
        replacements: 0,
        message: 'No matches found to replace',
      };
    },
    [getRegex, scanTextForHighlights, highlightPositions],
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
    isMatchCase,
    replaceAllMatches,
    isReplacing,
    setIsReplacing,
  };
};

/* eslint-disable @typescript-eslint/no-loop-func */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-param-reassign */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-cond-assign */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-plusplus */
import { toast } from '@/components/ui/use-toast';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { TRANSLATION_SERVICE } from '@/lib/constants';
import {
  // persistVideoTranscriptIDB,
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranslationIDB,
  persistVideoTranscriptSentencesIDB,
} from '@/lib/helpers/localforagehelper';
import {
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import {
  // HighlightPosition,
  useHighlightSearchStore,
} from '@/zustand/stores/highlightSearchStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useCallback, useState } from 'react';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import useTranslate from '@/hooks/useTranslate';
// Define interfaces needed for type safety
interface TranscriptData {
  _id?: string;
  index_item?: number;
  segments?: any[];
  timestamp_text?: string;
  timestamp_start?: string;
  timestamp_end?: string;
  words?: TranscribeWord[];
  [key: string]: any;
}

interface ITranslatedCloseCaption {
  _id?: string;
  segment_idx: number | null;
  timestamp_text?: string;
  timestamp_start?: string;
  timestamp_end?: string;
  words?: TranscribeWord[];
  [key: string]: any;
}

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
    activeTranscriptType,
    setStoredItems,
    storedItems,
    textKey,
    setTextKey,
  } = useHighlightSearchStore([
    'original',
    'translated',
    'setHighlightPositions',
    'setTotalHighlights',
    'setSearchQuery',
    'setCurrentHighlightIndex',
    'isMatchCase',
    'activeTranscriptType',
    'setStoredItems',
    'storedItems',
    'textKey',
    'setTextKey',
  ]);
  const { isFindAndReplaceModalOpen } = useMainStore([
    'isFindAndReplaceModalOpen',
  ]);

  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);
  const { sentencesDetails, setSentencesDetails } = useIdiomsStore([
    'sentencesDetails',
    'setSentencesDetails',
  ]);

  const { setTranscriptByParagraphs, transcriptByParagraphs } =
    transcriptionStore(['setTranscriptByParagraphs', 'transcriptByParagraphs']);

  const { setCloseCaptionDetails } = transcribeStore([
    'setCloseCaptionDetails',
  ]);

  const { showTranslatedSentences } = useTranslate();

  const {
    showTranslatedData,
    setShowTranslatedData,
    translationTargetLanguage,
    isWordCountMatch,
    translationService,
    showTranslatedCloseCaption,
    setShowTranslatedCloseCaption,
  } = useTranslatedStore([
    'showTranslatedData',
    'setShowTranslatedData',
    'translationTargetLanguage',
    'isWordCountMatch',
    'translationService',
    'showTranslatedCloseCaption',
    'setShowTranslatedCloseCaption',
  ]);

  const { listRef } = useReactVirtualizedStore(['listRef']);
  const {
    findAndReplaceAllOriginal,
    findAndReplaceSingle,
    findAndReplaceAllTranslated,
  } = syncTranscript();

  const [isReplacing, setIsReplacing] = useState(false);

  // Helper function to reset the highlight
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

  // Helper function to get the match case flags
  const getMatchCase = () => {
    if (isFindAndReplaceModalOpen) {
      if (isMatchCase) {
        return 'g';
      }
      return 'giu';
    }
    return 'giu';
  };

  // Helper function to get the regex pattern
  const getRegex = (query: string) => {
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const isAlphaNumeric = /^[a-zA-Z0-9\s]+$/.test(escapedQuery);

    const matchCase = getMatchCase();

    return isAlphaNumeric
      ? new RegExp(`(\\b${escapedQuery}\\b)`, matchCase)
      : new RegExp(`(${escapedQuery})`, matchCase);
  };

  // Scan the text for highlighting and set the highlight positions
  const scanTextForHighlights = useCallback(
    (items: any[], query: string, indexKey: string = 'segment_idx') => {
      if (!query.trim()) {
        resetHighlight();
        return;
      }

      if (indexKey === 'sentence_idx') {
        setStoredItems(items);
        setTextKey('sentence');
      } else {
        setTextKey('timestamp_text');
      }

      setSearchQuery(type, query);

      const positions: any[] = [];
      const regex = getRegex(query);
      const textField =
        indexKey === 'sentence_idx' ? 'sentence' : 'timestamp_text';

      // Log the structure of the first few items to debug
      console.log(
        `First few items structure for ${type}:`,
        items.slice(0, 3).map((item) => ({
          index_item: item.index_item,
          segment_idx: item.segment_idx,
          transcription_segment: item.transcription_segment,
          _id: item._id,
          has_indexKey: !!item[indexKey],
          indexKey_value: item[indexKey],
        })),
      );

      // Find a stable indexing field across all items
      let mostReliableIndex = indexKey;
      if (
        items.length > 0 &&
        items.every((item) => item.index_item !== undefined)
      ) {
        mostReliableIndex = 'index_item';
        console.log(`Using index_item as most reliable index for ${type}`);
      } else if (
        items.length > 0 &&
        items.every((item) => item._id !== undefined)
      ) {
        mostReliableIndex = '_id';
        console.log(`Using _id as most reliable index for ${type}`);
      }

      // Create a mapping between original items and their index for consistent reference
      const itemIndexMapping = new Map();
      items.forEach((item, idx) => {
        // Try to find the most stable ID possible
        const itemId = item._id || item[indexKey] || item.segment_idx || idx;
        itemIndexMapping.set(itemId, idx);
      });

      items.forEach((item, itemIndex) => {
        if (!item[textField]) return;

        const matches = [...(item[textField].matchAll(regex) || [])];

        // Skip items with 0 matches to avoid console spam
        if (matches.length === 0) return;

        console.log(`Found ${matches.length} matches in item:`, {
          index: itemIndex,
          id: item._id,
          indexKey: item[indexKey],
          segment_idx: item.segment_idx,
          index_item: item.index_item,
        });

        matches.forEach((match) => {
          if (match.index !== undefined) {
            let currentPosition = 0;
            let matchingWordId = null;

            if (item.words && Array.isArray(item.words)) {
              for (const word of item.words) {
                const wordLength = (word.timestamp_text || word.word || '')
                  .length;

                if (
                  match.index >= currentPosition &&
                  match.index < currentPosition + wordLength + 1
                ) {
                  matchingWordId = word._id;
                  break;
                }
                currentPosition += wordLength + 1;
              }
            }

            // Make sure we have a valid segmentIndex - fallback to itemIndex if necessary
            let segmentIndex;

            // Try to find a valid segmentIndex in this priority order
            if (item.index_item !== undefined) {
              // index_item is often the most consistent across original/translated
              segmentIndex = item.index_item;
            } else if (item[indexKey] !== undefined) {
              segmentIndex = item[indexKey];
            } else if (item.segment_idx !== undefined) {
              segmentIndex = item.segment_idx;
            } else if (item.transcription_segment !== undefined) {
              segmentIndex = item.transcription_segment;
            } else {
              segmentIndex = itemIndex;
            }

            // Final check - if segmentIndex is still undefined, use the itemIndex as a last resort
            if (segmentIndex === undefined) {
              console.warn(
                `Still found undefined segmentIndex after all checks, using array index ${itemIndex} instead`,
              );
              segmentIndex = itemIndex;
            }

            positions.push({
              segmentIndex,
              textPosition: match.index,
              globalIndex: positions.length,
              text: match[0],
              timestamp_start: item.timestamp_start,
              transcription_segment:
                item[indexKey] || item.transcription_segment || segmentIndex,
              _id: matchingWordId || item._id,
              ...(item.chapterId !== undefined && {
                chapterId: item.chapterId,
              }),
              // Add these additional properties to help with debugging
              originalItemIndex: itemIndex,
              indexItemValue: item.index_item,
              _mapped_index: item._mapped_index,
            });
          }
        });
      });

      console.log(`Scanned highlights for ${type}:`, {
        query,
        positionsCount: positions.length,
        // Group positions by segmentIndex to see distribution
        bySegmentIndex: positions.reduce(
          (acc, pos) => {
            acc[pos.segmentIndex] = (acc[pos.segmentIndex] || 0) + 1;
            return acc;
          },
          {} as Record<string | number, number>,
        ),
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
      setStoredItems,
      setTextKey,
    ],
  );

  // New scan for new schema
  const scanParagraphsForHighlights = useCallback(
    (paragraphsData: any[], query: string) => {
      if (!query.trim()) {
        resetHighlight();
        return;
      }

      // Add debugging for input data
      console.log(`scanParagraphsForHighlights for ${type}:`, {
        dataLength: paragraphsData.length,
        query,
        sampleData:
          paragraphsData.length > 0 ? paragraphsData.slice(0, 2) : 'No data',
      });

      setSearchQuery(type, query);

      const positions: any[] = [];
      const regex = getRegex(query);

      paragraphsData.forEach((paragraph, index) => {
        // For sentence view, the structure might be different
        // Let's check various fields that might contain the text content
        const sentenceText = paragraph.sentence || paragraph.timestamp_text;

        // First try to get text from words array
        let fullText = '';
        if (paragraph.words && paragraph.words.length) {
          fullText = paragraph.words
            .map((word: TranscribeWord) => word.timestamp_text || word.word)
            .join(' ');
        }
        // If no words array or it didn't produce text, use sentence field
        else if (sentenceText) {
          fullText = sentenceText;
        }

        // Skip if no text content found
        if (!fullText) {
          console.log(`No text content found in item at index ${index}`);
          return;
        }

        // Update the segmentIndex determination in scanParagraphsForHighlights to check for _mapped_index
        const segmentIndex =
          paragraph._mapped_index !== undefined
            ? paragraph._mapped_index
            : paragraph.segment_idx !== undefined
              ? paragraph.segment_idx
              : paragraph.sentence_idx !== undefined
                ? paragraph.sentence_idx
                : index;

        console.log(`Processing item ${index} with text:`, {
          segmentIndex,
          fullText: fullText.substring(0, 50) + '...',
          wordCount: paragraph.words?.length || 0,
        });

        const matches = [...(fullText.matchAll(regex) || [])];

        if (matches.length > 0) {
          console.log(`Found ${matches.length} matches in item ${index}`);
        }

        matches.forEach((match) => {
          if (match.index !== undefined) {
            // Find which word contains this match
            let currentPosition = 0;
            let matchingWordId = null;

            // Only try to find matching word if words array exists
            if (paragraph.words && Array.isArray(paragraph.words)) {
              for (const word of paragraph.words) {
                const wordText = word.timestamp_text || word.word || '';
                const wordLength = wordText.length;
                if (
                  match.index >= currentPosition &&
                  match.index < currentPosition + wordLength + 1
                ) {
                  matchingWordId = word._id;
                  break;
                }
                currentPosition += wordLength + 1; // +1 for the space
              }
            }

            positions.push({
              segmentIndex,
              textPosition: match.index,
              globalIndex: positions.length,
              text: match[0],
              timestamp_start: paragraph.timestamp_start,
              transcription_segment: segmentIndex,
              _id: matchingWordId || paragraph._id,
              ...(paragraph.chapterId !== undefined && {
                chapterId: paragraph.chapterId,
              }),
              // Add additional debug info
              originalItemIndex: index,
              indexItemValue: paragraph.index_item,
              _mapped_index: paragraph._mapped_index,
            });
          }
        });
      });

      console.log(
        `Finished scanning for ${type}, found ${positions.length} highlights`,
        {
          positionsSample: positions.slice(0, 3),
        },
      );

      setHighlightPositions(type, positions);
      setTotalHighlights(type, positions.length);
    },
    [
      type,
      setHighlightPositions,
      setTotalHighlights,
      setSearchQuery,
      resetHighlight,
      getRegex,
    ],
  );

  const getTextField = useCallback(() => {
    return textKey === 'sentence' ? 'sentence' : 'timestamp_text';
  }, [textKey]);

  // Scroll to the current highlighted text
  const scrollToHighlight = useCallback(
    (index: number) => {
      if (index < 0 || index >= highlightPositions.length) {
        console.warn(
          `Invalid highlight index: ${index} (total: ${highlightPositions.length})`,
        );
        return;
      }

      console.log(
        `Scrolling to highlight ${index} for ${type}`,
        highlightPositions[index],
      );

      // First try the most specific selector with both index and type
      const highlightElement = document.querySelector(
        `[data-highlight-index="${highlightPositions[index].globalIndex}"][data-highlight-type="${type}"]`,
      );

      // If not found directly, try to find the highlight in the virtual list
      if (!highlightElement) {
        if (listRef?.current) {
          const targetHighlight = highlightPositions[index];
          if (targetHighlight) {
            // Scroll to the row containing the highlight
            listRef.current.scrollToRow(targetHighlight.segmentIndex);

            // Set active highlight index to ensure it's highlighted when it comes into view
            setCurrentHighlightIndex(type, index);

            // After scrolling, retry finding the element
            setTimeout(() => {
              const retryElement = document.querySelector(
                `[data-highlight-index="${targetHighlight.globalIndex}"][data-highlight-type="${type}"]`,
              );
              if (retryElement) {
                retryElement.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                });

                // Add a temporary class to make it more visible
                retryElement.classList.add('highlight-flashing');
                setTimeout(() => {
                  retryElement.classList.remove('highlight-flashing');
                }, 1000);
              } else {
                console.warn(
                  `Could not find highlight element after scrolling for index ${index}`,
                );
              }
            }, 100);
          }
          return;
        }
        console.warn(
          `List reference not available for scrolling to index ${index}`,
        );
        return;
      }

      // If found directly, scroll to it
      const rect = highlightElement.getBoundingClientRect();
      const headerHeight = 95;

      if (rect.top < headerHeight || rect.bottom > window.innerHeight) {
        highlightElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });

        // Add a temporary class to make it more visible
        highlightElement.classList.add('highlight-flashing');
        setTimeout(() => {
          highlightElement.classList.remove('highlight-flashing');
        }, 1000);
      }
    },
    [listRef, highlightPositions, type, setCurrentHighlightIndex],
  );

  // Render the highlighted text from the current index
  const renderHighlightedText = useCallback(
    (text: string, currentIndex: number) => {
      if (
        !searchQuery.trim() ||
        (activeTranscriptType !== 'both' && activeTranscriptType !== type)
      )
        return text;

      const regex = getRegex(searchQuery);

      // Log the current index we're trying to render
      console.log(
        `Rendering highlights for ${type} with currentIndex:`,
        currentIndex,
        {
          textSample: text.substring(0, 50) + (text.length > 50 ? '...' : ''),
          highlightPositionsCount: highlightPositions.length,
          searchQuery,
        },
      );

      // Fix the filtering logic to handle undefined segmentIndex
      const currentHighlights = highlightPositions.filter((highlight) => {
        // Check for _mapped_index in the highlight
        if (
          '_mapped_index' in highlight &&
          highlight._mapped_index !== undefined &&
          currentIndex !== undefined
        ) {
          const match = highlight._mapped_index === currentIndex;
          if (match) {
            console.log(
              `Found highlight match using _mapped_index: ${highlight._mapped_index} = ${currentIndex}`,
            );
            return true;
          }
        }

        // For translated content, first try to match on sentence_idx if available
        if (
          type === 'translated' &&
          highlight.transcription_segment !== undefined
        ) {
          const match = highlight.transcription_segment === currentIndex;
          if (match) {
            console.log(
              `Found highlight match using transcription_segment: ${highlight.transcription_segment} = ${currentIndex}`,
            );
            return true;
          }
        }

        // If index_item is present, use that for matching since it's most reliable
        if (
          highlight.indexItemValue !== undefined &&
          currentIndex !== undefined
        ) {
          const match = highlight.indexItemValue === currentIndex;
          if (match) {
            console.log(
              `Found highlight match using indexItemValue: ${highlight.indexItemValue} = ${currentIndex}`,
            );
            return true;
          }
        }

        // If the segmentIndex is undefined, we might need a different strategy
        if (highlight.segmentIndex === undefined) {
          // For debugging - log items with undefined segmentIndex
          console.log(
            'Found highlight with undefined segmentIndex:',
            highlight,
          );
          // Return false since we can't match it
          return false;
        }

        // Check all variations of the index for matching
        const match =
          highlight.segmentIndex === currentIndex ||
          highlight.originalItemIndex === currentIndex;

        if (match) {
          console.log(
            `Found highlight match using segmentIndex or originalItemIndex: ${highlight.segmentIndex} or ${highlight.originalItemIndex} = ${currentIndex}`,
          );
          return true;
        }

        return false;
      });

      console.log('CurrentHighlights:', {
        currentIndex,
        matches: currentHighlights.length,
        highlightIndices: currentHighlights.map((h) => h.segmentIndex),
      });

      // If no matches found but we have highlights, try a more permissive matching
      if (currentHighlights.length === 0 && highlightPositions.length > 0) {
        console.log('No direct matches found, trying to find text matches');

        // Try to match by text content directly
        const textMatches = text.match(regex);
        if (textMatches) {
          console.log(
            `Found ${textMatches.length} text matches directly in content`,
          );
        }
      }

      const parts = text.split(regex);
      let highlightIdx = 0;

      return parts.map((part, idx) => {
        if (regex.test(part)) {
          const highlightInfo = currentHighlights[highlightIdx++];

          // Find the global index of this highlight
          const globalHighlightIndex = highlightInfo
            ? highlightPositions.findIndex(
                (h) => h.globalIndex === highlightInfo.globalIndex,
              )
            : -1;

          // Check if this highlight is the active one
          const isActiveHighlight =
            highlightInfo &&
            currentHighlightIndex !== -1 &&
            highlightInfo.globalIndex ===
              highlightPositions[currentHighlightIndex]?.globalIndex &&
            (activeTranscriptType === 'both' || activeTranscriptType === type);

          console.log('Highlight rendering:', {
            part,
            isActiveHighlight,
            highlightGlobalIndex: highlightInfo?.globalIndex,
            currentHighlightIndex,
            currentHighlightGlobalIndex:
              highlightPositions[currentHighlightIndex]?.globalIndex,
            segmentIndex: currentIndex,
            match: highlightInfo
              ? highlightInfo.globalIndex ===
                highlightPositions[currentHighlightIndex]?.globalIndex
              : false,
          });

          return (
            <span
              key={`highlight-${currentIndex}-${idx}`}
              className={cn('highlight', isActiveHighlight && 'active')}
              data-highlight-index={highlightInfo?.globalIndex}
              data-highlight-type={type}
              data-segment-index={currentIndex}
              data-timestamp-start={highlightInfo?.timestamp_start}
              title={
                highlightInfo
                  ? `Match ${globalHighlightIndex + 1} of ${highlightPositions.length}`
                  : ''
              }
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
      type,
      highlightPositions,
      currentHighlightIndex,
      activeTranscriptType,
    ],
  );

  const renderHighlightedTextForParagraphs = useCallback(
    (paragraphData: any, index: number) => {
      if (
        !searchQuery.trim() ||
        (activeTranscriptType !== 'both' && activeTranscriptType !== type)
      )
        return (
          paragraphData.words
            ?.map((word: TranscribeWord) => word.timestamp_text || word.word)
            .join(' ') || ''
        );

      const fullText =
        paragraphData.words
          ?.map((word: TranscribeWord) => word.timestamp_text || word.word)
          .join(' ') || '';

      if (!fullText) return '';

      const regex = getRegex(searchQuery);

      const segmentIndex =
        paragraphData.segment_idx !== undefined
          ? paragraphData.segment_idx
          : index;

      const currentHighlights = highlightPositions.filter(
        (highlight) => highlight.segmentIndex === segmentIndex,
      );

      const parts = fullText.split(regex);
      let highlightIdx = 0;

      return parts.map((part: string, idx: number) => {
        if (regex.test(part)) {
          const highlightInfo = currentHighlights[highlightIdx++];

          // Find the global index of this highlight
          const globalHighlightIndex = highlightInfo
            ? highlightPositions.findIndex(
                (h) => h.globalIndex === highlightInfo.globalIndex,
              )
            : -1;

          // Check if this highlight is the active one
          const isActiveHighlight =
            highlightInfo &&
            currentHighlightIndex !== -1 &&
            highlightInfo.globalIndex ===
              highlightPositions[currentHighlightIndex]?.globalIndex &&
            (activeTranscriptType === 'both' || activeTranscriptType === type);

          return (
            <span
              key={`highlight-${segmentIndex}-${idx}`}
              className={cn('highlight', isActiveHighlight && 'active')}
              data-highlight-index={highlightInfo?.globalIndex}
              data-highlight-type={type}
              data-segment-index={segmentIndex}
              data-timestamp-start={highlightInfo?.timestamp_start}
              title={
                highlightInfo
                  ? `Match ${globalHighlightIndex + 1} of ${highlightPositions.length}`
                  : ''
              }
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
      type,
      highlightPositions,
      currentHighlightIndex,
      activeTranscriptType,
      getRegex,
    ],
  );

  // Helper function to display toast error
  const displayToastError = (description: string) => {
    return toast({
      variant: 'destructive',
      title: toastLang.error,
      description,
    });
  };

  // Helper function to get the language code for persistence
  const getLanguageCode = (language: any): string => {
    if (typeof language === 'string') {
      return language;
    }
    if (language && typeof language === 'object') {
      // Try to access iso_code if available
      return language.iso_code || language.code || String(language);
    }
    return String(language);
  };

  // Helper function to handle original data update
  const handleOriginalDataUpdate = async (
    wordId: string | null,
    replaceQuery: string,
    processId?: string | null,
    findQuery?: string,
    isReplaceAll: boolean = false,
  ) => {
    try {
      if (!isReplaceAll && wordId) {
        // Use findAndReplaceSingle for single word replacement
        const response = await findAndReplaceSingle({
          word_id: wordId,
          replace_with: replaceQuery || '',
        });

        const responseData = response.data;

        if (responseData.success && responseData.data) {
          // eslint-disable-next-line @typescript-eslint/naming-convention
          const { new_word, belongs_to } = responseData.data;

          if (transcriptByParagraphs) {
            const transcriptCopy = [...transcriptByParagraphs];

            const paragraphIndex = transcriptCopy.findIndex(
              (paragraph) => paragraph._id === belongs_to.paragraph,
            );

            if (paragraphIndex !== -1) {
              transcriptCopy[paragraphIndex].words = transcriptCopy[
                paragraphIndex
              ].words.map((word) =>
                word.timestamp_start === new_word.timestamp_start
                  ? {
                      ...word,
                      _id: new_word._id,
                      timestamp_text: new_word.word,
                      word: new_word.word,
                      confidence: new_word.confidence,
                      speaker: new_word.speaker,
                      is_deleted: false,
                      version: new_word.version,
                    }
                  : word,
              );
            }

            persistVideoTranscriptParagraphsIDB(
              processId || '',
              true,
              0,
              transcriptCopy,
            ).then(() => {
              setTranscriptByParagraphs(transcriptCopy);
            });
          }

          if (closeCaptionDetails) {
            const closeCaptionCopy = [...closeCaptionDetails];

            const closeCaptionIndex = closeCaptionCopy.findIndex(
              (closeCaption) => closeCaption._id === belongs_to.segment,
            );

            if (closeCaptionIndex !== -1) {
              closeCaptionCopy[closeCaptionIndex].words = closeCaptionCopy[
                closeCaptionIndex
              ].words.map((word) =>
                word.timestamp_start === new_word.timestamp_start
                  ? {
                      ...word,
                      _id: new_word._id,
                      timestamp_text: new_word.word,
                      word: new_word.word,
                      confidence: new_word.confidence,
                      speaker: new_word.speaker,
                      is_deleted: false,
                      version: new_word.version,
                    }
                  : word,
              );
            }

            persistVideoTranscriptCloseCaptionIDB(
              processId || '',
              true,
              0,
              closeCaptionCopy,
            ).then(() => {
              setCloseCaptionDetails(closeCaptionCopy);
            });
          }

          // add sentence
          if (sentencesDetails) {
            const sentenceCopy = [...sentencesDetails];

            const sentenceIndex = sentenceCopy.findIndex(
              (sentence) => sentence._id === belongs_to.sentence,
            );

            if (sentenceIndex !== -1) {
              sentenceCopy[sentenceIndex].words = sentenceCopy[
                sentenceIndex
              ].words.map((word) =>
                word.timestamp_start === new_word.timestamp_start
                  ? {
                      ...word,
                      _id: new_word._id,
                      timestamp_text: new_word.word,
                      word: new_word.word,
                      confidence: new_word.confidence,
                      speaker: new_word.speaker,
                      is_deleted: false,
                      version: new_word.version,
                    }
                  : word,
              );
            }

            persistVideoTranscriptSentencesIDB(
              processId || '',
              true,
              0,
              sentenceCopy,
            ).then(() => {
              setSentencesDetails(sentenceCopy);
            });
          }
        }
      } else if (processId && isReplaceAll) {
        // Use findAndReplaceAllOriginal for multiple replacements
        const response = await findAndReplaceAllOriginal({
          process_id: processId,
          find: findQuery || '',
          replace_with: replaceQuery || '',
        });

        // Now add code to update and persist all stores after replace all
        const responseData = response.data;

        console.log('responseData', responseData);

        // Check if response contains updated words data
        if (responseData.success && responseData.data) {
          const { updated_words: updatedWords } = responseData.data;

          if (Array.isArray(updatedWords) && updatedWords.length > 0) {
            // Process the API response directly instead of regex replacement
            console.log(
              `Successfully updated ${updatedWords.length} words via API`,
            );

            // 1. Update paragraphs
            if (transcriptByParagraphs) {
              const transcriptCopy = [...transcriptByParagraphs];
              let hasChanges = false;

              updatedWords.forEach(({ new_word, belongs_to }) => {
                if (belongs_to?.paragraph) {
                  const paragraphIndex = transcriptCopy.findIndex(
                    (paragraph) => paragraph._id === belongs_to.paragraph,
                  );

                  if (paragraphIndex !== -1) {
                    transcriptCopy[paragraphIndex].words = transcriptCopy[
                      paragraphIndex
                    ].words.map((word) =>
                      word.timestamp_start === new_word.timestamp_start
                        ? {
                            ...word,
                            _id: new_word._id,
                            timestamp_text: new_word.word,
                            word: new_word.word,
                            confidence: new_word.confidence,
                            speaker: new_word.speaker,
                            is_deleted: false,
                            version: new_word.version,
                          }
                        : word,
                    );
                    hasChanges = true;
                  }
                }
              });

              if (hasChanges) {
                persistVideoTranscriptParagraphsIDB(
                  processId,
                  true,
                  0,
                  transcriptCopy,
                ).then(() => {
                  setTranscriptByParagraphs(transcriptCopy);
                });
              }
            }

            // 2. Update close captions
            if (closeCaptionDetails) {
              const closeCaptionCopy = [...closeCaptionDetails];
              let hasChanges = false;

              updatedWords.forEach(({ new_word, belongs_to }) => {
                if (belongs_to?.segment) {
                  const segmentIndex = closeCaptionCopy.findIndex(
                    (caption) => caption._id === belongs_to.segment,
                  );

                  if (segmentIndex !== -1) {
                    closeCaptionCopy[segmentIndex].words = closeCaptionCopy[
                      segmentIndex
                    ].words.map((word) =>
                      word.timestamp_start === new_word.timestamp_start
                        ? {
                            ...word,
                            _id: new_word._id,
                            timestamp_text: new_word.word,
                            word: new_word.word,
                            confidence: new_word.confidence,
                            speaker: new_word.speaker,
                            is_deleted: false,
                            version: new_word.version,
                          }
                        : word,
                    );
                    hasChanges = true;
                  }
                }
              });

              if (hasChanges) {
                persistVideoTranscriptCloseCaptionIDB(
                  processId,
                  true,
                  0,
                  closeCaptionCopy,
                ).then(() => {
                  setCloseCaptionDetails(closeCaptionCopy);
                });
              }
            }

            // 3. Update sentences
            if (sentencesDetails) {
              const sentencesCopy = [...sentencesDetails];
              let hasChanges = false;

              updatedWords.forEach(({ new_word, belongs_to }) => {
                if (belongs_to?.sentence) {
                  const sentenceIndex = sentencesCopy.findIndex(
                    (sentence) => sentence._id === belongs_to.sentence,
                  );

                  if (sentenceIndex !== -1) {
                    sentencesCopy[sentenceIndex].words = sentencesCopy[
                      sentenceIndex
                    ].words.map((word) =>
                      word.timestamp_start === new_word.timestamp_start
                        ? {
                            ...word,
                            _id: new_word._id,
                            timestamp_text: new_word.word,
                            word: new_word.word,
                            confidence: new_word.confidence,
                            speaker: new_word.speaker,
                            is_deleted: false,
                            version: new_word.version,
                          }
                        : word,
                    );
                    hasChanges = true;
                  }
                }
              });

              if (hasChanges) {
                persistVideoTranscriptSentencesIDB(
                  processId,
                  true,
                  0,
                  sentencesCopy,
                ).then(() => {
                  setSentencesDetails(sentencesCopy);
                });
              }
            }
          } else {
            // Fallback to current regex approach if API response doesn't contain updated_words
            const regex = getRegex(findQuery || '');
            // 1. Update transcriptByParagraphs if it exists
            if (transcriptByParagraphs) {
              const transcriptCopy = [...transcriptByParagraphs];
              let hasChanges = false;

              transcriptCopy.forEach((paragraph) => {
                if (paragraph.words && Array.isArray(paragraph.words)) {
                  paragraph.words.forEach((word) => {
                    if (regex.test(word.timestamp_text)) {
                      word.timestamp_text = word.timestamp_text.replace(
                        regex,
                        replaceQuery,
                      );
                      word.word = word.timestamp_text;
                      hasChanges = true;
                    }
                  });
                }
              });

              if (hasChanges) {
                persistVideoTranscriptParagraphsIDB(
                  processId,
                  true,
                  0,
                  transcriptCopy,
                ).then(() => {
                  setTranscriptByParagraphs(transcriptCopy);
                });
              }
            }

            // 2. Update and persist closeCaptionDetails if it exists
            if (closeCaptionDetails) {
              const closeCaptionCopy = [...closeCaptionDetails];
              let hasChanges = false;

              closeCaptionCopy.forEach((segment) => {
                if (segment.words && Array.isArray(segment.words)) {
                  segment.words.forEach((word) => {
                    if (regex.test(word.timestamp_text)) {
                      word.timestamp_text = word.timestamp_text.replace(
                        regex,
                        replaceQuery,
                      );
                      word.word = word.timestamp_text;
                      hasChanges = true;
                    }
                  });
                }
              });

              if (hasChanges) {
                persistVideoTranscriptCloseCaptionIDB(
                  processId,
                  true,
                  0,
                  closeCaptionCopy,
                ).then(() => {
                  setCloseCaptionDetails(closeCaptionCopy);
                });
              }
            }

            // 3. Update and persist sentencesDetails if it exists
            if (sentencesDetails) {
              const sentencesCopy = [...sentencesDetails];
              let hasChanges = false;

              sentencesCopy.forEach((sentence) => {
                if (sentence.words && Array.isArray(sentence.words)) {
                  sentence.words.forEach((word) => {
                    if (regex.test(word.timestamp_text)) {
                      word.timestamp_text = word.timestamp_text.replace(
                        regex,
                        replaceQuery,
                      );
                      word.word = word.timestamp_text;
                      hasChanges = true;
                    }
                  });
                }
              });

              if (hasChanges) {
                persistVideoTranscriptSentencesIDB(
                  processId,
                  true,
                  0,
                  sentencesCopy,
                ).then(() => {
                  setSentencesDetails(sentencesCopy);
                });
              }
            }
          }
        }
      }
    } catch (error) {
      displayToastError(`Failed to update transcript via API: ${error}`);
    }
  };

  // Helper function to handle translated data update
  const handleTranslatedDataUpdate = async (
    processId: string | null,
    targetLanguage: string,
    modelUsed: string,
    createdBy: string,
    findQuery: string,
    findIds: any[],
    replaceQuery: string,
    updatedItems: any[],
  ) => {
    // First persist to IndexDB
    if (processId && translationTargetLanguage) {
      const serviceId = translationService || 'default';
      const langCode = getLanguageCode(translationTargetLanguage);
      const serviceWithModel = `${serviceId}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`;

      // Update translated data for transcript view
      if (showTranslatedData) {
        const translateCopy = [...showTranslatedData];
        const updatedTranscriptData = translateCopy.map((item) => {
          // Check if this item is in the updated items list
          const updatedItem = updatedItems.find(
            (updated) => updated._id === item._id,
          );
          if (updatedItem) {
            return { ...item, timestamp_text: updatedItem.timestamp_text };
          }
          return item;
        });
        setShowTranslatedData(updatedTranscriptData);
      }

      // Update translated data for closed caption view
      if (showTranslatedCloseCaption) {
        const closeCaptionCopy = [...showTranslatedCloseCaption];
        const updatedCCData = closeCaptionCopy.map((item) => {
          const updatedItem = updatedItems.find(
            (updated) =>
              updated.segment_idx === item.segment_idx ||
              updated._id === item._id,
          );
          if (updatedItem) {
            // Preserve the ITranslatedCloseCaption type by keeping all original properties
            return {
              ...item,
              timestamp_text: updatedItem.timestamp_text,
              // Ensure the words array is also updated if available
              words: updatedItem.words || item.words,
            };
          }
          return item;
        });

        // Force refresh UI by creating a completely new array to ensure state update is detected
        setShowTranslatedCloseCaption([...updatedCCData]);

        // Trigger a notification to indicate the update succeeded
        toast({
          title: 'Replacement Applied',
          description: `Successfully updated ${updatedItems.length} closed caption item(s)`,
          duration: 3000,
        });
      }

      // For sentences, we'll need to refresh the data by calling the appropriate function
      // if the sentences view is in use
      if (
        showTranslatedSentences &&
        typeof showTranslatedSentences === 'function'
      ) {
        // Call the function to refresh sentences data with updated content
        showTranslatedSentences({
          target_translation_iso_code: langCode,
          isWordCountMatchPayload: isWordCountMatch,
          callApi: true,
        });
      }

      // Persist changes to IndexedDB
      await persistVideoTranslationIDB(
        processId || '',
        serviceWithModel,
        langCode,
        updatedItems,
      );

      // Force re-render by dispatching a custom event
      window.dispatchEvent(
        new CustomEvent('translation-data-updated', {
          detail: {
            type: 'closeCaption',
            timestamp: Date.now(),
          },
        }),
      );
    }

    // Keep API code but comment it out for future use
    /*
    if (processId) {
      try {
        const payload = {
          process_id: processId,
          target_translation_iso_code: targetLanguage,
          model_used: modelUsed,
          created_by: createdBy,
          find: findQuery,
          find_ids: findIds.map((id) => ({ _id: id })),
          replace_with: replaceQuery,
        };

        await findAndReplaceAllTranslated(payload);
      } catch (error) {
        displayToastError(
          `Failed to update translated transcript via API: ${error}`,
        );
      }
    }
    */
  };

  // Helper function to get view type
  const getViewType = () => {
    const { pathname } = window.location;
    if (pathname.includes('/closecaption')) {
      return 'closedcaption';
    }
    if (pathname.includes('/sentence')) {
      return 'sentence';
    }
    if (pathname.includes('/chapter')) {
      return 'chapter';
    }
    return 'transcript';
  };

  // Helper function to handle replacement results
  const handleReplacementResults = async (
    // numberpagescached: number,
    totalReplacements: number,
    updatedItems: any[],
    segmentsToUpdate: any[],
    dataType: 'original' | 'translated',
    processId: string | null,
    modelUsed: string,
    createdBy: string,
    findQuery: string,
    replaceQuery: string,
    // targetWord: string,
    findIds: string[],
    wordId: string | null,
    targetLanguage?: string,
    // Removing these parameters since they're now available from the store
    // translationService?: string,
    // translationLanguage?: string,
    // isWordCountMatch?: boolean,
    // setShowTranslatedData?: (data: any[]) => void,
    isReplaceAll?: boolean,
  ) => {
    if (totalReplacements <= 0) {
      return {
        success: false,
        replacements: 0,
        message: 'No matches found to replace',
      };
    }

    try {
      if (dataType === 'translated') {
        if (!modelUsed || !createdBy || !targetLanguage || !findIds) {
          throw new Error('Missing required parameters for translated update');
        }

        await handleTranslatedDataUpdate(
          processId,
          targetLanguage,
          modelUsed,
          createdBy,
          findQuery,
          findIds,
          replaceQuery,
          updatedItems,
        );
      } else {
        await handleOriginalDataUpdate(
          wordId,
          replaceQuery,
          processId,
          findQuery,
          isReplaceAll, // Pass true for replaceAll, false for single replacement
        );
      }

      resetHighlight();
      scanTextForHighlights(updatedItems, findQuery, 'segment_idx');

      return {
        success: true,
        replacements: totalReplacements,
        message: `Replaced ${totalReplacements} occurrences`,
        updatedSegments: segmentsToUpdate,
      };
    } catch (error) {
      setIsReplacing(false);

      displayToastError(`Error during replace operation: ${error}`);
      return {
        success: false,
        message: 'Failed to save changes',
      };
    }
  };

  // Helper function to extract segments to update
  const extractSegmentsToUpdate = (
    updatedItems: any[],
    affectedSegmentIndices: number[],
  ) => {
    if (textKey === 'sentence') {
      return affectedSegmentIndices
        .map((index) => {
          const item = updatedItems[index];
          if (!item) return null;

          return {
            _id: item._id || '',
            sentence_idx: item.sentence_idx,
            sentence: item.sentence,
            timestamp_start: item.timestamp_start,
            timestamp_end: item.timestamp_end,
            chapter: item.chapter,
          };
        })
        .filter(Boolean);
    }

    return affectedSegmentIndices
      .flatMap((index) => {
        const item = updatedItems[index];
        if (!item || !item.segments) return [];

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
  };

  // Helper function to create updated word segments
  const createUpdatedWordSegment = (
    word: string,
    wordIdx: number,
    existingWord: any,
    segmentStart: number,
    wordDuration: number,
  ) => {
    const segmentEnd = segmentStart + wordDuration;

    return {
      timestamp_end:
        existingWord?.timestamp_end || convertSecondsToTimestamp(segmentEnd),
      timestamp_start:
        existingWord?.timestamp_start ||
        convertSecondsToTimestamp(segmentStart),
      confidence: existingWord?.confidence || 1.0,
      speaker: existingWord?.speaker || null,
      timestamp_text: word,
      word_segment_idx: wordIdx,
    };
  };

  // Helper function to update word segments
  const updateWordSegments = (segment: any, segmentWords: string[]) => {
    if (!segment.words || !Array.isArray(segment.words)) return;

    const start = timestampToSeconds(segment.timestamp_start);
    const end = timestampToSeconds(segment.timestamp_end);
    const totalDuration = end - start;
    const wordDuration = totalDuration / segmentWords.length;

    // Create new word segments with updated text
    segment.words = segmentWords.map((word: string, wordIdx: number) => {
      const existingWord = segment.words[wordIdx];
      const segmentStart = start + wordIdx * wordDuration;

      return createUpdatedWordSegment(
        word,
        wordIdx,
        existingWord,
        segmentStart,
        wordDuration,
      );
    });
  };

  // Helper function to update segments with new text
  const updateSegmentsWithNewText = (item: any, newText: string) => {
    if (!item.segments || !Array.isArray(item.segments)) return;

    // Distribute the new text across segments proportionally
    const words = newText
      .split(' ')
      .filter((word: string) => word.trim() !== '');

    const segmentCount = item.segments.length;
    const wordsPerSegment = Math.ceil(words.length / segmentCount);

    item.segments.forEach((segment: any, idx: number) => {
      const startIdx = idx * wordsPerSegment;
      const endIdx = Math.min((idx + 1) * wordsPerSegment, words.length);
      const segmentWords = words.slice(startIdx, endIdx);
      segment.timestamp_text = segmentWords.join(' ');

      updateWordSegments(segment, segmentWords);
    });
  };

  // Safe function to update state with data format validation
  const safelyUpdateTranslatedState = (
    data: any[],
    viewType: string,
    hasChanges: boolean,
  ) => {
    try {
      // Clone the data to avoid reference issues
      const safeData = [...data];

      console.log(`Attempting to update state for view: ${viewType}`, {
        dataLength: safeData.length,
        firstItemSample: safeData[0]
          ? JSON.stringify(safeData[0]).substring(0, 100) + '...'
          : 'No items',
      });

      // Update primary view state based on current view
      if (viewType === 'closedcaption' && showTranslatedCloseCaption) {
        console.log(
          'Updating showTranslatedCloseCaption with type safety check',
        );
        // Ensure we have the correct format for closedcaption data
        // Only update if the data appears to match the expected format
        const hasRequiredFields =
          safeData.length === 0 ||
          safeData.every(
            (item) => item && typeof item === 'object' && 'segment_idx' in item,
          );

        if (hasRequiredFields) {
          // Update in memory
          setShowTranslatedCloseCaption(safeData as any);

          // Persist to IndexedDB
          persistVideoTranslationIDB(
            processId,
            `${serviceId}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
            langCode,
            safeData,
          );

          // Dispatch event to trigger UI updates
          window.dispatchEvent(
            new CustomEvent('translation-data-updated', {
              detail: {
                type: 'closeCaption',
                timestamp: Date.now(),
              },
            }),
          );

          // Tell any components listening that they should reload data on next view
          localStorage.setItem('translation_data_stale', 'true');
        } else {
          console.error('Data format mismatch for closedcaption view', {
            sample: safeData[0],
          });
          return false;
        }
      } else if (viewType === 'sentence') {
        console.log('Processing sentence view');
        // Don't use showTranslatedSentencesData or setShowTranslatedSentencesData
      } else if (showTranslatedData) {
        console.log('Updating showTranslatedData with type safety check');
        // Ensure we have the correct format for translated data
        const hasRequiredFields =
          safeData.length === 0 ||
          safeData.every(
            (item) =>
              item && typeof item === 'object' && 'timestamp_text' in item,
          );

        if (hasRequiredFields) {
          // Update in memory
          setShowTranslatedData(safeData as any);

          // Persist to IndexedDB
          persistVideoTranslationIDB(
            processId,
            `${serviceId}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
            langCode,
            safeData,
          );

          // Tell any components listening that they should reload data on next view
          localStorage.setItem('translation_data_stale', 'true');
        } else {
          console.error('Data format mismatch for translated data', {
            sample: safeData[0],
          });
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Error updating translated state:', error);
      return false;
    }
  };

  // Helper function to replace text in the translated data and persist to IndexDB
  const replaceTranslatedText = useCallback(
    async (
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
    ) => {
      // Get the current view type
      const viewType = getViewType();
      const isCloseCaptionView = viewType === 'closedcaption';
      const isSentenceView = viewType === 'sentence';
      const isChapterView = viewType === 'chapter';

      console.log('Current view detected:', { viewType });

      // Determine the correct data source based on view type
      let localTranslatedData: (TranscriptData | ITranslatedCloseCaption)[] =
        [];
      if (viewType === 'closedcaption' && showTranslatedCloseCaption) {
        localTranslatedData = showTranslatedCloseCaption as (
          | TranscriptData
          | ITranslatedCloseCaption
        )[];
      } else if (viewType === 'sentence') {
        localTranslatedData = [];
      } else if (showTranslatedData) {
        localTranslatedData = showTranslatedData;
      }

      if (!localTranslatedData || !localTranslatedData.length) {
        console.error('No translated data available for the current view:', {
          viewType,
        });
        return {
          success: false,
          message: 'No translated data available for this view',
        };
      }

      try {
        setIsReplacing(true);

        // Create a regex for the search
        const regex = getRegex(findQuery);

        // Create a copy of the translated data to modify
        let currentTranslatedData: (
          | TranscriptData
          | ITranslatedCloseCaption
        )[] = [];
        if (viewType === 'closedcaption' && showTranslatedCloseCaption) {
          currentTranslatedData = showTranslatedCloseCaption as (
            | TranscriptData
            | ITranslatedCloseCaption
          )[];
        } else if (viewType === 'sentence') {
          currentTranslatedData = [];
        } else if (showTranslatedData) {
          currentTranslatedData = showTranslatedData;
        }
        let hasChanges = false;
        let replacementCount = 0;

        // Replace text in all translated items
        currentTranslatedData.forEach((item) => {
          if (item && item.timestamp_text) {
            // Check if this item has a match
            if (regex.test(item.timestamp_text)) {
              // Replace text and track changes
              const originalText = item.timestamp_text;
              item.timestamp_text = item.timestamp_text.replace(
                regex,
                replaceQuery,
              );

              // If text actually changed, count it as a replacement
              if (originalText !== item.timestamp_text) {
                replacementCount++;
                hasChanges = true;
                console.log(`Replaced text in item ${item._id || 'unknown'}:`, {
                  before: originalText,
                  after: item.timestamp_text,
                  viewType,
                });
              }
            }
          }
        });

        if (hasChanges) {
          // Persist changes to IndexDB based on the view type
          if (processId && translationTargetLanguage) {
            const serviceId = translationService || 'default';
            const langCode = getLanguageCode(translationTargetLanguage);
            const serviceWithModel = isWordCountMatch
              ? `${serviceId}-${TRANSLATION_SERVICE.O1MINI}`
              : `${serviceId}-${TRANSLATION_SERVICE.GPT4O}`;

            try {
              await persistVideoTranslationIDB(
                processId,
                serviceWithModel,
                langCode,
                currentTranslatedData,
              );

              console.log('Successfully persisted data to IndexDB');
            } catch (persistError) {
              console.error('Error persisting to IndexDB:', persistError);
            }

            // Update all relevant states using the safe update function
            const updateSuccess = safelyUpdateTranslatedState(
              currentTranslatedData,
              viewType,
              hasChanges,
            );

            if (updateSuccess) {
              toast({
                title: toastLang.success,
                description: `Replaced ${replacementCount} occurrences of "${findQuery}" with "${replaceQuery}"`,
              });

              // Reset highlight and rescan for highlights with the updated text
              resetHighlight();
              scanTextForHighlights(currentTranslatedData, findQuery);

              // Update current highlight if there are still highlights
              if (highlightPositions.length > 0) {
                const nextIndex = 0;
                setCurrentHighlightIndex(type, nextIndex);
                scrollToHighlight(nextIndex);
              }
            } else {
              toast({
                variant: 'destructive',
                title: toastLang.error,
                description: 'Error updating translated text in the UI',
              });
            }
          }
        } else {
          toast({
            variant: 'default',
            title: 'No matches found',
            description: `No matches found for "${findQuery}"`,
          });
        }

        setIsReplacing(false);
        return {
          success: true,
          replacements: replacementCount,
          message: hasChanges
            ? `Replaced ${replacementCount} occurrences`
            : 'No matches found',
          viewType,
        };
      } catch (error) {
        setIsReplacing(false);
        displayToastError(`Error replacing translated text: ${error}`);
        return {
          success: false,
          message: 'Failed to replace text',
        };
      }
    },
    [
      showTranslatedData,
      setShowTranslatedData,
      showTranslatedCloseCaption,
      setShowTranslatedCloseCaption,
      highlightPositions,
      translationTargetLanguage,
      translationService,
      isWordCountMatch,
      getRegex,
      resetHighlight,
      scanTextForHighlights,
      setCurrentHighlightIndex,
      scrollToHighlight,
      type,
    ],
  );

  const replaceAllMatches = useCallback(
    async (
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
    ) => {
      // Set the replacing state to true
      setIsReplacing(true);

      try {
        // Handle different replacement based on type
        if (type === 'translated') {
          // Use the translated text replacement function
          return await replaceTranslatedText(
            findQuery,
            replaceQuery,
            processId,
          );
        }

        // Original text replacement
        await handleOriginalDataUpdate(
          null, // wordId is null for replace all
          replaceQuery, // replace with this text
          processId, // process ID
          findQuery, // find query
          true, // isReplaceAll = true
        );

        // Update the highlight index if there are more highlights
        if (highlightPositions.length > 1) {
          const nextIndex = currentHighlightIndex % highlightPositions.length;
          setCurrentHighlightIndex(type, nextIndex);
          scrollToHighlight(nextIndex);
        }

        // Return success message
        return {
          success: true,
          message: 'Successfully replaced all occurrences',
        };
      } catch (error) {
        displayToastError(`Error during replace operation: ${error}`);
        return {
          success: false,
          message: 'Failed to replace text',
        };
      } finally {
        // Reset the replacing state
        setIsReplacing(false);
      }
    },
    [
      type,
      highlightPositions,
      currentHighlightIndex,
      handleOriginalDataUpdate,
      replaceTranslatedText,
      setIsReplacing,
      setCurrentHighlightIndex,
      scrollToHighlight,
    ],
  );

  // Main function to replace a single match
  const replaceSingleMatch = useCallback(
    async (
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
    ) => {
      setIsReplacing(true);

      try {
        if (type === 'translated') {
          // For translated text, we'll handle just a single replacement
          if (
            currentHighlightIndex === -1 ||
            !highlightPositions[currentHighlightIndex]
          ) {
            return {
              success: false,
              message: 'No active highlight to replace',
            };
          }

          // Get the current view type
          const viewType = getViewType();
          const isCloseCaptionView = viewType === 'closedcaption';
          const isSentenceView = viewType === 'sentence';
          const isChapterView = viewType === 'chapter';

          console.log('Single Replace - Current view:', { viewType });

          // Determine the correct data source based on view type
          let localTranslatedData: (
            | TranscriptData
            | ITranslatedCloseCaption
          )[] = [];
          if (viewType === 'closedcaption' && showTranslatedCloseCaption) {
            localTranslatedData = showTranslatedCloseCaption as (
              | TranscriptData
              | ITranslatedCloseCaption
            )[];
          } else if (viewType === 'sentence') {
            localTranslatedData = [];
          } else if (showTranslatedData) {
            localTranslatedData = showTranslatedData;
          }

          if (!localTranslatedData || !localTranslatedData.length) {
            console.error(
              'No translated data available for single replacement in view:',
              { viewType },
            );
            return {
              success: false,
              message: 'No translated data available for this view',
            };
          }

          // Create a copy of the translated data to modify
          let currentTranslatedData: (
            | TranscriptData
            | ITranslatedCloseCaption
          )[] = [];
          if (viewType === 'closedcaption' && showTranslatedCloseCaption) {
            currentTranslatedData = showTranslatedCloseCaption as (
              | TranscriptData
              | ITranslatedCloseCaption
            )[];
          } else if (viewType === 'sentence') {
            currentTranslatedData = [];
          } else if (showTranslatedData) {
            currentTranslatedData = showTranslatedData;
          }
          let hasReplaced = false;

          // Find the highlight we want to replace
          const highlightToReplace = highlightPositions[currentHighlightIndex];
          const itemIndex =
            highlightToReplace.originalItemIndex !== undefined
              ? highlightToReplace.originalItemIndex
              : highlightToReplace.segmentIndex;

          // Find the item to update
          const itemToUpdate = currentTranslatedData[itemIndex];
          if (itemToUpdate && itemToUpdate.timestamp_text) {
            // Get regex for the search
            const regex = getRegex(findQuery);

            // Build a replacement function that only replaces the first occurrence
            let hasReplacedFirstMatch = false;
            const replacementFunction = (match: string) => {
              if (hasReplacedFirstMatch) {
                return match;
              }
              hasReplacedFirstMatch = true;
              return replaceQuery;
            };

            // Replace just the first occurrence of the matched text
            const originalText = itemToUpdate.timestamp_text;
            itemToUpdate.timestamp_text = itemToUpdate.timestamp_text.replace(
              regex,
              replacementFunction,
            );

            if (originalText !== itemToUpdate.timestamp_text) {
              hasReplaced = true;
              console.log(`Replaced text in item ${itemToUpdate._id}:`, {
                before: originalText,
                after: itemToUpdate.timestamp_text,
                viewType,
              });
            }
          }
          console.log('hasReplaced', hasReplaced);

          if (hasReplaced) {
            // Persist changes to IndexDB based on the current view
            if (processId && translationTargetLanguage) {
              const serviceId = translationService || 'default';
              const langCode = getLanguageCode(translationTargetLanguage);

              await persistVideoTranslationIDB(
                processId,
                `${serviceId}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
                langCode,
                currentTranslatedData,
              );

              // Update all relevant states to keep everything in sync
              // This ensures changes in one view are reflected in others
              if (viewType === 'closedcaption' && showTranslatedCloseCaption) {
                // Update in memory
                setShowTranslatedCloseCaption(currentTranslatedData as any);

                // Persist to IndexedDB
                persistVideoTranslationIDB(
                  processId,
                  `${serviceId}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
                  langCode,
                  currentTranslatedData,
                );

                // Dispatch event to trigger UI updates
                window.dispatchEvent(
                  new CustomEvent('translation-data-updated', {
                    detail: {
                      type: 'closeCaption',
                      timestamp: Date.now(),
                    },
                  }),
                );

                // Tell any components listening that they should reload data on next view
                localStorage.setItem('translation_data_stale', 'true');
              } else if (viewType === 'sentence') {
                console.log(
                  'Need to call showTranslatedSentences with appropriate data format',
                  currentTranslatedData,
                );

                // Try to refresh sentences data
                if (
                  showTranslatedSentences &&
                  typeof showTranslatedSentences === 'function'
                ) {
                  showTranslatedSentences({
                    target_translation_iso_code: langCode,
                    isWordCountMatchPayload: isWordCountMatch,
                    callApi: true,
                  });
                }
              } else if (showTranslatedData) {
                // Update in memory
                setShowTranslatedData(currentTranslatedData as any);

                // Persist to IndexedDB
                persistVideoTranslationIDB(
                  processId,
                  `${serviceId}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
                  langCode,
                  currentTranslatedData,
                );

                // Tell any components listening that they should reload data on next view
                localStorage.setItem('translation_data_stale', 'true');
              }

              toast({
                title: toastLang.success,
                description: `Replaced "${findQuery}" with "${replaceQuery}"`,
              });
            }

            // Reset highlights and re-scan with updated text
            resetHighlight();
            scanTextForHighlights(currentTranslatedData, findQuery);

            // Move to next highlight if there are more
            if (highlightPositions.length > 1) {
              const nextIndex =
                (currentHighlightIndex + 1) % highlightPositions.length;
              setCurrentHighlightIndex(type, nextIndex);
              scrollToHighlight(nextIndex);
            }

            return {
              success: true,
              message: 'Successfully replaced match',
              viewType,
            };
          }

          return {
            success: false,
            message: 'Failed to replace text',
          };
        }

        // Original text replacement logic
        const wordId = highlightPositions[currentHighlightIndex]._id;
        await handleOriginalDataUpdate(
          wordId,
          replaceQuery,
          processId,
          findQuery,
        );

        if (highlightPositions.length > 1) {
          const nextIndex =
            (currentHighlightIndex + 1) % highlightPositions.length;
          setCurrentHighlightIndex(type, nextIndex);
          scrollToHighlight(nextIndex);
        }

        return {
          success: true,
          message: 'Successfully replaced word',
        };
      } catch (error) {
        displayToastError(`Error replacing text: ${error}`);
        return {
          success: false,
          message: 'Failed to replace text',
        };
      } finally {
        setIsReplacing(false);
      }
    },
    [
      currentHighlightIndex,
      highlightPositions,
      type,
      setCurrentHighlightIndex,
      scrollToHighlight,
      handleOriginalDataUpdate,
      showTranslatedData,
      setShowTranslatedData,
      showTranslatedCloseCaption,
      setShowTranslatedCloseCaption,
      translationTargetLanguage,
      translationService,
      isWordCountMatch,
      resetHighlight,
      scanTextForHighlights,
      getRegex,
    ],
  );

  // console.log('storedItems', storedItems);

  // Get all highlight positions from both searches
  const getCombinedHighlights = useCallback(
    (otherHighlightSearch: any) => {
      const thisHighlights = highlightPositions.map((pos) => ({
        type,
        index: pos.globalIndex,
        segment: pos.transcription_segment,
      }));

      const otherHighlights = otherHighlightSearch.highlightPositions.map(
        (pos: any) => ({
          type: type === 'original' ? 'translated' : 'original',
          index: pos.globalIndex,
          segment: pos.transcription_segment,
        }),
      );

      return [...thisHighlights, ...otherHighlights].sort((a, b) => {
        // by segment
        if (a.segment !== b.segment) {
          return a.segment - b.segment;
        }
        // by type
        if (a.type !== b.type) {
          return a.type === 'original' ? -1 : 1;
        }
        return a.index - b.index;
      });
    },
    [highlightPositions, type],
  );

  return {
    scanTextForHighlights,
    scanParagraphsForHighlights,
    renderHighlightedText,
    renderHighlightedTextForParagraphs,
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
    getRegex,
    replaceSingleMatch,
    getCombinedHighlights,
  };
};

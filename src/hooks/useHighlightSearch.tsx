/* eslint-disable no-nested-ternary */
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
import {
  TranscriptData,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import useTranslate from '@/hooks/useTranslate';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
// Define interfaces needed for type safety

// interface TranscriptData {
//   _id?: string;
//   index_item?: number;
//   segments?: any[];
//   timestamp_text?: string;
//   timestamp_start?: string;
//   timestamp_end?: string;
//   words?: TranscribeWord[];
//   [key: string]: any;
// }

// interface ITranslatedCloseCaption {
//   _id?: string;
//   segment_idx: number | null;
//   timestamp_text?: string;
//   timestamp_start?: string;
//   timestamp_end?: string;
//   words?: TranscribeWord[];
//   [key: string]: any;
// }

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
    // findAndReplaceAllTranslated,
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
      // console.log(
      //   `First few items structure for ${type}:`,
      //   items.slice(0, 3).map((item) => ({
      //     index_item: item.index_item,
      //     segment_idx: item.segment_idx,
      //     transcription_segment: item.transcription_segment,
      //     _id: item._id,
      //     has_indexKey: !!item[indexKey],
      //     indexKey_value: item[indexKey],
      //   })),
      // );

      // Find a stable indexing field across all items
      // let mostReliableIndex = indexKey;
      // if (
      //   items.length > 0 &&
      //   items.every((item) => item.index_item !== undefined)
      // ) {
      //   mostReliableIndex = 'index_item';
      //   console.log(`Using index_item as most reliable index for ${type}`);
      // } else if (
      //   items.length > 0 &&
      //   items.every((item) => item._id !== undefined)
      // ) {
      //   mostReliableIndex = '_id';
      //   console.log(`Using _id as most reliable index for ${type}`);
      // }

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

        // console.log(`Found ${matches.length} matches in item:`, {
        //   index: itemIndex,
        //   id: item._id,
        //   indexKey: item[indexKey],
        //   segment_idx: item.segment_idx,
        //   index_item: item.index_item,
        // });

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

      // console.log(`Scanned highlights for ${type}:`, {
      //   query,
      //   positionsCount: positions.length,
      //   // Group positions by segmentIndex to see distribution
      //   bySegmentIndex: positions.reduce(
      //     (acc, pos) => {
      //       acc[pos.segmentIndex] = (acc[pos.segmentIndex] || 0) + 1;
      //       return acc;
      //     },
      //     {} as Record<string | number, number>,
      //   ),
      // });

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
      // console.log(`scanParagraphsForHighlights for ${type}:`, {
      //   dataLength: paragraphsData.length,
      //   query,
      //   sampleData:
      //     paragraphsData.length > 0 ? paragraphsData.slice(0, 2) : 'No data',
      // });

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

        const matches = [...(fullText.matchAll(regex) || [])];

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

  // Scroll to the current highlighted text
  const scrollToHighlight = useCallback(
    (index: number) => {
      if (index < 0 || index >= highlightPositions.length) {
        return;
      }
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
              }
            }, 100);
          }
          return;
        }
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
            return true;
          }
        }

        // If the segmentIndex is undefined, we might need a different strategy
        if (highlight.segmentIndex === undefined) {
          return false;
        }

        // Check all variations of the index for matching
        const match =
          highlight.segmentIndex === currentIndex ||
          highlight.originalItemIndex === currentIndex;

        if (match) {
          return true;
        }

        return false;
      });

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
    if (!language) {
      return '';
    }

    if (typeof language === 'string') {
      return language;
    }

    if (typeof language === 'object') {
      if (language.iso_code) return language.iso_code;
      if (language.code) return language.code;
      if (language.value) return language.value;

      const stringValue = language.toString();
      if (stringValue !== '[object Object]') {
        return stringValue;
      }

      // Last resort: try to extract a possible code property
      const possibleCodeKeys = Object.keys(language).filter(
        (key) =>
          /code|lang|iso/i.test(key) && typeof language[key] === 'string',
      );

      if (possibleCodeKeys.length > 0) {
        return language[possibleCodeKeys[0]];
      }
      return '';
    }

    return '';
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

        // Check if response contains updated words data
        if (responseData.success && responseData.data) {
          const { updated_words: updatedWords } = responseData.data;

          if (Array.isArray(updatedWords) && updatedWords.length > 0) {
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

  // Helper function to replace text in the translated data and persist to IndexDB
  const replaceTranslatedText = useCallback(
    async (
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
    ) => {
      // Get the current view type
      const viewType = getViewType();

      // Determine the correct data source based on view type
      let localTranslatedData: (TranscriptData | ITranslatedCloseCaption)[] =
        [];
      if (viewType === 'sentence') {
        localTranslatedData = [];
      } else if (showTranslatedData) {
        localTranslatedData = showTranslatedData;
      }

      if (!localTranslatedData || !localTranslatedData.length) {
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
        if (viewType === 'sentence') {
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

              if (
                'segments' in item &&
                item.segments &&
                Array.isArray(item.segments)
              ) {
                for (const segment of item.segments) {
                  if (
                    segment.timestamp_text &&
                    regex.test(segment.timestamp_text)
                  ) {
                    segment.timestamp_text = segment.timestamp_text.replace(
                      regex,
                      replaceQuery,
                    );
                    break;
                  }
                }
              }

              // If text actually changed, count it as a replacement
              if (originalText !== item.timestamp_text) {
                replacementCount++;
                hasChanges = true;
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
              if (showTranslatedData) {
                await persistVideoTranslationIDB(
                  processId,
                  serviceWithModel,
                  langCode,
                  currentTranslatedData,
                ).then(() => {
                  setShowTranslatedData(
                    currentTranslatedData.map((item) => ({
                      ...item,
                    })) as TranscriptData[],
                  );

                  toast({
                    title: toastLang.success,
                    description: `Replaced ${replacementCount} occurrences of "${findQuery}" with "${replaceQuery}"`,
                  });

                  resetHighlight();
                  scanTextForHighlights(currentTranslatedData, findQuery);

                  // Update current highlight if there are still highlights
                  if (highlightPositions.length > 0) {
                    const nextIndex = 0;
                    setCurrentHighlightIndex(type, nextIndex);
                    scrollToHighlight(nextIndex);
                  }
                });
              }
            } catch (persistError) {
              toast({
                variant: 'destructive',
                title: toastLang.error,
                description: `Error updating translated text: ${persistError}`,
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

          // Create a copy of the translated data to modify
          let currentTranslatedData: (
            | TranscriptData
            | ITranslatedCloseCaption
          )[] = [];

          if (viewType === 'sentence') {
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

            if (
              'segments' in itemToUpdate &&
              itemToUpdate.segments &&
              Array.isArray(itemToUpdate.segments)
            ) {
              hasReplacedFirstMatch = false;
              for (const segment of itemToUpdate.segments) {
                if (
                  segment.timestamp_text &&
                  regex.test(segment.timestamp_text)
                ) {
                  segment.timestamp_text = segment.timestamp_text.replace(
                    regex,
                    replacementFunction,
                  );
                  break;
                }
              }
            }

            if (originalText !== itemToUpdate.timestamp_text) {
              hasReplaced = true;
            }
          }

          if (hasReplaced) {
            // Persist changes to IndexDB based on the current view
            if (processId && translationTargetLanguage) {
              const serviceId = translationService || 'default';
              const langCode = getLanguageCode(translationTargetLanguage);

              // Update all relevant states to keep everything in sync
              // This ensures changes in one view are reflected in others
              if (viewType === 'sentence') {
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
                // Persist to IndexedDB
                persistVideoTranslationIDB(
                  processId,
                  `${serviceId}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
                  langCode,
                  currentTranslatedData,
                ).then(() => {
                  setShowTranslatedData(
                    currentTranslatedData.map((item) => ({
                      ...item,
                    })) as TranscriptData[],
                  );
                });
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

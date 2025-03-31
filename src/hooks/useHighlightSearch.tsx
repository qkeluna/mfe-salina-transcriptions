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
  HighlightPosition,
  useHighlightSearchStore,
} from '@/zustand/stores/highlightSearchStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useCallback, useState } from 'react';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useLocation } from 'react-router-dom';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useReactVirtualizeHelpers } from './useReactVirtualizeHelpers';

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

  const { pathname } = useLocation();
  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);
  const { setSentencesDetails } = useIdiomsStore(['setSentencesDetails']);

  const { setTranscriptByParagraphs } = transcriptionStore([
    'setTranscriptByParagraphs',
  ]);

  const { setCloseCaptionDetails } = transcribeStore([
    'setCloseCaptionDetails',
  ]);

  const { listRef } = useReactVirtualizedStore(['listRef']);
  const {
    findAndReplaceAllOriginal,
    findAndReplaceSingle,
    findAndReplaceAllTranslated,
  } = syncTranscript();

  const [isReplacing, setIsReplacing] = useState(false);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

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
      // console.log('[Scan] Starting scan with:', {
      //   itemsCount: items.length,
      //   query,
      //   indexKey,
      //   textKey,
      // });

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

      const positions: HighlightPosition[] = [];
      const regex = getRegex(query);
      const textField =
        indexKey === 'sentence_idx' ? 'sentence' : 'timestamp_text';

      items.forEach((item) => {
        if (!item[textField]) return;

        const matches = [...(item[textField].matchAll(regex) || [])];
        // console.log('[Scan] Found matches for item:', {
        //   itemId: item._id,
        //   matchesCount: matches.length,
        //   words: item.words?.length,
        // });

        matches.forEach((match) => {
          if (match.index !== undefined) {
            let currentPosition = 0;
            let matchingWordId = null;

            if (item.words && Array.isArray(item.words)) {
              // console.log(
              //   '[Scan] Searching for matching word at position:',
              //   match.index,
              // );

              for (const word of item.words) {
                const wordLength = word.timestamp_text.length;
                // console.log('[Scan] Checking word:', {
                //   word: word.timestamp_text,
                //   wordId: word._id,
                //   currentPosition,
                //   wordLength,
                //   matchIndex: match.index,
                // });

                if (
                  match.index >= currentPosition &&
                  match.index < currentPosition + wordLength + 1
                ) {
                  matchingWordId = word._id;
                  // console.log('[Scan] Found matching word:', {
                  //   wordId: matchingWordId,
                  //   word: word.timestamp_text,
                  // });
                  break;
                }
                currentPosition += wordLength + 1;
              }
            }

            // console.log(
            //   '[Scan] Adding position with wordId:',
            //   matchingWordId || item._id,
            // );
            positions.push({
              segmentIndex: item[indexKey],
              textPosition: match.index,
              globalIndex: positions.length,
              text: match[0],
              timestamp_start: item.timestamp_start,
              transcription_segment:
                item[indexKey] || item.transcription_segment,
              _id: matchingWordId || item._id,
              ...(item.chapterId !== undefined && {
                chapterId: item.chapterId,
              }),
            });
          }
        });
      });

      // console.log('[Scan] Final positions:', positions);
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

      setSearchQuery(type, query);

      const positions: HighlightPosition[] = [];
      const regex = getRegex(query);

      paragraphsData.forEach((paragraph, index) => {
        if (!paragraph.words || !paragraph.words.length) return;

        const segmentIndex =
          paragraph.segment_idx !== undefined ? paragraph.segment_idx : index;

        const fullText = paragraph.words
          .map((word: TranscribeWord) => word.timestamp_text)
          .join(' ');

        if (!fullText) return;

        const matches = [...(fullText.matchAll(regex) || [])];

        matches.forEach((match) => {
          if (match.index !== undefined) {
            // Find which word contains this match
            let currentPosition = 0;
            let matchingWordId = null;

            // Iterate through words to find which one contains the match
            for (const word of paragraph.words) {
              const wordLength = word.timestamp_text.length;
              if (
                match.index >= currentPosition &&
                match.index < currentPosition + wordLength + 1
              ) {
                matchingWordId = word._id;
                break;
              }
              currentPosition += wordLength + 1; // +1 for the space
            }

            positions.push({
              segmentIndex,
              textPosition: match.index,
              globalIndex: positions.length,
              text: match[0],
              timestamp_start: paragraph.timestamp_start,
              transcription_segment: segmentIndex,
              _id: matchingWordId, // Use the ID of the word where the match was found
              ...(paragraph.chapterId !== undefined && {
                chapterId: paragraph.chapterId,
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
      getRegex,
    ],
  );

  const getTextField = useCallback(() => {
    return textKey === 'sentence' ? 'sentence' : 'timestamp_text';
  }, [textKey]);

  // Scroll to the current highlighted text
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

  // Render the highlighted text from the current index
  const renderHighlightedText = useCallback(
    (text: string, currentIndex: number) => {
      console.log('currentIndex', currentIndex);
      if (
        !searchQuery.trim() ||
        (activeTranscriptType !== 'both' && activeTranscriptType !== type)
      )
        return text;

      const regex = getRegex(searchQuery);

      const currentHighlights = highlightPositions.filter(
        (highlight) => highlight.segmentIndex === currentIndex,
      );

      const parts = text.split(regex);
      let highlightIdx = 0;

      return parts.map((part, idx) => {
        if (regex.test(part)) {
          const highlightInfo = currentHighlights[highlightIdx++];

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

  const renderHighlightedTextForParagraphs = useCallback(
    (paragraphData: any, index: number) => {
      // console.log('index', index);
      if (
        !searchQuery.trim() ||
        (activeTranscriptType !== 'both' && activeTranscriptType !== type)
      )
        return (
          paragraphData.words
            ?.map((word: TranscribeWord) => word.timestamp_text)
            .join(' ') || ''
        );

      const fullText =
        paragraphData.words
          ?.map((word: TranscribeWord) => word.timestamp_text)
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
          console.log(
            // '123Highlight info:',
            // // highlightInfo,
            'currentHighlightIndex:',
            currentHighlightIndex,
          );

          return (
            <span
              key={`highlight-${segmentIndex}-${idx}`}
              className={cn(
                'highlight',
                currentHighlightIndex === highlightInfo?.globalIndex &&
                  'active',
              )}
              data-highlight-index={highlightInfo?.globalIndex}
              data-highlight-type={type}
              data-segment-index={segmentIndex}
            >
              {part}
            </span>
          );
        }
        return part;
      });
    },
    [searchQuery, type, highlightPositions, currentHighlightIndex, getRegex],
  );

  // Helper function to display toast error
  const displayToastError = (description: string) => {
    return toast({
      variant: 'destructive',
      title: toastLang.error,
      description,
    });
  };

  // Helper function to handle original data update
  const handleOriginalDataUpdate = async (
    wordId: string | null,
    replaceQuery: string,
    processId?: string | null,
    findQuery?: string,
    findIds?: string[],
    isReplaceAll: boolean = false,
    numberpagescached?: number,
    updatedItems?: any[],
    setShowTranslatedData?: (data: any[]) => void,
  ) => {
    // if (setTranscriptByParagraphs && updatedItems) {
    //   setTranscriptByParagraphs(updatedItems);
    // }

    // if (setCloseCaptionDetails && updatedItems) {
    //   setCloseCaptionDetails(updatedItems);
    // }

    // if (processId && numberpagescached && updatedItems) {
    //   await persistVideoTranscriptParagraphsIDB(
    //     processId,
    //     null,
    //     numberpagescached,
    //     updatedItems,
    //   );
    // }

    // Now use this route to conditionally persist
    // if (processId && numberpagescached && Array.isArray(updatedItems)) {
    //   try {
    //     if (pathname.includes('transcriptions/transcription')) {
    //       console.log(
    //         '[Persistence] Route matched: makewithai — Saving paragraphs',
    //       );
    //       await persistVideoTranscriptParagraphsIDB(
    //         processId,
    //         null,
    //         numberpagescached,
    //         updatedItems,
    //       );
    //       setTranscriptByParagraphs(updatedItems);
    //     }

    //     if (pathname.includes('/transcriptions/closecaption')) {
    //       console.log(
    //         '[Persistence] Route matched: /transcriptions/closecaption',
    //       );

    //       // Build new closed caption format
    //       const updatedCloseCaption = [...closeCaptionDetails]; // from zustand store

    //       updatedItems.forEach((segment) => {
    //         const segmentIndex = updatedCloseCaption.findIndex(
    //           (item) => item._id === segment.segment_id,
    //         );

    //         if (segmentIndex !== -1) {
    //           updatedCloseCaption[segmentIndex] = {
    //             ...updatedCloseCaption[segmentIndex],
    //             timestamp_text: segment.timestamp_text,
    //             timestamp_start: segment.timestamp_start,
    //             timestamp_end: segment.timestamp_end,
    //             words: segment.words.map((word: any) => ({
    //               ...word,
    //               word: word.word || '',
    //               timestamp_text: word.word,
    //               _id: word.word_id || '',
    //               timestamp_start: word.timestamp_start,
    //               timestamp_end: word.timestamp_end,
    //               speaker: word.speaker,
    //               version: word.version,
    //               confidence: 1,
    //             })),
    //           };
    //         }
    //       });
    //       console.log('11updatedItems', updatedItems);

    //       await persistVideoTranscriptCloseCaptionIDB(
    //         processId || '',
    //         true,
    //         0,
    //         updatedCloseCaption,
    //       );

    //       // Update UI state
    //       setCloseCaptionDetails(updatedCloseCaption);
    //     }
    //   } catch (err) {
    //     displayToastError('Failed to persist transcript/close caption data.');
    //     console.error('[Persistence Error]', err);
    //   }
    // }

    // await persistVideoTranscriptCloseCaptionIDB(
    //   processId,
    //   null,
    //   numberpagescached,
    //   updatedItems,
    // );

    // console.log('[IDB] Persisted video transcript:', {
    //   processId,
    //   numberpagescached,
    //   updatedItems,
    // });

    // Update the React state after persistence - properly access the store
    // if (setCloseCaptionDetails && updatedItems) {
    //   setCloseCaptionDetails(updatedItems);
    // }

    // if (setShowTranslatedData) {
    //   setShowTranslatedData(updatedItems);
    // }

    try {
      if (!isReplaceAll && wordId) {
        // Use findAndReplaceSingle for single word replacement
        await findAndReplaceSingle({
          word_id: wordId,
          replace_with: replaceQuery || '',
        });

        // Trigger a UI update event after API success
        // document.dispatchEvent(new CustomEvent('refetch-paragraphs'));
      } else if (processId) {
        // Use findAndReplaceAllOriginal for multiple replacements
        await findAndReplaceAllOriginal({
          process_id: processId,
          find: findQuery || '',
          replace_with: replaceQuery || '',
        });

        // Trigger a UI update event after API success
        // document.dispatchEvent(new CustomEvent('refetch-paragraphs'));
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
    // segmentsToUpdate: any[],
    // processId: string | null,
    setShowTranslatedData: ((data: any[]) => void) | undefined,
    translationService?: string,
    translationLanguage?: string,
    isWordCountMatch?: boolean,
  ) => {
    if (translationService && translationLanguage && isWordCountMatch) {
      await persistVideoTranslationIDB(
        processId || '',
        `${translationService}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
        translationLanguage,
        updatedItems,
      );
    }

    // if (setShowTranslatedData) {
    //   setShowTranslatedData(updatedItems);
    // }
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

        // console.log(
        //   '[Find & Replace] Calling `findAndReplaceAllTranslated` with:',
        //   payload,
        // );

        await findAndReplaceAllTranslated(payload);

        // console.log(
        //   '[Find & Replace] `findAndReplaceAllTranslated` call success',
        // );

        // const refetchEvent = new CustomEvent('refetch-paragraphs');
        // document.dispatchEvent(refetchEvent);
        // const refetchEventSegments = new CustomEvent('refetch-segments');
        // document.dispatchEvent(refetchEventSegments);
        // const refetchEventSentences = new CustomEvent('refetch-sentences');
        // document.dispatchEvent(refetchEventSentences);
      } catch (error) {
        // console.error(
        //   '[Find & Replace] Error in `findAndReplaceAllTranslated`:',
        //   error,
        // );
        displayToastError(
          `Failed to update translated transcript via API: ${error}`,
        );
      }
    }
  };

  // Helper function to handle replacement results
  const handleReplacementResults = async (
    numberpagescached: number,
    totalReplacements: number,
    updatedItems: any[],
    segmentsToUpdate: any[],
    dataType: 'original' | 'translated',
    processId: string | null,
    modelUsed: string,
    createdBy: string,
    findQuery: string,
    replaceQuery: string,
    targetWord: string,
    findIds: string[],
    wordId: string | null,
    targetLanguage?: string,
    translationService?: string,
    translationLanguage?: string,
    isWordCountMatch?: boolean,
    setShowTranslatedData?: (data: any[]) => void,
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
          setShowTranslatedData,
          translationService,
          translationLanguage,
          isWordCountMatch,
        );
      } else {
        await handleOriginalDataUpdate(
          wordId,
          replaceQuery,
          processId,
          findQuery,
          findIds,
          totalReplacements > 1, // Pass true for replaceAll, false for single replacement
          numberpagescached,
          updatedItems,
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
    // console.log('updatedItems', updatedItems);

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

  // Helper function to process replacements
  const processReplacements = (
    updatedItems: any[],
    affectedSegmentIndices: number[],
    regex: RegExp,
    replaceQuery: string,
  ) => {
    let totalReplacements = 0;
    const textField = getTextField();

    affectedSegmentIndices.forEach((segmentIndex) => {
      const item = updatedItems[segmentIndex];

      if (!item || !item[textField]) return;

      const originalText = item[textField];
      const newText = originalText.replace(regex, replaceQuery);

      if (newText === originalText) return;

      item[textField] = newText;
      totalReplacements += (originalText.match(regex) || []).length;

      if (textField === 'timestamp_text') {
        updateSegmentsWithNewText(item, newText);
      }
    });

    const segmentsToUpdate = extractSegmentsToUpdate(
      updatedItems,
      affectedSegmentIndices,
    );

    return { totalReplacements, segmentsToUpdate };
  };

  const replaceAllMatches = useCallback(
    async (
      items: any[],
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
      numberpagescached: number,
      // setTranscription: ((data: any[]) => void) | undefined,
      // updateTranscript: (data: {
      //   process_id: string;
      //   transcribe_timestamps: any[];
      // }) => Promise<any>,
      dataType: 'original' | 'translated' = 'original',
      isWordCountMatch?: boolean,
      setShowTranslatedData?: (data: any[]) => void,
      translationService?: string,
      translationLanguage?: string,
    ) => {
      if (!findQuery.trim()) {
        return {
          success: false,
          message: 'Invalid query',
        };
      }

      const sourceItems = textKey === 'sentence' ? storedItems : items;

      if (!sourceItems || sourceItems.length === 0) {
        return {
          success: false,
          message: 'Invalid query or no items to search',
        };
      }

      const regex = getRegex(findQuery);
      const updatedItems = JSON.parse(JSON.stringify(sourceItems));
      // console.log('[12 Updated Items]', {
      //   updatedItems,
      //   sourceItems,
      //   textKey,
      //   storedItems,
      // });

      const affectedSegmentIndices = [
        ...new Set(
          highlightPositions.map((position) => position.transcription_segment),
        ),
      ];

      if (affectedSegmentIndices.length === 0) {
        return {
          success: false,
          replacements: 0,
          message: 'No matches found to replace',
        };
      }

      setIsReplacing(true);

      let totalReplacements = 0;

      const textField = getTextField();

      for (const segmentIndex of affectedSegmentIndices) {
        const item = updatedItems[segmentIndex];
        if (!item || !item[textField]) continue;

        // 1. Replace all matches in segment-level text
        const originalText = item[textField];
        const newText = originalText.replace(regex, (match) => {
          totalReplacements++;
          return replaceQuery;
        });
        item[textField] = newText;

        // 2. Update specific matching words
        if (Array.isArray(item.words)) {
          item.words.forEach((word: any) => {
            if (regex.test(word.timestamp_text)) {
              word.timestamp_text = word.timestamp_text.replace(
                regex,
                replaceQuery,
              );

              // 3. Update nested words if present
              if (Array.isArray(word.words)) {
                word.words.forEach((nestedWord: any) => {
                  if (regex.test(nestedWord.timestamp_text)) {
                    nestedWord.timestamp_text =
                      nestedWord.timestamp_text.replace(regex, replaceQuery);
                  }
                });
              }
            }
          });
        }

        if (textField === 'timestamp_text') {
          updateSegmentsWithNewText(item, item[textField]);
        }
      }

      const modelUsed = translationService || '';
      const createdBy = '';
      const targetWord = findQuery;
      const findIds = highlightPositions.map((h) => h._id).filter(Boolean);
      const wordId = findIds[0];
      console.log('[💡 Debug Check]', { dataType, pathname });

      if (dataType === 'original') {
        if (processId && numberpagescached && Array.isArray(updatedItems)) {
          console.log('[💾 Persisting] updatedItems:', updatedItems);
          try {
            if (
              pathname.includes('/transcriptions/transcription') ||
              pathname.includes('/transcriptions/chapter')
            ) {
              console.log(
                '[Persistence] Route matched: /transcriptions/transcription or /transcriptions/chapter — Saving paragraphs',
              );
              await persistVideoTranscriptParagraphsIDB(
                processId,
                null,
                numberpagescached,
                updatedItems,
              );
              console.log('#updatedItems', updatedItems);
              setTranscriptByParagraphs?.(updatedItems);
            }

            if (pathname.includes('/transcriptions/closecaption')) {
              console.log(
                '[Persistence] Route matched: /transcriptions/closecaption — Saving segments',
              );

              const updatedCloseCaption = [...closeCaptionDetails];

              updatedItems.forEach((segment) => {
                const segmentIndex = updatedCloseCaption.findIndex(
                  (item) => item._id === segment.segment_id,
                );
                console.log('[Debug] Segment Lookup', {
                  segmentIndex,
                  updatedItemsLength: updatedItems.length,
                  item: updatedItems[segmentIndex],
                });

                if (segmentIndex !== -1) {
                  updatedCloseCaption[segmentIndex] = {
                    ...updatedCloseCaption[segmentIndex],
                    timestamp_text: segment.timestamp_text,
                    timestamp_start: segment.timestamp_start,
                    timestamp_end: segment.timestamp_end,
                    words: segment.words.map((word: any) => ({
                      ...word,
                      word: word.word || '',
                      timestamp_text: word.word,
                      _id: word.word_id || '',
                      timestamp_start: word.timestamp_start,
                      timestamp_end: word.timestamp_end,
                      speaker: word.speaker,
                      version: word.version,
                      confidence: 1,
                    })),
                  };
                }
              });

              await persistVideoTranscriptCloseCaptionIDB(
                processId || '',
                true,
                0,
                updatedItems,
              );
              setCloseCaptionDetails?.(updatedItems);
              resetReactVirtualized();
            }

            if (pathname.includes('/transcriptions/sentence')) {
              console.log(
                '[Persistence] Route matched: /transcriptions/sentence — Saving sentences',
              );

              await persistVideoTranscriptSentencesIDB(
                processId,
                true,
                numberpagescached,
                updatedItems,
              );
              setSentencesDetails?.(updatedItems);
            }
            // resetReactVirtualized();
            resetHighlight();
          } catch (err) {
            displayToastError(
              'Failed to persist transcript/close caption/sentence data.',
            );
            console.error('[Persistence Error]', err);
          }
        }
      } else if (dataType === 'translated' && setShowTranslatedData) {
        setShowTranslatedData(updatedItems);
      }

      // if (dataType === 'original') {
      //   if (processId && numberpagescached && Array.isArray(updatedItems)) {
      //     try {
      //       if (pathname.includes('transcriptions/transcription')) {
      //         console.log(
      //           '[Persistence] Route matched: /transcriptions/transcription — Saving paragraphs',
      //         );
      //         await persistVideoTranscriptParagraphsIDB(
      //           processId,
      //           null,
      //           numberpagescached,
      //           updatedItems,
      //         );
      //         console.log('#updatedItems', updatedItems);
      //         setTranscriptByParagraphs?.(updatedItems);
      //       }

      //       if (pathname.includes('transcriptions/chapter')) {
      //         console.log(
      //           '[Persistence] Route matched: /transcriptions/chapter — Saving paragraphs',
      //         );
      //         await persistVideoTranscriptParagraphsIDB(
      //           processId,
      //           null,
      //           numberpagescached,
      //           updatedItems,
      //         );
      //         console.log('#99updatedItems', updatedItems);
      //         setTranscriptByParagraphs?.(updatedItems);
      //       }

      //       if (pathname.includes('/transcriptions/closecaption')) {
      //         console.log(
      //           '[Persistence] Route matched: /transcriptions/closecaption — Saving segments',
      //         );

      //         const updatedCloseCaption = [...closeCaptionDetails];

      //         updatedItems.forEach((segment) => {
      //           const segmentIndex = updatedCloseCaption.findIndex(
      //             (item) => item._id === segment.segment_id,
      //           );

      //           if (segmentIndex !== -1) {
      //             updatedCloseCaption[segmentIndex] = {
      //               ...updatedCloseCaption[segmentIndex],
      //               timestamp_text: segment.timestamp_text,
      //               timestamp_start: segment.timestamp_start,
      //               timestamp_end: segment.timestamp_end,
      //               words: segment.words.map((word: any) => ({
      //                 ...word,
      //                 word: word.word || '',
      //                 timestamp_text: word.word,
      //                 _id: word.word_id || '',
      //                 timestamp_start: word.timestamp_start,
      //                 timestamp_end: word.timestamp_end,
      //                 speaker: word.speaker,
      //                 version: word.version,
      //                 confidence: 1,
      //               })),
      //             };
      //           }
      //         });

      //         await persistVideoTranscriptCloseCaptionIDB(
      //           processId || '',
      //           true,
      //           0,
      //           updatedItems,
      //         );
      //         setCloseCaptionDetails?.(updatedItems);
      //       }

      //       if (pathname.includes('/transcriptions/sentence')) {
      //         console.log(
      //           '[Persistence] Route matched: /transcriptions/sentence — Saving sentences',
      //         );

      //         await persistVideoTranscriptSentencesIDB(
      //           processId,
      //           true,
      //           numberpagescached,
      //           updatedItems,
      //         );
      //         setSentencesDetails?.(updatedItems);
      //       }
      //       resetReactVirtualized();
      //       // resetHighlight();
      //     } catch (err) {
      //       displayToastError(
      //         'Failed to persist transcript/close caption/sentence data.',
      //       );
      //       console.error('[Persistence Error]', err);
      //     }
      //   }
      // } else if (dataType === 'translated' && setShowTranslatedData) {
      //   setShowTranslatedData(updatedItems);
      // }

      const segmentsToUpdate = extractSegmentsToUpdate(
        updatedItems,
        affectedSegmentIndices,
      );

      const result = await handleReplacementResults(
        numberpagescached,
        totalReplacements,
        updatedItems,
        segmentsToUpdate,
        dataType,
        processId,
        modelUsed,
        createdBy,
        findQuery,
        replaceQuery,
        targetWord,
        findIds,
        wordId,
        translationLanguage,
        translationService,
        translationLanguage,
        isWordCountMatch,
        setShowTranslatedData,
      );

      setIsReplacing(false);
      return result;
    },
    [
      getRegex,
      highlightPositions,
      getTextField,
      textKey,
      storedItems,
      extractSegmentsToUpdate,
      handleReplacementResults,
      updateSegmentsWithNewText,
      //   setTranscriptByParagraphs,
    ],
  );

  // Main function to replace a single match
  const replaceSingleMatch = useCallback(
    async (
      items: any[],
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
      numberpagescached: number,
      setTranscription: ((data: any[]) => void) | undefined,
      updateTranscript: (data: any) => Promise<any>,
      dataType: 'original' | 'translated' = 'original',
      setShowTranslatedData?: (data: any[]) => void,
      translationService?: string,
      translationLanguage?: string,
      isWordCountMatch?: boolean,
    ) => {
      console.log('[replaceSingleMatch] CALLED!', {
        type,
        currentHighlightIndex,
        highlightPositions,
        textKey,
        pathname,
      });

      const modelUsed = translationService || '';
      const createdBy = ''; // Fill with actual user if needed
      const targetWord = findQuery;
      // console.log('highlightPositions', highlightPositions);
      console.log('Current pathname:', pathname);
      const findId: string[] = highlightPositions
        .map((h) => h._id)
        .filter(Boolean);
      console.log('findId', findId);

      const sourceItems = textKey === 'sentence' ? storedItems : items;

      // Get the current word ID that needs replacement - using the specific ID from the highlight
      const wordId = highlightPositions[currentHighlightIndex]._id;
      // console.log('wordId', wordId);
      if (!wordId) {
        setIsReplacing(false);
        return { success: false, message: 'No word ID found for replacement' };
      }

      if (!sourceItems || sourceItems.length === 0) {
        return { success: false, message: 'No items to process' };
      }

      if (currentHighlightIndex === -1 || highlightPositions.length === 0) {
        return { success: false, message: 'No active highlight' };
      }

      const highlight = highlightPositions[currentHighlightIndex];
      // console.log('[Highlight Info]', { highlight });
      // if (!highlight) {
      //   return { success: false, message: 'Invalid highlight position' };
      // }

      setIsReplacing(true);

      const updatedItems = JSON.parse(JSON.stringify(sourceItems));
      console.log('Renderr ]]Updating items', { updatedItems });
      // const segmentIndex =
      //   highlightPositions[currentHighlightIndex].transcription_segment;

      // let segmentIndex: number = -1;

      // if (textKey === 'sentence') {
      //   // For sentence view, match word._id
      //   segmentIndex = updatedItems.findIndex((item: any) =>
      //     item.words?.some((word: any) => word._id === highlight._id),
      //   );
      // }

      const segmentIndex =
        updatedItems.findIndex((item: any) => item._id === highlight._id) !== -1
          ? updatedItems.findIndex((item: any) => item._id === highlight._id)
          : updatedItems.findIndex((item: any) =>
              item.words?.some((word: any) => word._id === highlight._id),
            );

      const item = updatedItems[segmentIndex];
      console.log('[📌 segmentIndex]', {
        segmentIndex,
        updatedItemsLength: updatedItems.length,
      });
      // console.log('[item check]', {
      //   segmentIndex,
      //   itemExists: !!item,
      //   item,
      //   updatedItemsLength: updatedItems.length,
      // });
      const textField = getTextField();
      // console.log('[🧠 textField]', textField); // e.g. 'timestamp_text' or 'sentence'
      // console.log('[🧠 item check]', item); // full item object
      // console.log('[🧠 item keys]', Object.keys(item)); // shows if field exists

      // console.log('[textField check]', {
      //   textField,
      //   itemExists: !!item,
      //   item,
      //   updatedItemsLength: updatedItems.length,
      // });
      console.log('[🔍 Pre-check item]', {
        item,
        textField,
        itemTextFieldValue: item?.[textField],
      });

      if (!item || !item.words || !Array.isArray(item.words)) {
        setIsReplacing(false);
        return {
          success: false,
          message: 'Invalid item or missing words array',
        };
      }

      // First update the segment-level text as before
      const originalText =
        textField === 'timestamp_text'
          ? item.words?.map((w: any) => w.timestamp_text).join(' ')
          : item[textField];

      console.log('[originalText check]', {
        originalText,
        textField,
        itemExists: !!item,
        item,
        updatedItemsLength: updatedItems.length,
      });

      if (!originalText || typeof originalText !== 'string') {
        console.error('[❌ ERROR] item[textField] is invalid:', {
          value: originalText,
          type: typeof originalText,
          textField,
        });
        setIsReplacing(false);
        return {
          success: false,
          message: `Missing or invalid text field: ${textField}`,
        };
      }

      const beforeText = originalText.substring(
        0,
        highlightPositions[currentHighlightIndex].textPosition,
      );
      console.log('[beforeText check]', {
        beforeText,
        textField,
        itemExists: !!item,
        item,
        updatedItemsLength: updatedItems.length,
      });
      const afterText = originalText.substring(
        highlightPositions[currentHighlightIndex].textPosition +
          highlightPositions[currentHighlightIndex].text.length,
      );
      console.log('[afterText check]', {
        afterText,
        textField,
        itemExists: !!item,
        item,
        updatedItemsLength: updatedItems.length,
      });
      const newText = beforeText + replaceQuery + afterText;
      item[textField] = newText;
      // console.log('[Before Words Check]', {
      //   itemWords: item.words,
      //   isArray: Array.isArray(item.words),
      // });
      item.words.forEach((word: any, i: number) => {
        const idToCompare = word._id || word.word_id || word.id;
        const isMatch = String(idToCompare).trim() === String(wordId).trim();

        // console.log(`[🧪 Compare Word ${i}]`, {
        //   wordId,
        //   currentId: idToCompare,
        //   isMatch,
        // });
      });

      // Now we need to find and update the specific word
      if (item.words && Array.isArray(item.words)) {
        // Find the word with matching ID
        const wordToUpdate = item.words.find(
          (word: any) => word._id === wordId,
        );

        console.log('[🧠 Debug Compare]', {
          wordId,
          allWordIds: item.words.map((w: any) => w._id),
        });

        console.log({ wordToUpdate });
        if (wordToUpdate) {
          // Update this specific word's text
          console.log('Found word to update', wordToUpdate);
          wordToUpdate.timestamp_text = replaceQuery;

          // If this word has nested data, update that too
          if (wordToUpdate.words && Array.isArray(wordToUpdate.words)) {
            wordToUpdate.words.forEach((w: any) => {
              console.log({ w });
              if (w._id === wordId) {
                w.timestamp_text = replaceQuery;
              }
            });
          }
        } else {
          console.log('Could not find word with ID:', wordId);
        }
      }

      // For segment-level updates, still call the existing function
      if (textField === 'timestamp_text') {
        updateSegmentsWithNewText(item, newText);
      }

      if (dataType === 'original') {
        if (processId && numberpagescached && Array.isArray(updatedItems)) {
          try {
            // Transcription / Chapter
            if (
              pathname.includes('/transcriptions/transcription') ||
              pathname.includes('/transcriptions/chapter')
            ) {
              console.log('[✅] Persisting Paragraphs...');
              await persistVideoTranscriptParagraphsIDB(
                processId,
                null,
                numberpagescached,
                updatedItems,
              );
              setTranscriptByParagraphs?.(updatedItems);
            }

            // Close Caption
            if (pathname.includes('/transcriptions/closecaption')) {
              console.log('[✅] Persisting CloseCaptions from updatedItems...');

              const updatedCloseCaption = [...closeCaptionDetails];

              updatedItems.forEach((segment) => {
                const matchedSegmentIndex = updatedCloseCaption.findIndex(
                  (item) => item._id === segment.segment_id,
                );

                console.log('[Debug] Segment Match', {
                  segment_id: segment.segment_id,
                  matchedSegmentIndex,
                  originalItem: updatedCloseCaption[matchedSegmentIndex],
                });

                if (matchedSegmentIndex !== -1) {
                  updatedCloseCaption[matchedSegmentIndex] = {
                    ...updatedCloseCaption[matchedSegmentIndex],
                    timestamp_text: segment.timestamp_text,
                    timestamp_start: segment.timestamp_start,
                    timestamp_end: segment.timestamp_end,
                    words: segment.words.map((word: any) => ({
                      ...word,
                      word: word.word || '',
                      timestamp_text: word.word,
                      _id: word.word_id || '',
                      timestamp_start: word.timestamp_start,
                      timestamp_end: word.timestamp_end,
                      speaker: word.speaker,
                      version: word.version,
                      confidence: 1,
                    })),
                  };
                }
              });

              await persistVideoTranscriptCloseCaptionIDB(
                processId || '',
                true,
                0,
                updatedCloseCaption,
              );
              setCloseCaptionDetails?.(updatedCloseCaption);
            }

            // Sentence
            if (pathname.includes('/transcriptions/sentence')) {
              console.log('[✅] Generating Updated Sentences...');
              const updatedSentences = sentencesDetails.map((original) => {
                const updated = updatedItems.find(
                  (item) => item._id === original._id,
                );
                return updated
                  ? {
                      ...original,
                      sentence: updated.sentence,
                      timestamp_start: updated.timestamp_start,
                      timestamp_end: updated.timestamp_end,
                      words: updated.words,
                    }
                  : original;
              });

              console.log('[✅] Persisting Sentences...');
              await persistVideoTranscriptSentencesIDB(
                processId,
                true,
                numberpagescached,
                updatedSentences,
              );
              setSentencesDetails?.(updatedSentences);
            }

            resetReactVirtualized();
            resetHighlight();
          } catch (err) {
            console.error('[❌ Persistence Error]', err);
            displayToastError(
              'Failed to persist transcript/close caption/sentence data.',
            );
          }
        }
      } else if (dataType === 'translated' && setShowTranslatedData) {
        setShowTranslatedData(updatedItems);
      }

      // console.log({
      //   processId,
      //   numberpagescached,
      //   Array: Array.isArray(updatedItems),
      // });

      // console.log('1Updating items', {
      //   updatedItems,
      // });
      // Update UI immediately for better user experience
      // if (dataType === 'original') {
      //   if (processId && numberpagescached && Array.isArray(updatedItems)) {
      //     try {
      //       if (
      //         pathname.includes('/transcriptions/transcription') ||
      //         pathname.includes('/transcriptions/chapter')
      //       ) {
      //         console.log(
      //           '[Persistence] Route matched: /transcriptions/transcription or /transcriptions/chapter — Saving paragraphs',
      //         );
      //         await persistVideoTranscriptParagraphsIDB(
      //           processId,
      //           null,
      //           numberpagescached,
      //           updatedItems,
      //         );
      //         console.log('#updatedItems', updatedItems);
      //         setTranscriptByParagraphs?.(updatedItems);
      //       }

      //       if (pathname.includes('/transcriptions/closecaption')) {
      //         console.log(
      //           '[Persistence] Route matched: /transcriptions/closecaption — Saving segments',
      //         );

      //         const updatedCloseCaption = [...closeCaptionDetails];

      //         updatedItems.forEach((segment) => {
      //           const segmentIndex = updatedCloseCaption.findIndex(
      //             (item) => item._id === segment.segment_id,
      //           );
      //           console.log('[Debug] Segment Lookup', {
      //             segmentIndex,
      //             updatedItemsLength: updatedItems.length,
      //             item: updatedItems[segmentIndex],
      //           });

      //           if (segmentIndex !== -1) {
      //             updatedCloseCaption[segmentIndex] = {
      //               ...updatedCloseCaption[segmentIndex],
      //               timestamp_text: segment.timestamp_text,
      //               timestamp_start: segment.timestamp_start,
      //               timestamp_end: segment.timestamp_end,
      //               words: segment.words.map((word: any) => ({
      //                 ...word,
      //                 word: word.word || '',
      //                 timestamp_text: word.word,
      //                 _id: word.word_id || '',
      //                 timestamp_start: word.timestamp_start,
      //                 timestamp_end: word.timestamp_end,
      //                 speaker: word.speaker,
      //                 version: word.version,
      //                 confidence: 1,
      //               })),
      //             };
      //           }
      //         });

      //         await persistVideoTranscriptCloseCaptionIDB(
      //           processId || '',
      //           true,
      //           0,
      //           updatedItems,
      //         );
      //         setCloseCaptionDetails?.(updatedItems);
      //       }

      //       if (pathname.includes('/transcriptions/sentence')) {
      //         console.log(
      //           '[Persistence] Route matched: /transcriptions/sentence — Saving sentences',
      //         );

      //         await persistVideoTranscriptSentencesIDB(
      //           processId,
      //           true,
      //           numberpagescached,
      //           updatedItems,
      //         );
      //         setSentencesDetails?.(updatedItems);
      //       }
      //       resetReactVirtualized();
      //       // resetHighlight();
      //     } catch (err) {
      //       displayToastError(
      //         'Failed to persist transcript/close caption/sentence data.',
      //       );
      //       console.error('[Persistence Error]', err);
      //     }
      //   }
      // } else if (dataType === 'translated' && setShowTranslatedData) {
      //   setShowTranslatedData(updatedItems);
      // }

      // if (dataType === 'original') {
      //   if (processId && numberpagescached && Array.isArray(updatedItems)) {
      //     try {
      //       if (pathname.includes('transcriptions/transcription')) {
      //         console.log('[Persistence] Route matched: Transcription');
      //         await persistVideoTranscriptParagraphsIDB(
      //           processId,
      //           null,
      //           numberpagescached,
      //           updatedItems,
      //         );
      //         setTranscriptByParagraphs(updatedItems);
      //         // console.log('45updatedItems', updatedItems);
      //       }

      //       if (pathname.includes('/transcriptions/closecaption')) {
      //         console.log('[Persistence] Route matched: Close Caption');

      //         // Build new closed caption format
      //         const updatedCloseCaption = [...closeCaptionDetails]; // from zustand store

      //         updatedItems.forEach((segment) => {
      //           const segmentIndex = updatedCloseCaption.findIndex(
      //             (item) => item._id === segment.segment_id,
      //           );

      //           if (segmentIndex !== -1) {
      //             updatedCloseCaption[segmentIndex] = {
      //               ...updatedCloseCaption[segmentIndex],
      //               timestamp_text: segment.timestamp_text,
      //               timestamp_start: segment.timestamp_start,
      //               timestamp_end: segment.timestamp_end,
      //               words: segment.words.map((word: any) => ({
      //                 ...word,
      //                 word: word.word || '',
      //                 timestamp_text: word.word,
      //                 _id: word.word_id || '',
      //                 timestamp_start: word.timestamp_start,
      //                 timestamp_end: word.timestamp_end,
      //                 speaker: word.speaker,
      //                 version: word.version,
      //                 confidence: 1,
      //               })),
      //             };
      //           }
      //         });
      //         console.log('11updatedItems', updatedItems);

      //         await persistVideoTranscriptCloseCaptionIDB(
      //           processId || '',
      //           true,
      //           0,
      //           updatedCloseCaption,
      //         );

      //         // // Update UI state
      //         setCloseCaptionDetails(updatedItems);
      //       }
      //     } catch (err) {
      //       displayToastError(
      //         'Failed to persist transcript/close caption data.',
      //       );
      //       console.error('[Persistence Error]', err);
      //     }
      //   }
      // } else if (dataType === 'translated' && setShowTranslatedData) {
      //   setShowTranslatedData(updatedItems);
      // }

      const segmentsToUpdate = extractSegmentsToUpdate(updatedItems, [
        segmentIndex,
      ]);
      // console.log('1[Find & Replace] Triggered replaceSingleMatch', {
      //   findQuery,
      //   replaceQuery,
      //   processId,
      //   currentHighlightIndex,
      // });

      console.log(
        '[🧠 Sentence View - Sample updatedItems[0]]',
        updatedItems[0],
      );

      const result = await handleReplacementResults(
        numberpagescached,
        1,
        updatedItems,
        segmentsToUpdate,
        dataType,
        processId || null,
        modelUsed,
        createdBy,
        findQuery,
        replaceQuery,
        highlight.text,
        findId,
        wordId,
        translationLanguage,
        translationService,
        translationLanguage,
        isWordCountMatch,
        setShowTranslatedData,
      );

      if (highlightPositions.length > 1) {
        const nextIndex = currentHighlightIndex % highlightPositions.length;
        setCurrentHighlightIndex(type, nextIndex);
        scrollToHighlight(nextIndex);
      }

      setIsReplacing(false);
      return result;
    },
    [
      currentHighlightIndex,
      highlightPositions,
      updateSegmentsWithNewText,
      extractSegmentsToUpdate,
      handleReplacementResults,
      type,
      setCurrentHighlightIndex,
      scrollToHighlight,
      getTextField,
      textKey,
      storedItems,
      // setTranscriptByParagraphs,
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
function resetVirtualizedList() {
  throw new Error('Function not implemented.');
}

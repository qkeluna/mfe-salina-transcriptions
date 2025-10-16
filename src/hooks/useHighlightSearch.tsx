/* eslint-disable consistent-return */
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
import {
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranscriptSentencesIDB,
  persistVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import {
  checkWordInTranscript,
  updateWordInTranscript,
} from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn, getTranslationService } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useCallback, useState } from 'react';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';

export const useHighlightSearch = (type: 'original' | 'translated') => {
  const queryClient = useQueryClient();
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
  const {
    sentencesDetails,
    setSentencesDetails,
    translatedSentencesDetails,
    setTranslatedSentencesDetails,
  } = useIdiomsStore([
    'sentencesDetails',
    'setSentencesDetails',
    'translatedSentencesDetails',
    'setTranslatedSentencesDetails',
  ]);

  const { setTranscriptByParagraphs, transcriptByParagraphs } =
    transcriptionStore(['setTranscriptByParagraphs', 'transcriptByParagraphs']);

  const { setCloseCaptionDetails } = transcribeStore([
    'setCloseCaptionDetails',
  ]);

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

  const [searchParams] = useSearchParams();
  const targetTranslationISOCode = searchParams.get('translationLanguage');

  const [isReplacing, setIsReplacing] = useState(false);
  const [hasInitializedHighlight, setHasInitializedHighlight] = useState(false);

  // Helper function to reset the highlight
  const resetHighlight = useCallback(() => {
    setHighlightPositions(type, []);
    setTotalHighlights(type, 0);
    setSearchQuery(type, '');
    setCurrentHighlightIndex(type, -1);
    setHasInitializedHighlight(false);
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

      // Create a mapping between original items and their index for consistent reference
      const itemIndexMapping = new Map();
      items.forEach((item, idx) => {
        const itemId = item._id || item[indexKey] || item.segment_idx || idx;
        itemIndexMapping.set(itemId, idx);
      });

      items.forEach((item, itemIndex) => {
        if (!item[textField]) return;

        const matches = [...(item[textField].matchAll(regex) || [])];

        if (matches.length === 0) return;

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

            if (item.segments && Array.isArray(item.segments)) {
              for (const segment of item.segments) {
                const testSegment = getRegex(query).test(
                  segment.sentence || segment.timestamp_text,
                );

                if (testSegment) {
                  const matchingWord = segment.words.find(
                    (word: TranscribeWord) =>
                      getRegex(query).test(
                        word.timestamp_text || word.word || '',
                      ),
                  );

                  if (matchingWord) {
                    matchingWordId = matchingWord._id;
                    break;
                  }
                }
              }
            }

            let segmentIndex;

            // Try to find a valid segmentIndex in this priority order
            if (item.index_item !== undefined) {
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
              transcription_segment: item._id,
              _id: matchingWordId || item._id,
              ...(item.chapterId !== undefined && {
                chapterId: item.chapterId,
              }),
              originalItemIndex: itemIndex,
              indexItemValue: item.index_item,
              _mapped_index: item._mapped_index,
            });
          }
        });
      });

      setHighlightPositions(type, positions);
      setTotalHighlights(type, positions.length);

      // Automatically set the first highlight as active if highlights exist
      if (positions.length > 0 && !hasInitializedHighlight) {
        setCurrentHighlightIndex(type, 0);
        setHasInitializedHighlight(true);
      } else if (positions.length === 0) {
        setCurrentHighlightIndex(type, -1);
        setHasInitializedHighlight(false);
      }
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
      setCurrentHighlightIndex,
      hasInitializedHighlight,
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

      const positions: any[] = [];
      const regex = getRegex(query);

      paragraphsData.forEach((paragraph, index) => {
        const sentenceText = paragraph.sentence || paragraph.timestamp_text;

        let fullText = '';
        if (paragraph.words && paragraph.words.length) {
          fullText = paragraph.words
            .map((word: TranscribeWord) => word.timestamp_text || word.word)
            .join(' ');
        } else if (sentenceText) {
          fullText = sentenceText;
        }

        if (!fullText) return;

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
              transcription_segment: paragraph._id,
              _id: matchingWordId || paragraph._id,
              ...(paragraph.chapterId !== undefined && {
                chapterId: paragraph.chapterId,
              }),
              originalItemIndex: index,
              indexItemValue: paragraph.index_item,
              _mapped_index: paragraph._mapped_index,
            });
          }
        });
      });

      setHighlightPositions(type, positions);
      setTotalHighlights(type, positions.length);

      // Automatically set the first highlight as active if highlights exist
      if (positions.length > 0 && !hasInitializedHighlight) {
        setCurrentHighlightIndex(type, 0);
        setHasInitializedHighlight(true);
      } else if (positions.length === 0) {
        setCurrentHighlightIndex(type, -1);
        setHasInitializedHighlight(false);
      }
    },
    [
      type,
      setHighlightPositions,
      setTotalHighlights,
      setSearchQuery,
      resetHighlight,
      getRegex,
      setCurrentHighlightIndex,
      hasInitializedHighlight,
    ],
  );

  // Scroll to the current highlighted text
  const scrollToHighlight = useCallback(
    (index: number, forceScroll: boolean = true) => {
      if (!forceScroll) return;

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
              block: 'end',
            });
          }
        }, 100);
        return;
      }

      const rect = highlightElement.getBoundingClientRect();
      const headerHeight = 100;

      if (rect.top < headerHeight || rect.bottom > window.innerHeight) {
        highlightElement.scrollIntoView({
          behavior: 'smooth',
          block: 'end',
        });
      }
    },
    [listRef, highlightPositions, type],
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

      const currentHighlights = highlightPositions.filter((highlight) => {
        if (
          '_mapped_index' in highlight &&
          highlight._mapped_index !== undefined &&
          currentIndex !== undefined
        ) {
          const match = highlight._mapped_index === currentIndex;
          if (match) return true;
        }

        // For translated content, first try to match on sentence_idx if available
        if (
          type === 'translated' &&
          highlight.transcription_segment !== undefined
        ) {
          const match = highlight.transcription_segment === currentIndex;
          if (match) return true;
        }

        if (
          highlight.indexItemValue !== undefined &&
          currentIndex !== undefined
        ) {
          const match = highlight.indexItemValue === currentIndex;
          if (match) return true;
        }

        if (highlight.segmentIndex === undefined) return false;

        const match =
          highlight.segmentIndex === currentIndex ||
          highlight.originalItemIndex === currentIndex;

        if (match) return true;

        return false;
      });

      const parts = text.split(regex);
      let highlightIdx = 0;

      return parts.map((part, idx) => {
        if (regex.test(part)) {
          const highlightInfo = currentHighlights[highlightIdx++];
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

  // Helper function to update local UI for original word update
  const localUIOriginalUpdate = (
    processId: string | null,
    wordId: string,
    replaceQuery: string,
  ) => {
    if (transcriptByParagraphs) {
      const { wordToUpdate, itemToUpdate, wordTimestamp } =
        checkWordInTranscript(transcriptByParagraphs, wordId);

      if (wordToUpdate && wordTimestamp) {
        const transcriptCopy = [...transcriptByParagraphs];
        const updatedData = updateWordInTranscript(
          transcriptCopy,
          itemToUpdate._id,
          wordTimestamp,
          replaceQuery,
        );

        persistVideoTranscriptParagraphsIDB(
          processId || '',
          true,
          0,
          updatedData,
        ).then(() => {
          setTranscriptByParagraphs(updatedData);
        });
      }
    }

    if (closeCaptionDetails) {
      const { wordToUpdate, itemToUpdate, wordTimestamp } =
        checkWordInTranscript(closeCaptionDetails, wordId);

      if (wordToUpdate && wordTimestamp) {
        const closeCaptionCopy = [...closeCaptionDetails];
        const updatedData = updateWordInTranscript(
          closeCaptionCopy,
          itemToUpdate._id,
          wordTimestamp,
          replaceQuery,
        );

        persistVideoTranscriptCloseCaptionIDB(
          processId || '',
          true,
          0,
          updatedData,
        ).then(() => {
          setCloseCaptionDetails(updatedData);
        });
      }
    }

    if (sentencesDetails) {
      const { wordToUpdate, itemToUpdate, wordTimestamp } =
        checkWordInTranscript(sentencesDetails, wordId);

      if (wordToUpdate && wordTimestamp) {
        const sentenceCopy = [...sentencesDetails];
        const updatedData = updateWordInTranscript(
          sentenceCopy,
          itemToUpdate._id,
          wordTimestamp,
          replaceQuery,
        );
        persistVideoTranscriptSentencesIDB(
          processId || '',
          true,
          0,
          updatedData,
        ).then(() => {
          setSentencesDetails(updatedData);
        });
      }
    }
  };

  // Helper function to update local UI for original replace all
  const localUIOriginalReplaceAll = (
    processId: string,
    findQuery: string,
    replaceQuery: string,
  ) => {
    const regex = getRegex(findQuery);

    if (transcriptByParagraphs) {
      const transcriptCopy = [...transcriptByParagraphs];
      let hasChanges = false;

      transcriptCopy.forEach((paragraph) => {
        if (paragraph.words && Array.isArray(paragraph.words)) {
          paragraph.words.forEach((word: TranscribeWord) => {
            if (regex.test(word.timestamp_text || word.word || '')) {
              word.timestamp_text = (
                word.timestamp_text ||
                word.word ||
                ''
              ).replace(regex, replaceQuery);
              word.word = word.timestamp_text;
              hasChanges = true;
            }
          });

          paragraph.timestamp_text = paragraph.words
            .map((word) => word.timestamp_text || '')
            .join(' ');
        }
      });

      if (hasChanges) {
        setTranscriptByParagraphs(transcriptCopy);
        persistVideoTranscriptParagraphsIDB(processId, true, 0, transcriptCopy);
      }
    }

    if (closeCaptionDetails) {
      const closeCaptionCopy = [...closeCaptionDetails];
      let hasChanges = false;

      closeCaptionCopy.forEach((segment) => {
        if (segment.words && Array.isArray(segment.words)) {
          segment.words.forEach((word: TranscribeWord) => {
            if (regex.test(word.timestamp_text || word.word || '')) {
              word.timestamp_text = (
                word.timestamp_text ||
                word.word ||
                ''
              ).replace(regex, replaceQuery);
              word.word = word.timestamp_text;
              hasChanges = true;
            }
          });

          segment.timestamp_text = segment.words
            .map((word) => word.timestamp_text || word.word || '')
            .join(' ');
        }
      });

      if (hasChanges) {
        setCloseCaptionDetails(closeCaptionCopy);
        persistVideoTranscriptCloseCaptionIDB(
          processId,
          true,
          0,
          closeCaptionCopy,
        );
      }
    }

    if (sentencesDetails) {
      const sentencesCopy = [...sentencesDetails];
      let hasChanges = false;

      sentencesCopy.forEach((sentence) => {
        if (sentence.words && Array.isArray(sentence.words)) {
          sentence.words.forEach((word: TranscribeWord) => {
            if (regex.test(word.timestamp_text || word.word || '')) {
              word.timestamp_text = (
                word.timestamp_text ||
                word.word ||
                ''
              ).replace(regex, replaceQuery);
              word.word = word.timestamp_text;
              hasChanges = true;
            }
          });

          sentence.sentence = sentence.words
            .map((word) => word.timestamp_text || word.word || '')
            .join(' ');
        }
      });

      if (hasChanges) {
        setSentencesDetails(sentencesCopy);
        persistVideoTranscriptSentencesIDB(processId, true, 0, sentencesCopy);
      }
    }
  };

  // Helper function to update local UI for original word update
  const localUITranslatedUpdate = (
    processId: string | null,
    wordId: string,
    replaceQuery: string,
  ) => {
    const modelUsed = getTranslationService(isWordCountMatch);

    if (showTranslatedData) {
      const { wordToUpdate, itemToUpdate, wordTimestamp } =
        checkWordInTranscript(showTranslatedData, wordId);

      if (wordToUpdate && wordTimestamp) {
        const transcriptCopy = [...showTranslatedData];
        const updatedData = updateWordInTranscript(
          transcriptCopy,
          itemToUpdate._id,
          wordTimestamp,
          replaceQuery,
        );

        persistVideoTranslationIDB(
          processId || '',
          `${translationService || 'gpt'}-${modelUsed}`,
          targetTranslationISOCode || '',
          updatedData,
          'paragraph',
        ).then(() => {
          setShowTranslatedData(updatedData);
        });
      }
    }

    if (showTranslatedCloseCaption) {
      const { wordToUpdate, itemToUpdate, wordTimestamp } =
        checkWordInTranscript(showTranslatedCloseCaption, wordId);

      if (wordToUpdate && wordTimestamp) {
        const closeCaptionCopy = [...showTranslatedCloseCaption];
        const updatedData = updateWordInTranscript(
          closeCaptionCopy,
          itemToUpdate._id,
          wordTimestamp,
          replaceQuery,
        );

        persistVideoTranslationIDB(
          processId || '',
          `${translationService || 'gpt'}-${modelUsed}`,
          targetTranslationISOCode || '',
          updatedData,
          'close_caption',
        ).then(() => {
          setShowTranslatedCloseCaption(updatedData);
        });
      }
    }

    if (translatedSentencesDetails) {
      const { wordToUpdate, itemToUpdate, wordTimestamp } =
        checkWordInTranscript(translatedSentencesDetails, wordId);

      if (wordToUpdate && wordTimestamp) {
        const sentenceCopy = [...translatedSentencesDetails];
        const updatedData = updateWordInTranscript(
          sentenceCopy,
          itemToUpdate._id,
          wordTimestamp,
          replaceQuery,
        );

        persistVideoTranslationIDB(
          processId || '',
          `${translationService || 'gpt'}-${modelUsed}`,
          targetTranslationISOCode || '',
          updatedData,
          'sentence',
        ).then(() => {
          setTranslatedSentencesDetails(updatedData);
        });
      }
    }
  };

  // Helper function to update local UI for translated replace all
  const localUITranslatedReplaceAll = (
    processId: string,
    findQuery: string,
    replaceQuery: string,
  ) => {
    const modelUsed = getTranslationService(isWordCountMatch);
    const regex = getRegex(findQuery);

    if (showTranslatedData) {
      const transcriptCopy = [...showTranslatedData];
      let hasChanges = false;

      transcriptCopy.forEach((paragraph) => {
        if (paragraph.words && Array.isArray(paragraph.words)) {
          paragraph.words.forEach((word: TranscribeWord) => {
            if (regex.test(word.timestamp_text || word.word || '')) {
              word.timestamp_text = (
                word.timestamp_text ||
                word.word ||
                ''
              ).replace(regex, replaceQuery);
              word.word = word.timestamp_text;
              hasChanges = true;
            }
          });

          paragraph.timestamp_text = paragraph.words
            .map((word) => word.timestamp_text || '')
            .join(' ');
        }
      });

      if (hasChanges) {
        setShowTranslatedData(transcriptCopy);
        persistVideoTranslationIDB(
          processId,
          `${translationService || 'gpt'}-${modelUsed}`,
          targetTranslationISOCode || '',
          transcriptCopy,
          'paragraph',
        );
      }
    }

    if (showTranslatedCloseCaption) {
      const closeCaptionCopy = [...showTranslatedCloseCaption];
      let hasChanges = false;

      closeCaptionCopy.forEach((segment) => {
        if (segment.words && Array.isArray(segment.words)) {
          segment.words.forEach((word: TranscribeWord) => {
            if (regex.test(word.timestamp_text || word.word || '')) {
              word.timestamp_text = (
                word.timestamp_text ||
                word.word ||
                ''
              ).replace(regex, replaceQuery);
              word.word = word.timestamp_text;
              hasChanges = true;
            }
          });

          segment.timestamp_text = segment.words
            .map((word) => word.timestamp_text || '')
            .join(' ');
        }
      });

      if (hasChanges) {
        setShowTranslatedCloseCaption(closeCaptionCopy);
        persistVideoTranslationIDB(
          processId,
          `${translationService || 'gpt'}-${modelUsed}`,
          targetTranslationISOCode || '',
          closeCaptionCopy,
          'close_caption',
        );
      }
    }

    if (translatedSentencesDetails) {
      const sentencesCopy = [...translatedSentencesDetails];
      let hasChanges = false;

      sentencesCopy.forEach((sentence) => {
        if (sentence.words && Array.isArray(sentence.words)) {
          sentence.words.forEach((word: TranscribeWord) => {
            if (regex.test(word.timestamp_text || word.word || '')) {
              word.timestamp_text = (
                word.timestamp_text ||
                word.word ||
                ''
              ).replace(regex, replaceQuery);
              word.word = word.timestamp_text;
              hasChanges = true;
            }
          });

          sentence.sentence = sentence.words
            .map((word) => word.timestamp_text || word.word || '')
            .join(' ');
        }
      });

      if (hasChanges) {
        setTranslatedSentencesDetails(sentencesCopy);
        persistVideoTranslationIDB(
          processId,
          `${translationService || 'gpt'}-${modelUsed}`,
          targetTranslationISOCode || '',
          sentencesCopy,
          'sentence',
        );
      }
    }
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
        localUIOriginalUpdate(processId || '', wordId, replaceQuery);

        findAndReplaceSingle({
          word_id: wordId,
          replace_with: replaceQuery || '',
        });
      } else if (processId && isReplaceAll) {
        localUIOriginalReplaceAll(
          processId,
          findQuery || '',
          replaceQuery || '',
        );

        findAndReplaceAllOriginal({
          process_id: processId,
          find: findQuery || '',
          replace_with: replaceQuery || '',
        });
      }

      queryClient.invalidateQueries({
        queryKey: ['version-history'],
      });

      return {
        success: true,
        message: 'Successfully replaced all occurrences',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to replace text',
      };
    }
  };

  const replaceAllMatches = useCallback(
    async (
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
    ) => {
      setIsReplacing(true);

      try {
        if (type === 'translated') {
          const modelUsed = getTranslationService(isWordCountMatch);

          localUITranslatedReplaceAll(processId || '', findQuery, replaceQuery);

          findAndReplaceAllTranslated({
            process_id: processId!,
            target_translation_iso_code: targetTranslationISOCode!,
            model_used: modelUsed!,
            find: highlightPositions.map((item) => ({
              word_id: item._id,
              word_text: findQuery,
            })),
            replace: replaceQuery,
          });

          queryClient.invalidateQueries({
            queryKey: ['version-history-translated'],
          });
        } else {
          handleOriginalDataUpdate(
            null,
            replaceQuery,
            processId,
            findQuery,
            true,
          );
        }

        if (highlightPositions.length > 1) {
          const nextIndex = currentHighlightIndex % highlightPositions.length;
          setCurrentHighlightIndex(type, nextIndex);
          scrollToHighlight(nextIndex);
        }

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
        setIsReplacing(false);
      }
    },
    [
      type,
      highlightPositions,
      currentHighlightIndex,
      handleOriginalDataUpdate,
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
          if (
            currentHighlightIndex === -1 ||
            !highlightPositions[currentHighlightIndex]
          ) {
            return {
              success: false,
              message: 'No active highlight to replace',
            };
          }

          const selectedWord = highlightPositions[currentHighlightIndex];

          localUITranslatedUpdate(processId, selectedWord._id, replaceQuery);

          findAndReplaceAllTranslated({
            process_id: processId!,
            target_translation_iso_code: targetTranslationISOCode || '',
            model_used: getTranslationService(isWordCountMatch),
            find: [
              {
                word_id: selectedWord._id,
                word_text: findQuery,
              },
            ],
            replace: replaceQuery,
          });

          queryClient.invalidateQueries({
            queryKey: ['version-history-translated'],
          });
        } else {
          const currentPosition = highlightPositions[currentHighlightIndex];
          const wordId = currentPosition._id;

          await handleOriginalDataUpdate(
            wordId,
            replaceQuery,
            processId,
            findQuery,
          );
        }

        const updatedPositions = highlightPositions.filter(
          (_, index) => index !== currentHighlightIndex,
        );

        setHighlightPositions(type, updatedPositions);
        setTotalHighlights(type, updatedPositions.length);

        if (updatedPositions.length > 0) {
          const nextIndex =
            currentHighlightIndex >= updatedPositions.length
              ? 0
              : currentHighlightIndex;
          setCurrentHighlightIndex(type, nextIndex);
          scrollToHighlight(nextIndex);
        } else {
          setCurrentHighlightIndex(type, -1);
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

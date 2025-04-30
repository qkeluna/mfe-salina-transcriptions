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
  persistVideoTranslationIDB,
  persistVideoTranscriptSentencesIDB,
} from '@/lib/helpers/localforagehelper';
import { toastLang } from '@/lib/lang/toastLang';
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn, getTranslationService } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useCallback, useState } from 'react';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import {
  TranslatedData,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import useTranslate from '@/hooks/useTranslate';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { useQueryClient } from 'react-query';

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
  const { sentencesDetails, setSentencesDetails } = useIdiomsStore([
    'sentencesDetails',
    'setSentencesDetails',
  ]);

  const { setTranscriptByParagraphs, transcriptByParagraphs } =
    transcriptionStore(['setTranscriptByParagraphs', 'transcriptByParagraphs']);

  const { setCloseCaptionDetails } = transcribeStore([
    'setCloseCaptionDetails',
  ]);

  const { handleGetTranslationTranscript, showTranslatedSegments } =
    useTranslate();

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
              transcription_segment:
                item[indexKey] || item.transcription_segment || segmentIndex,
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
              transcription_segment: segmentIndex,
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

          const globalHighlightIndex = highlightInfo
            ? highlightPositions.findIndex(
                (h) => h.globalIndex === highlightInfo.globalIndex,
              )
            : -1;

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
        const response = await findAndReplaceAllOriginal({
          process_id: processId,
          find: findQuery || '',
          replace_with: replaceQuery || '',
        });

        const responseData = response.data;

        if (responseData.success && responseData.data) {
          const { updated_words: updatedWords } = responseData.data;

          if (Array.isArray(updatedWords) && updatedWords.length > 0) {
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
            const regex = getRegex(findQuery || '');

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

      queryClient.invalidateQueries({
        queryKey: ['version-history'],
      });

      return {
        success: true,
        message: 'Successfully replaced all occurrences',
      };
    } catch (error) {
      displayToastError(`Failed to update transcript via API: ${error}`);
      return {
        success: false,
        message: 'Failed to replace text',
      };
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
      const serviceId = translationService || 'default';
      const langCode = getLanguageCode(translationTargetLanguage);
      const serviceWithModel = getTranslationService(isWordCountMatch);

      await findAndReplaceAllTranslated({
        process_id: processId!,
        target_translation_iso_code: langCode,
        model_used: serviceWithModel,
        find: highlightPositions.map((item) => ({
          word_id: item._id,
          word_text: findQuery,
        })),
        replace: replaceQuery,
      }).then((response) => {
        const responseData = response.data;
        if (responseData.server_response === 'ok' && responseData.data) {
          const viewType = getViewType();

          // Determine the correct data source based on view type
          let localTranslatedData: (
            | TranslatedData
            | ITranslatedCloseCaption
          )[] = [];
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

            const regex = getRegex(findQuery);

            let currentTranslatedData: (
              | TranslatedData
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
                if (regex.test(item.timestamp_text)) {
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

                  if (originalText !== item.timestamp_text) {
                    replacementCount++;
                    hasChanges = true;
                  }
                }
              }
            });

            if (hasChanges) {
              if (processId && translationTargetLanguage) {
                if (showTranslatedData) {
                  persistVideoTranslationIDB(
                    processId,
                    `${serviceId}-${serviceWithModel}`,
                    langCode,
                    currentTranslatedData,
                  ).then(() => {
                    setShowTranslatedData(
                      currentTranslatedData.map((item) => ({
                        ...item,
                      })) as TranslatedData[],
                    );

                    resetHighlight();
                    scanTextForHighlights(currentTranslatedData, findQuery);

                    if (highlightPositions.length > 0) {
                      const nextIndex = 0;
                      setCurrentHighlightIndex(type, nextIndex);
                      scrollToHighlight(nextIndex);
                    }
                  });
                }
              }
            }

            setIsReplacing(false);
            queryClient.invalidateQueries({
              queryKey: ['version-history-translated'],
            });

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
        }
      });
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
      setIsReplacing(true);

      try {
        if (type === 'translated') {
          return await replaceTranslatedText(
            findQuery,
            replaceQuery,
            processId,
          );
        }

        // Original text replacement
        const result = await handleOriginalDataUpdate(
          null,
          replaceQuery,
          processId,
          findQuery,
          true,
        );

        if (result.success) {
          if (highlightPositions.length > 1) {
            const nextIndex = currentHighlightIndex % highlightPositions.length;
            setCurrentHighlightIndex(type, nextIndex);
            scrollToHighlight(nextIndex);
          }

          return {
            success: true,
            message: 'Successfully replaced all occurrences',
          };
        }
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
          if (
            currentHighlightIndex === -1 ||
            !highlightPositions[currentHighlightIndex]
          ) {
            return {
              success: false,
              message: 'No active highlight to replace',
            };
          }

          // const serviceId = translationService || 'default';
          const langCode = getLanguageCode(translationTargetLanguage);
          const serviceWithModel = getTranslationService(isWordCountMatch);

          const selectedWord = highlightPositions[currentHighlightIndex];

          await findAndReplaceAllTranslated({
            process_id: processId!,
            target_translation_iso_code: langCode,
            model_used: serviceWithModel,
            find: [
              {
                word_id: selectedWord._id,
                word_text: findQuery,
              },
            ],
            replace: replaceQuery,
          }).then(async (response) => {
            const responseData = response.data;
            if (responseData.server_response === 'ok' && responseData.data) {
              await handleGetTranslationTranscript({
                language: translationTargetLanguage,
                isWordCountMatchPayload: isWordCountMatch,
              });

              await showTranslatedSegments({
                process_id: processId!,
                target_translation_iso_code: langCode,
                model_used: serviceWithModel,
                skip: 1,
                fetchApi: true,
                isWordCountMatchPayload: isWordCountMatch,
              });

              queryClient.invalidateQueries({
                queryKey: ['version-history-translated'],
              });

              // commented out for now
              // const viewType = getViewType();

              // let currentTranslatedData: (
              //   | TranscriptData
              //   | ITranslatedCloseCaption
              // )[] = [];

              // if (viewType === 'sentence') {
              //   currentTranslatedData = [];
              // } else if (showTranslatedData) {
              //   currentTranslatedData = showTranslatedData;
              // }
              // let hasReplaced = false;

              // const highlightToReplace =
              //   highlightPositions[currentHighlightIndex];
              // const itemIndex =
              //   highlightToReplace.originalItemIndex !== undefined
              //     ? highlightToReplace.originalItemIndex
              //     : highlightToReplace.segmentIndex;

              // const itemToUpdate = currentTranslatedData[itemIndex];
              // if (itemToUpdate && itemToUpdate.timestamp_text) {
              //   const regex = getRegex(findQuery);

              //   let hasReplacedFirstMatch = false;
              //   const replacementFunction = (match: string) => {
              //     if (hasReplacedFirstMatch) {
              //       return match;
              //     }
              //     hasReplacedFirstMatch = true;
              //     return replaceQuery;
              //   };

              //   const originalText = itemToUpdate.timestamp_text;
              //   itemToUpdate.timestamp_text =
              //     itemToUpdate.timestamp_text.replace(
              //       regex,
              //       replacementFunction,
              //     );

              //   if (
              //     'segments' in itemToUpdate &&
              //     itemToUpdate.segments &&
              //     Array.isArray(itemToUpdate.segments)
              //   ) {
              //     hasReplacedFirstMatch = false;
              //     for (const segment of itemToUpdate.segments) {
              //       if (
              //         segment.timestamp_text &&
              //         regex.test(segment.timestamp_text)
              //       ) {
              //         segment.timestamp_text = segment.timestamp_text.replace(
              //           regex,
              //           replacementFunction,
              //         );
              //         break;
              //       }
              //     }
              //   }

              //   if (originalText !== itemToUpdate.timestamp_text) {
              //     hasReplaced = true;
              //   }
              // }

              // if (hasReplaced) {
              //   if (processId && translationTargetLanguage) {
              //     if (viewType === 'sentence') {
              //       if (
              //         showTranslatedSentences &&
              //         typeof showTranslatedSentences === 'function'
              //       ) {
              //         showTranslatedSentences({
              //           target_translation_iso_code: langCode,
              //           isWordCountMatchPayload: isWordCountMatch,
              //           callApi: true,
              //         });
              //       }
              //     } else if (showTranslatedData) {
              //       persistVideoTranslationIDB(
              //         processId,
              //         `${serviceId}-${serviceWithModel}`,
              //         langCode,
              //         currentTranslatedData,
              //       ).then(() => {
              //         setShowTranslatedData(
              //           currentTranslatedData.map((item) => ({
              //             ...item,
              //           })) as TranscriptData[],
              //         );
              //       });
              //     }
              //   }

              //   resetHighlight();
              //   scanTextForHighlights(currentTranslatedData, findQuery);

              //   if (highlightPositions.length > 1) {
              //     const nextIndex =
              //       (currentHighlightIndex + 1) % highlightPositions.length;
              //     setCurrentHighlightIndex(type, nextIndex);
              //     scrollToHighlight(nextIndex);
              //   }

              //   return {
              //     success: true,
              //     message: 'Successfully replaced match',
              //     viewType,
              //   };
              // }
            }
          });
        } else {
          const currentPosition = highlightPositions[currentHighlightIndex];
          const wordId = currentPosition._id;

          const result = await handleOriginalDataUpdate(
            wordId,
            replaceQuery,
            processId,
            findQuery,
          );

          if (result.success) {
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
          }
        }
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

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
  HighlightPosition,
  useHighlightSearchStore,
} from '@/zustand/stores/highlightSearchStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useCallback, useState } from 'react';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';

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

      const positions: HighlightPosition[] = [];
      const regex = getRegex(query);
      const textField =
        indexKey === 'sentence_idx' ? 'sentence' : 'timestamp_text';

      items.forEach((item) => {
        if (!item[textField]) return;

        const matches = [...(item[textField].matchAll(regex) || [])];
        matches.forEach((match) => {
          if (match.index !== undefined) {
            let currentPosition = 0;
            let matchingWordId = null;

            if (item.words && Array.isArray(item.words)) {
              for (const word of item.words) {
                const wordLength = word.timestamp_text.length;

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
    // segmentsToUpdate: any[],
    // processId: string | null,
    // setShowTranslatedData: ((data: any[]) => void) | undefined,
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
    translationService?: string,
    translationLanguage?: string,
    isWordCountMatch?: boolean,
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
          // setShowTranslatedData,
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

  const replaceAllMatches = useCallback(
    async (
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
    ) => {
      // Step 1: Get all the word IDs from the highlight positions
      // const findIds = highlightPositions.map((h) => h._id).filter(Boolean);

      // Step 2: Set the replacing state to true
      setIsReplacing(true);

      // Step 3: Call handleOriginalDataUpdate with the correct parameters
      // Note: We're passing NULL as the wordId and TRUE for isReplaceAll
      await handleOriginalDataUpdate(
        null, // wordId is null for replace all
        replaceQuery, // replace with this text
        processId, // process ID
        findQuery, // find query
        true, // isReplaceAll = true
      );

      // Step 4: Update the highlight index if there are more highlights
      if (highlightPositions.length > 1) {
        const nextIndex = currentHighlightIndex % highlightPositions.length;
        setCurrentHighlightIndex(type, nextIndex);
        scrollToHighlight(nextIndex);
      }

      // Step 5: Reset the replacing state
      setIsReplacing(false);

      // Step 6: Return success message
      return {
        success: true,
        message: 'Successfully replaced all occurrences',
      };
    },
    [
      highlightPositions,
      currentHighlightIndex,
      handleOriginalDataUpdate,
      setIsReplacing,
      setCurrentHighlightIndex,
      type,
      scrollToHighlight,
    ],
  );

  // Main function to replace a single match
  const replaceSingleMatch = useCallback(
    async (
      // items: any[],
      findQuery: string,
      replaceQuery: string,
      processId: string | null,
    ) => {
      const wordId = highlightPositions[currentHighlightIndex]._id;

      await handleOriginalDataUpdate(
        wordId,
        replaceQuery,
        processId,
        findQuery,
      );

      if (highlightPositions.length > 1) {
        const nextIndex = currentHighlightIndex % highlightPositions.length;
        setCurrentHighlightIndex(type, nextIndex);
        scrollToHighlight(nextIndex);
      }

      setIsReplacing(false);
      return { success: true, message: 'Successfully replaced word' };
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

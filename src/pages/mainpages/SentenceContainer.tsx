/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Sentences from '@/components/customs/idiom/Sentences';
import { useEditingContext } from '@/components/customs/Wrappers/EditingContext';
import SentenceProvider from '@/components/customs/Wrappers/SentenceProvider';
import batchUpdate from '@/dataServices/salina/new-workflow/batchUpdate';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useRefetchTranscriptById } from '@/hooks/useRefetchTranscriptById';
import useResetEdits from '@/hooks/useResetEdits';
import {
  persistVideoTranscriptSentencesIDB,
  persistVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import { getLanguageISOCode, populateWords } from '@/lib/helpers/stringHelpers';
import { SyncingStatus } from '@/lib/typings/ICommon';
import { PendingSentenceEdits } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn, getTranslationService } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { memo, useEffect } from 'react';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';

/**
 * This component serves as a container for displaying sentences related to idioms.
 * It provides the necessary context and manages the active sentence state.
 */
const SentenceContainer = () => {
  const queryClient = useQueryClient();
  const { batchUpdateSentence, batchUpdateTranslatedSentence } = batchUpdate();
  const { editMissingTranscriptMutation } = syncTranscript();
  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { mutate: editMissingSentenceMute } = editMissingTranscriptMutation();

  const {
    sentenceActiveKey,
    sentencesDetails,
    setSentencesDetails,
    translatedSentencesDetails,
    setTranslatedSentencesDetails,
    isTyping,
  } = useIdiomsStore([
    'sentenceActiveKey',
    'sentencesDetails',
    'setSentencesDetails',
    'translatedSentencesDetails',
    'setTranslatedSentencesDetails',
    'isTyping',
  ]);
  const {
    isTranscriptEditing,
    isSavingEdits,
    setIsSavingEdits,
    pendingEdits,
    videoDetails,
    reprocessLanguage,
  } = transcribeStore([
    'isTranscriptEditing',
    'isSavingEdits',
    'setIsSavingEdits',
    'pendingEdits',
    'videoDetails',
    'reprocessLanguage',
  ]);
  const { hideTranslatedData, isWordCountMatch, translationTargetLanguage } =
    useTranslatedStore([
      'hideTranslatedData',
      'isWordCountMatch',
      'translationTargetLanguage',
    ]);
  const {
    refetchAllTranslatedTranscripts,
    getOverlappingTranscripts,
    refetchAllOriginalTranscripts,
    refetchAllDataTypes,
    clearSyncingStatus,
  } = useRefetchTranscriptById();

  const { resetEdits } = useResetEdits();
  const { setEditingHandlers } = useEditingContext();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationService = searchParams.get('translationService');
  const targetTranslationISOCode = searchParams.get('translationLanguage');

  // Handle update for missing sentence
  const handleMissingSentenceEdits = async (missingSentenceEdits: any[]) => {
    if (missingSentenceEdits.length > 0) {
      let completedCount = 0;

      await new Promise<void>((resolve, reject) => {
        missingSentenceEdits.forEach((edit) => {
          editMissingSentenceMute(
            {
              process_id: processId || '',
              language_code_iso:
                reprocessLanguage.value ||
                getLanguageISOCode(videoDetails?.transcribe_language),
              timestamp_text: edit.timestamp_text,
              timestamp_start: edit.timestamp_start,
              timestamp_end: edit.timestamp_end,
            },
            {
              onSuccess: () => {
                // update syncing status from 'edited' to 'synced' for this specific edit
                const updatedSentences = sentencesDetails.map((sentence) => {
                  if (sentence._id === edit.sentence_id) {
                    return {
                      ...sentence,
                      syncing_status: 'synced' as const,
                    };
                  }
                  return sentence;
                });

                setSentencesDetails(updatedSentences);

                persistVideoTranscriptSentencesIDB(
                  processId || '',
                  true,
                  0,
                  updatedSentences,
                );

                completedCount += 1;
                if (completedCount === missingSentenceEdits.length) {
                  resolve();
                }
              },
              onError: (error) => {
                reject(error);
              },
            },
          );
        });
      });
    }
  };

  const handleUpdateSentence = async () => {
    setIsSavingEdits(true);

    const latestEdits = Object.entries(pendingEdits).map(([, edits]) => {
      const latestEdit = edits[edits.length - 1];
      return {
        sentence_id: latestEdit.sentence_id,
        process_id: processId || '',
        timestamp_text: latestEdit.timestamp_text,
        ...(latestEdit.timestamp_start && {
          timestamp_start: latestEdit.timestamp_start,
        }),
        ...(latestEdit.timestamp_end && {
          timestamp_end: latestEdit.timestamp_end,
        }),
      };
    });

    // separate missing sentence edits from regular edits
    const missingSentenceEdits: typeof latestEdits = [];
    const regularEdits: typeof latestEdits = [];

    latestEdits.forEach((edit) => {
      const sentence = sentencesDetails.find((s) => s._id === edit.sentence_id);

      if (sentence?.is_missing_transcript) {
        missingSentenceEdits.push(edit);
      } else {
        regularEdits.push(edit);
      }
    });

    try {
      const updatedSentences = [...sentencesDetails];

      let updatedParagraphIds: string[] = [];
      let updatedCaptionIds: string[] = [];

      // handle all edits (both missing and regular) for local state updates
      latestEdits.forEach((edit) => {
        const index = updatedSentences.findIndex(
          (item) => item._id === edit.sentence_id,
        );

        if (index !== -1) {
          const sentence = updatedSentences[index];

          updatedSentences[index] = {
            ...updatedSentences[index],
            sentence: edit.timestamp_text,
            timestamp_start: edit.timestamp_start,
            timestamp_end: edit.timestamp_end,
            words: populateWords(edit.timestamp_text),
            // for missing sentences, mark as edited
            // for regular sentences, mark as pending until API call completes
            syncing_status: sentence.is_missing_transcript
              ? 'edited'
              : 'pending',
          };
        }

        if (
          !missingSentenceEdits.some(
            (missing) => missing.sentence_id === edit.sentence_id,
          )
        ) {
          // Check for any overlap between the time ranges of the captions and paragraph
          updatedParagraphIds = getOverlappingTranscripts({
            edit,
            type: 'paragraph',
          });

          // Check for any overlap between the time ranges of the sentences and captions
          updatedCaptionIds = getOverlappingTranscripts({
            edit,
            type: 'close_caption',
          });
        }
      });

      setSentencesDetails(updatedSentences);
      persistVideoTranscriptSentencesIDB(
        processId || '',
        true,
        0,
        updatedSentences,
      ).then(() => {
        resetEdits();
        resetReactVirtualized();
      });

      await handleMissingSentenceEdits(missingSentenceEdits);

      if (regularEdits.length > 0) {
        await batchUpdateSentence({
          process_id: processId || '',
          sentences: regularEdits as PendingSentenceEdits[],
        }).then(async (response) => {
          const responseData = response.data;

          if (responseData) {
            // Update syncing status to 'synced' for regular edits
            const syncedSentences = updatedSentences.map((sentence) => {
              const isRegularEdit = regularEdits.some(
                (edit) => edit.sentence_id === sentence._id,
              );
              if (isRegularEdit && sentence.syncing_status === 'pending') {
                return {
                  ...sentence,
                  syncing_status: 'synced' as const,
                };
              }
              return sentence;
            });

            setSentencesDetails(syncedSentences);

            setTimeout(() => {
              const sentenceStatus = syncedSentences.map((item) => ({
                ...item,
                syncing_status:
                  item.syncing_status === 'synced' ? '' : item.syncing_status,
              }));

              setSentencesDetails(sentenceStatus);
              persistVideoTranscriptSentencesIDB(
                processId || '',
                true,
                0,
                sentenceStatus,
              );
            }, 3000);

            await refetchAllOriginalTranscripts({
              processId: processId || '',
              paragraph_ids: updatedParagraphIds,
              segment_ids: updatedCaptionIds,
              sentence_ids: regularEdits.map((item) => item.sentence_id),
            });

            queryClient.invalidateQueries({
              queryKey: ['version-history'],
            });
          }
        });
      }

      if (missingSentenceEdits.length > 0) {
        await refetchAllDataTypes({ dataType: 'all' });
        await clearSyncingStatus();
        resetReactVirtualized();
      }

      setIsSavingEdits(false);
    } catch (error) {
      console.error('Failed to update sentence:', error);

      const failedTranscript = sentencesDetails.map((item) => ({
        ...item,
        syncing_status:
          item.syncing_status === 'pending' && !item.is_missing_transcript
            ? ('failed' as SyncingStatus)
            : item.syncing_status,
      }));

      setSentencesDetails(failedTranscript);

      persistVideoTranscriptSentencesIDB(
        processId || '',
        true,
        0,
        failedTranscript,
      );

      setIsSavingEdits(false);
    }
  };

  const handleUpdateTranslatedSentence = async () => {
    setIsSavingEdits(true);
    const modelUsed = getTranslationService(isWordCountMatch);

    const latestEdits = Object.entries(pendingEdits).map(([, edits]) => {
      const latestEdit = edits[edits.length - 1];
      return {
        sentence_id: latestEdit.sentence_id,
        timestamp_text: latestEdit.timestamp_text,
        ...(latestEdit.timestamp_start && {
          timestamp_start: latestEdit.timestamp_start,
        }),
        ...(latestEdit.timestamp_end && {
          timestamp_end: latestEdit.timestamp_end,
        }),
      };
    });

    try {
      const updatedTranslatedSentences = [...translatedSentencesDetails];

      let updatedCaptionIds: string[] = [];
      let updatedParagraphIds: string[] = [];

      latestEdits.forEach((edit) => {
        const index = updatedTranslatedSentences.findIndex(
          (item) => item._id === edit.sentence_id,
        );

        if (index !== -1) {
          updatedTranslatedSentences[index] = {
            ...updatedTranslatedSentences[index],
            sentence: edit.timestamp_text,
            timestamp_start: edit.timestamp_start,
            timestamp_end: edit.timestamp_end,
            words: populateWords(edit.timestamp_text),
            syncing_status: 'pending',
          };
        }

        // Check for any overlap between the time ranges of the captions and paragraph
        updatedCaptionIds = getOverlappingTranscripts({
          edit,
          type: 'close_caption',
          isTranslated: true,
        });

        // Check for any overlap between the time ranges of the sentences and paragraph
        updatedParagraphIds = getOverlappingTranscripts({
          edit,
          type: 'paragraph',
          isTranslated: true,
        });
      });

      setTranslatedSentencesDetails(updatedTranslatedSentences);

      persistVideoTranslationIDB(
        processId || '',
        `${translationService}-${modelUsed}`,
        targetTranslationISOCode || '',
        updatedTranslatedSentences,
        'sentence',
      ).then(() => {
        resetEdits();
      });

      await batchUpdateTranslatedSentence({
        process_id: processId || '',
        sentences: latestEdits as PendingSentenceEdits[],
        model_used: getTranslationService(isWordCountMatch),
        target_translation_iso_code: targetTranslationISOCode || '',
      }).then(async (response) => {
        if (response.data && Array.isArray(response.data)) {
          setTimeout(async () => {
            await refetchAllTranslatedTranscripts({
              processId: processId || '',
              paragraph_ids: updatedParagraphIds,
              segment_ids: updatedCaptionIds,
              sentence_ids: latestEdits.map((item) => item.sentence_id),
              translationTargetLanguage,
            });
          }, 2000);
        }
      });
    } catch (error) {
      console.error('Error updating translated sentences:', error);

      const updatedTranslatedData = translatedSentencesDetails.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
        };
      });

      setTranslatedSentencesDetails(updatedTranslatedData);
      persistVideoTranslationIDB(
        processId || '',
        `${translationService || 'gpt'}-${modelUsed}`,
        targetTranslationISOCode || '',
        updatedTranslatedData,
        'sentence',
      );

      resetEdits();
    }
  };

  useEffect(() => {
    setEditingHandlers({
      onTranscriptEditingClose: async () => {
        await handleUpdateSentence();
      },
      onTranslationsEditingClose: async () => {
        await handleUpdateTranslatedSentence();
      },
      isSavingEdit: isSavingEdits,
      location: 'sentence',
    });
  }, [setEditingHandlers, isSavingEdits, pendingEdits]);

  return (
    <div
      className={cn(
        'transcript-content h-[100%] bg-red-500/0',
        isTranscriptEditing &&
          hideTranslatedData &&
          'duration-250 pt-2 transition-all ease-in-out',
      )}
    >
      <div
        className={cn(
          '',
          isTranscriptEditing &&
            hideTranslatedData &&
            `border ${isTyping ? 'border-accent-main' : 'border-icon-main'} transcript-container-editable rounded-md`,
        )}
      >
        <SentenceProvider>
          <Sentences active={sentenceActiveKey} />
        </SentenceProvider>
      </div>
    </div>
  );
};

export default memo(SentenceContainer);

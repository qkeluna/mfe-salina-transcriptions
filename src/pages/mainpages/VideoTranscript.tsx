/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable consistent-return */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/no-unknown-property */
/* eslint-disable react/jsx-no-constructed-context-values */
/* eslint-disable react/no-string-refs */
/* eslint-disable no-lonely-if */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-underscore-dangle */
import LearnComponentSkeleton from '@/components/customs/Skeletons/LearnComponentSkeleton';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { cn, getTranslationService } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';

import EditingToolbar from '@/components/customs/Transcription/NewWorkflow/EditingToolbar';
import TranscriptList from '@/components/customs/Transcription/NewWorkflow/TranscriptList';
import { toast } from '@/components/ui/use-toast';
import batchUpdate from '@/dataServices/salina/new-workflow/batchUpdate';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useRefetchTranscriptById } from '@/hooks/useRefetchTranscriptById';
import useResetEdits from '@/hooks/useResetEdits';
import useTranslate from '@/hooks/useTranslate';
import {
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import {
  getLanguageISOCode,
  populateWords,
  sortByTimestampStart,
} from '@/lib/helpers/stringHelpers';
import { SyncingStatus } from '@/lib/typings/ICommon';
import { PendingParagraphEdits } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import {
  transcriptionStore,
  useTranscriptionStore,
} from '@/zustand/stores/transcriptionStore';
import { AnimatePresence } from 'framer-motion';
import { useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import 'react-virtualized/styles.css';

interface Props {
  className?: string;
}

/**
 * Manages and displays the video transcript, including handling translations,
 * pagination, and synchronization with video playback. It fetches transcript data,
 * manages caching, and renders the transcript using virtualization for performance.
 */
const VideoTranscript = ({ className = '' }: Props) => {
  const queryClient = useQueryClient();
  const transcriptRef = useRef<HTMLDivElement>(null);
  const {
    isTranscriptEditing,
    isTranslationsEditing,
    pendingEdits,
    processStatus,
    isSavingEdits,
    setIsSavingEdits,
    videoDetails,
    reprocessLanguage,
  } = transcribeStore([
    'isTranscriptEditing',
    'isTranslationsEditing',
    'pendingEdits',
    'processStatus',
    'setIsSavingEdits',
    'isSavingEdits',
    'videoDetails',
    'reprocessLanguage',
  ]);
  const { batchUpdateParagraphMutation, batchUpdateTranslatedParagraph } =
    batchUpdate();
  const { editMissingTranscriptMutation } = syncTranscript();

  const { resetEdits } = useResetEdits();

  const { mutate: batchUpdateParagraphMute } = batchUpdateParagraphMutation();
  const { mutate: editMissingTranscriptMute } = editMissingTranscriptMutation();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { handleGetTranslationTranscript, handleGetMergeTranslatedId } =
    useTranslate();

  const {
    refetchAllTranslatedTranscripts,
    getOverlappingTranscripts,
    refetchAllOriginalTranscripts,
    refetchAllDataTypes,
    clearSyncingStatus,
  } = useRefetchTranscriptById();

  const {
    translationTargetLanguage,
    hideTranslatedData,
    isWordCountMatch,
    showTranslatedData,
    setShowTranslatedData,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'isWordCountMatch',
    'setShowTranslatedData',
    'showTranslatedData',
  ]);

  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInChapter = pathname.includes('chapter');

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationService = searchParams.get('translationService');
  const targetTranslationISOCode = searchParams.get('translationLanguage');

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const { transcriptByParagraphs, setTranscriptByParagraphs } =
    transcriptionStore(['transcriptByParagraphs', 'setTranscriptByParagraphs']);

  const transcriptDetailsMemo = useMemo(() => {
    return transcriptByParagraphs || [];
  }, [transcriptByParagraphs]);

  const active: any = useMemo(() => {
    const item: any = transcriptDetailsMemo?.find(
      ({ timestamp_end, timestamp_start }) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item?.timestamp_start;
  }, [videoCurrentTime]);

  const mergeCorrespondingTranslations = async () => {
    if (!targetTranslationISOCode) {
      resetEdits();
      resetReactVirtualized();
      return;
    }

    const mergeParagraphIds = Object.entries(pendingEdits)
      .filter(([_, edits]) => edits.some((edit) => edit.type === 'merge'))
      .map((item) => item[1])
      .flat(1);

    if (!mergeParagraphIds || mergeParagraphIds.length === 0) {
      resetEdits();
      resetReactVirtualized();
      return;
    }

    const filteredMergeParagraphId = Object.entries(pendingEdits)
      .filter(([_, edits]) =>
        edits.some(
          (edit) => edit.type === 'merge' && edit.paragraph_text !== '',
        ),
      )
      .map((item) => item[0])
      .flat(1);

    const paragraphIds = new Set(
      mergeParagraphIds.map((obj) => obj.paragraph_id),
    );

    const filteredShowTranslatedData = showTranslatedData.filter((item) =>
      paragraphIds.has(item.paragraph_id),
    );

    const highestVersion = Math.max(
      ...filteredShowTranslatedData.map((item) => item.version || 0),
    );

    const sortedFilteredShowTranslatedData = sortByTimestampStart(
      filteredShowTranslatedData,
    );

    const filteredTranslatedDataToUpdate = filteredShowTranslatedData.filter(
      (item) => item.paragraph_id === filteredMergeParagraphId[0],
    );

    const mergeData = {
      type: 'merge',
      paragraph_id: filteredTranslatedDataToUpdate[0]._id,
      words: sortedFilteredShowTranslatedData.flatMap((item) => item.words),
      paragraph_start: sortedFilteredShowTranslatedData[0].timestamp_start,
      paragraph_end:
        sortedFilteredShowTranslatedData.at(-1)?.timestamp_end || '',
    };

    const mergeTranslatedParagraphPayload = {
      process_id: processId || '',
      target_translation_iso_code: targetTranslationISOCode || '',
      model_used: getTranslationService(isWordCountMatch),
      paragraph_updates: [
        {
          type: mergeData.type,
          paragraph_id: mergeData.paragraph_id,
          paragraph_text: mergeData.words
            .map((word) => word?.timestamp_text)
            .join(' '),
          paragraph_start: mergeData.paragraph_start,
          paragraph_end: mergeData.paragraph_end,
        },
      ],
    };

    const newParagraphStart =
      sortedFilteredShowTranslatedData[0].timestamp_start;
    const newParagraphEnd =
      sortedFilteredShowTranslatedData.at(-1)?.timestamp_end || '';

    const getMergeTranslatedIdPayload = {
      process_id: processId || '',
      language: targetTranslationISOCode || '',
      model_used: getTranslationService(isWordCountMatch),
      timestamp_start: newParagraphStart,
      timestamp_end: newParagraphEnd,
      version: highestVersion + 1,
    };

    try {
      await batchUpdateTranslatedParagraph(mergeTranslatedParagraphPayload);

      await handleGetTranslationTranscript({
        language: translationTargetLanguage,
        isWordCountMatchPayload: isWordCountMatch,
        fetchApi: true,
      });

      await handleGetMergeTranslatedId(getMergeTranslatedIdPayload);
    } catch (error) {
      console.error('Failed to merge translated paragraphs:', error);
    } finally {
      resetEdits();
      resetReactVirtualized();
    }
  };

  // Handle update for missing transcript
  const handleMissingTranscriptEdits = async (
    missingTranscriptEdits: any[],
  ) => {
    if (missingTranscriptEdits.length > 0) {
      let completedCount = 0;

      await new Promise<void>((resolve, reject) => {
        missingTranscriptEdits.forEach((edit) => {
          editMissingTranscriptMute(
            {
              process_id: processId || '',
              language_code_iso:
                reprocessLanguage.value ||
                getLanguageISOCode(videoDetails?.transcribe_language),
              timestamp_text: edit.paragraph_text,
              timestamp_start: edit.paragraph_start,
              timestamp_end: edit.paragraph_end,
            },
            {
              onSuccess: () => {
                // update syncing status from 'edited' to 'synced' for this specific edit
                const updatedTranscript = transcriptByParagraphs.map(
                  (paragraph) => {
                    if (paragraph._id === edit.paragraph_id) {
                      return {
                        ...paragraph,
                        syncing_status: 'synced' as const,
                      };
                    }
                    return paragraph;
                  },
                );

                setTranscriptByParagraphs(updatedTranscript);

                persistVideoTranscriptParagraphsIDB(
                  processId || '',
                  true,
                  0,
                  updatedTranscript,
                );

                completedCount += 1;
                if (completedCount === missingTranscriptEdits.length) {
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

  // Handle batch update for original transcript with regular edits
  const handleOriginalTranscriptEdits = async (
    regularEdits: any[],
    updatedCaptionIds: string[],
    updatedSentenceIds: string[],
  ) => {
    const clonedTranscript =
      useTranscriptionStore.getState().transcriptByParagraphs;

    if (regularEdits.length > 0) {
      await new Promise<void>((resolve, reject) => {
        batchUpdateParagraphMute(
          {
            process_id: processId || '',
            paragraph_updates: regularEdits as PendingParagraphEdits[],
          },
          {
            onSuccess: async (response) => {
              const responseData = response.data;

              if (responseData && responseData.paragraph_timestamps) {
                const transformedResponse =
                  responseData.paragraph_timestamps.map((item) => ({
                    ...item,
                    timestamp_text: item.paragraph_text,
                    words: item.words.map((word) => ({
                      ...word,
                      timestamp_text: word.word || word.timestamp_text,
                    })),
                  }));

                const updatedTranscript = clonedTranscript.map(
                  (clonedParagraph) => {
                    const matchedParagraph = transformedResponse.find(
                      (apiParagraph) =>
                        apiParagraph.paragraph_id === clonedParagraph._id,
                    );

                    const matchOldParagraph = transformedResponse.find(
                      (apiParagraph) =>
                        apiParagraph.paragraph_old_id === clonedParagraph._id,
                    );

                    if (matchOldParagraph) {
                      return {
                        ...clonedParagraph,
                        _id: matchOldParagraph.paragraph_id,
                        timestamp_text: matchOldParagraph.paragraph_text,
                        words: matchOldParagraph.words,
                        syncing_status: 'synced' as SyncingStatus,
                      };
                    }

                    if (matchedParagraph) {
                      return {
                        ...clonedParagraph,
                        timestamp_text: matchedParagraph.paragraph_text,
                        words: matchedParagraph.words.map((word) => ({
                          ...word,
                          timestamp_text: word.word || word.timestamp_text,
                        })),
                        syncing_status: 'synced' as SyncingStatus,
                      };
                    }

                    return clonedParagraph;
                  },
                );

                // only process merge operations for regular edits
                regularEdits.forEach((edit) => {
                  if (edit.type === 'merge' && edit.paragraph_text === '') {
                    const paragraphIndex = updatedTranscript.findIndex(
                      (p) => p._id === edit.paragraph_id,
                    );

                    if (paragraphIndex !== -1) {
                      updatedTranscript[paragraphIndex] = {
                        ...updatedTranscript[paragraphIndex],
                        timestamp_text: '',
                        words: [],
                        syncing_status: 'synced' as SyncingStatus,
                      };
                    }
                  }
                });

                const filteredMergeParagraphs = updatedTranscript
                  .filter((paragraph) => paragraph.timestamp_text !== '')
                  .map((paragraph) => ({
                    ...paragraph,
                    syncing_status: paragraph.syncing_status
                      ? ('synced' as SyncingStatus)
                      : paragraph.syncing_status,
                  }));

                setTranscriptByParagraphs(filteredMergeParagraphs);

                resetReactVirtualized();

                await mergeCorrespondingTranslations();

                setTimeout(async () => {
                  const transcriptStatus = updatedTranscript.map((item) => ({
                    ...item,
                    syncing_status:
                      item.syncing_status === 'synced'
                        ? ''
                        : item.syncing_status,
                  }));

                  setTranscriptByParagraphs(transcriptStatus);
                  persistVideoTranscriptParagraphsIDB(
                    processId || '',
                    true,
                    0,
                    transcriptStatus,
                  ).then(() => {
                    resetReactVirtualized();
                  });
                }, 3000);

                await refetchAllOriginalTranscripts({
                  processId: processId || '',
                  // paragraph_ids: latestEdits.map((item) => item.paragraph_id),
                  segment_ids: updatedCaptionIds,
                  sentence_ids: updatedSentenceIds,
                });

                queryClient.invalidateQueries({
                  queryKey: ['version-history'],
                });

                resolve();
              } else {
                reject(new Error('No paragraph timestamps in response'));
              }
            },
            onError: (error) => {
              setIsSavingEdits(false);
              reject(error);
            },
          },
        );
      });
    }
  };

  // main handler for updating original transcript
  const handleUpdateParagraph = async () => {
    // setIsSavingEdits(true);
    const paragraphIds = Object.keys(pendingEdits);

    const latestEdits = paragraphIds.map((paragraphId) => {
      const editsForParagraph = pendingEdits[paragraphId];
      const latestEdit = editsForParagraph[editsForParagraph.length - 1];

      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = latestEdit.htmlContent;

      // Extract text content
      const extractedText = tempDiv.textContent || tempDiv.innerText || '';

      return {
        type: latestEdit.type || 'edit',
        paragraph_id: latestEdit.paragraph_id,
        paragraph_text: extractedText,
        ...(latestEdit.paragraph_start && {
          paragraph_start: latestEdit.paragraph_start,
        }),
        ...(latestEdit.paragraph_end && {
          paragraph_end: latestEdit.paragraph_end,
        }),
      };
    });

    const filteredPayload = latestEdits.filter(
      (p) => !(p.type === 'merge' && p.paragraph_text.trim() === ''),
    );

    // separate missing transcript edits from regular edits
    const missingTranscriptEdits: typeof filteredPayload = [];
    const regularEdits: typeof filteredPayload = [];

    filteredPayload.forEach((edit) => {
      const paragraph = transcriptByParagraphs.find(
        (p) => p._id === edit.paragraph_id,
      );

      if (paragraph?.is_missing_transcript) {
        missingTranscriptEdits.push(edit);
      } else {
        regularEdits.push(edit);
      }
    });

    try {
      const clonedTranscript = [...transcriptByParagraphs];

      let updatedCaptionIds: string[] = [];
      let updatedSentenceIds: string[] = [];

      // handle all edits (both missing and regular) for local state updates
      latestEdits.forEach((edit) => {
        const index = clonedTranscript.findIndex(
          (item) => item._id === edit.paragraph_id,
        );

        if (index !== -1) {
          const paragraph = clonedTranscript[index];

          clonedTranscript[index] = {
            ...clonedTranscript[index],
            text: edit.paragraph_text,
            timestamp_text: edit.paragraph_text,
            timestamp_start: edit.paragraph_start,
            timestamp_end: edit.paragraph_end,
            words: populateWords(edit.paragraph_text),
            // for missing transcripts, mark as edited
            // for regular transcripts, mark as pending until API call completes
            syncing_status: paragraph.is_missing_transcript
              ? 'edited'
              : 'pending',
          };
        }

        if (
          !missingTranscriptEdits.some(
            (missing) => missing.paragraph_id === edit.paragraph_id,
          )
        ) {
          // Check for any overlap between the time ranges of the captions and paragraph
          updatedCaptionIds = getOverlappingTranscripts({
            edit,
            type: 'close_caption',
          });

          // Check for any overlap between the time ranges of the sentences and paragraph
          updatedSentenceIds = getOverlappingTranscripts({
            edit,
            type: 'sentence',
          });
        }
      });

      setTranscriptByParagraphs(clonedTranscript);

      persistVideoTranscriptParagraphsIDB(
        processId || '',
        true,
        0,
        clonedTranscript,
      ).then(() => {
        resetEdits();
        resetReactVirtualized();
      });

      await handleMissingTranscriptEdits(missingTranscriptEdits);

      await handleOriginalTranscriptEdits(
        regularEdits,
        updatedCaptionIds,
        updatedSentenceIds,
      );

      if (missingTranscriptEdits.length > 0) {
        await refetchAllDataTypes();
        await clearSyncingStatus();
        resetReactVirtualized();
      }

      setIsSavingEdits(false);
    } catch (err) {
      console.error('Failed to update paragraph:', err);

      const failedTranscript = transcriptByParagraphs.map((item) => ({
        ...item,
        syncing_status:
          item.syncing_status === 'pending' && !item.is_missing_transcript
            ? ('failed' as SyncingStatus)
            : item.syncing_status,
      }));

      setTranscriptByParagraphs(failedTranscript);

      persistVideoTranscriptParagraphsIDB(
        processId || '',
        true,
        0,
        failedTranscript,
      );

      setIsSavingEdits(false);
    }
  };

  const handleUpdateTranslatedParagraph = async () => {
    setIsSavingEdits(true);
    const modelUsed = getTranslationService(isWordCountMatch);
    const paragraphIds = Object.keys(pendingEdits);

    const latestEdits = paragraphIds.map((paragraphId) => {
      const editsForParagraph = pendingEdits[paragraphId];
      const latestEdit = editsForParagraph[editsForParagraph.length - 1];

      return {
        type: 'edit',
        paragraph_id: latestEdit.paragraph_id,
        paragraph_text: latestEdit.paragraph_text.replace('"', ''),
        ...(latestEdit.paragraph_start && {
          paragraph_start: latestEdit.paragraph_start,
        }),
        ...(latestEdit.paragraph_end && {
          paragraph_end: latestEdit.paragraph_end,
        }),
      };
    });

    try {
      const updatedTranslatedData = [...showTranslatedData];

      let updatedCaptionIds: string[] = [];
      let updatedSentenceIds: string[] = [];

      latestEdits.forEach((edit) => {
        const index = updatedTranslatedData.findIndex(
          (item) => item._id === edit.paragraph_id,
        );

        if (index !== -1) {
          updatedTranslatedData[index] = {
            ...updatedTranslatedData[index],
            timestamp_text: edit.paragraph_text,
            timestamp_start: edit.paragraph_start,
            timestamp_end: edit.paragraph_end,
            words: populateWords(edit.paragraph_text),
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
        updatedSentenceIds = getOverlappingTranscripts({
          edit,
          type: 'sentence',
          isTranslated: true,
        });
      });

      setShowTranslatedData(updatedTranslatedData);

      persistVideoTranslationIDB(
        processId || '',
        `${translationService || 'gpt'}-${modelUsed}`,
        targetTranslationISOCode || '',
        updatedTranslatedData,
      ).then(() => {
        resetEdits();
      });

      await batchUpdateTranslatedParagraph({
        process_id: processId || '',
        model_used: modelUsed,
        target_translation_iso_code: targetTranslationISOCode || '',
        paragraph_updates: latestEdits,
      }).then(async (response) => {
        if (response.data.data) {
          await refetchAllTranslatedTranscripts({
            processId: processId || '',
            paragraph_ids: latestEdits.map((item) => item.paragraph_id),
            segment_ids: updatedCaptionIds,
            sentence_ids: updatedSentenceIds,
            translationTargetLanguage,
          });
        }
      });
    } catch (error) {
      console.error('Error updating translated paragraphs:', error);

      const updatedTranslatedData = showTranslatedData.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
        };
      });

      setShowTranslatedData(updatedTranslatedData);
      persistVideoTranslationIDB(
        processId || '',
        `${translationService || 'gpt'}-${modelUsed}`,
        targetTranslationISOCode || '',
        updatedTranslatedData,
      );

      resetEdits();
    }
  };

  useLayoutEffect(() => {
    if (active) {
      const element = document.getElementById(active);

      if (element && transcriptRef.current !== null) {
        const overflowElement = transcriptRef.current.parentElement;
        const half = (overflowElement?.clientHeight || 0) / 2;
        overflowElement?.scrollTo({
          top: element.offsetTop - half + 180,
          behavior: 'smooth',
        });
      }
    }
  }, [active, transcriptRef.current]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTranslationsEditing) {
        const isToolbarClick = !!(event.target as Element).closest(
          '[data-editing-toolbar="translation"]',
        );

        const isVideoContainer = !!(event.target as Element).closest(
          '.video-container',
        );

        const isInactiveModal = !!(event.target as Element).closest(
          '.inactive-modal',
        );

        if (isVideoContainer) return true;
        if (isToolbarClick) return true;
        if (isInactiveModal) return true;

        const isTranscriptContainer = !!(event.target as Element).closest(
          '.transcript-container-editable',
        );

        if (isTranscriptContainer) return true;

        event.preventDefault();
        event.stopPropagation();

        toast({
          title: 'Exit Edit Mode',
          description:
            'Save your changes or close without saving to exit edit mode.',
          variant: 'destructive',
          duration: 3000,
        });

        return false;
      }
      return true;
    };

    if (isTranslationsEditing) {
      document.addEventListener('click', handleClickOutside, true);

      return () => {
        document.removeEventListener('click', handleClickOutside, true);
      };
    }
  }, [isTranslationsEditing]);

  if (processStatus?.statusInPercentage !== '') {
    return (
      <div className="mx-auto mt-10 h-[10rem] w-[75%] space-y-[1.5rem] bg-red-500/0">
        {Array.from({ length: 3 }).map((_, idx) => {
          return (
            <LearnComponentSkeleton
              key={`learn-transcript-key-${Math.random() + idx}`}
              skeletonNumber={5}
              parentClassName="p-0 flex flex-col gap-2"
              skeletonClassName="mt-0 w-full"
            />
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'h-full bg-red-400/0',
        makewithsalinaroute && 'h-full',
        className,
      )}
    >
      <div className="h-[10rem]">
        <div
          ref={transcriptRef}
          className={cn(
            'transcript-content relative mx-auto w-[100%] bg-red-500/0', // w-[75%]
            translationTargetLanguage.label &&
              !hideTranslatedData &&
              'mx-0 w-[100%] bg-red-500/0',
            (makewithsalinaroute || isInChapter) && 'w-[100%]',
            // isBatchUpdateParagraphLoading && 'opacity-80 pointer-events-none',
          )}
        >
          <TranscriptList
            // showTranslatedData={showTranslatedData}
            translationTargetLanguage={translationTargetLanguage}
            hideTranslatedData={hideTranslatedData}
            makewithsalinaroute={makewithsalinaroute}
            isInChapter={isInChapter}
            active={active}
            isTranscriptEditing={isTranscriptEditing}
          />

          <AnimatePresence>
            {isTranscriptEditing && (
              <EditingToolbar
                isTranscriptEditing={isTranscriptEditing}
                isTranslationsEditing={false}
                onTranscriptEditingClose={handleUpdateParagraph}
                position={hideTranslatedData ? 'full' : 'left'}
                isSavingEdit={isSavingEdits}
                location="transcript"
              />
            )}

            {isTranslationsEditing && !hideTranslatedData && (
              <EditingToolbar
                isTranscriptEditing={false}
                isTranslationsEditing={isTranslationsEditing}
                onTranslationsEditingClose={handleUpdateTranslatedParagraph}
                position="right"
                isSavingEdit={isSavingEdits}
                location="transcript"
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoTranscript);

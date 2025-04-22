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
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import useResetEdits from '@/hooks/useResetEdits';
import { persistVideoTranscriptParagraphsIDB } from '@/lib/helpers/localforagehelper';
import { PendingParagraphEdits } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { AnimatePresence } from 'framer-motion';
import { useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import 'react-virtualized/styles.css';
import useTranslate from '@/hooks/useTranslate';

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
    setIsTranslationsEditing,
    pendingEdits,
    processStatus,
    isSavingEdits,
    setIsSavingEdits,
  } = transcribeStore([
    'isTranscriptEditing',
    'isTranslationsEditing',
    'setIsTranslationsEditing',
    'pendingEdits',
    'processStatus',
    'setIsSavingEdits',
    'isSavingEdits',
  ]);
  const { batchUpdateParagraphMutation, batchUpdateTranslatedParagraph } =
    batchUpdate();

  const { resetEdits } = useResetEdits();

  const {
    mutate: batchUpdateParagraphMute,
    isLoading: isBatchUpdateParagraphLoading,
  } = batchUpdateParagraphMutation();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { handleGetTranslationTranscript, showTranslatedSegments } =
    useTranslate();

  const {
    translationTargetLanguage,
    hideTranslatedData,
    showTranslatedData,
    isWordCountMatch,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'showTranslatedData',
    'isWordCountMatch',
    'setShowTranslatedData',
  ]);

  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInChapter = pathname.includes('chapter');

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  // const translationService = searchParams.get('translationService');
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

  const handleUpdateParagraph = async () => {
    setIsSavingEdits(true);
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

    // // replace by mutation since it has loading state built in
    // batchUpdateParagraphMute(
    //   {
    //     process_id: processId || '',
    //     paragraph_updates: filteredPayload as PendingParagraphEdits[],
    //   },
    //   {
    //     onSuccess: async (response) => {
    //       const responseData = response.data;

    //       if (responseData && responseData.paragraph_timestamps) {
    //         const clonedTranscript = transcriptByParagraphs;

    //         const transformedResponse = responseData.paragraph_timestamps.map(
    //           (item) => {
    //             return {
    //               ...item,
    //               timestamp_text: item.paragraph_text,
    //               words: item.words.map((word) => {
    //                 return {
    //                   ...word,
    //                   timestamp_text: word.word || word.timestamp_text,
    //                 };
    //               }),
    //             };
    //           },
    //         );

    //         const updatedTranscript = clonedTranscript.map(
    //           (clonedParagraph) => {
    //             const matchedParagraph = transformedResponse.find(
    //               (apiParagraph) =>
    //                 apiParagraph.paragraph_id === clonedParagraph._id,
    //             );

    //             const matchOldParagraph = transformedResponse.find(
    //               (apiParagraph) =>
    //                 apiParagraph.paragraph_old_id === clonedParagraph._id,
    //             );

    //             // add condition if merge since merge will be diffrent or new id, the old id should be in response, to check where to replace the new merged paragraph

    //             // (if apiParagraph.old_id === clonedParagraph._id) replace the old object with the new object

    //             if (matchOldParagraph) {
    //               return {
    //                 ...clonedParagraph,
    //                 _id: matchOldParagraph.paragraph_id,
    //                 // timestamp_start: matchOldParagraph.words[0].timestamp_start,
    //                 // timestamp_end:
    //                 //   matchOldParagraph.words.at(-1)?.timestamp_end || '',
    //                 timestamp_text: matchOldParagraph.paragraph_text,
    //                 words: matchOldParagraph.words,
    //               };
    //             }

    //             if (matchedParagraph) {
    //               return {
    //                 ...clonedParagraph,
    //                 timestamp_text: matchedParagraph.paragraph_text,
    //                 words: matchedParagraph.words.map((word) => {
    //                   return {
    //                     //* make sure to transform the word key with timestamp_text
    //                     ...word,
    //                     timestamp_text: word.word || word.timestamp_text,
    //                   };
    //                 }),
    //               };
    //             }

    //             return clonedParagraph;
    //           },
    //         );

    //         latestEdits.forEach((edit) => {
    //           if (edit.type === 'merge' && edit.paragraph_text === '') {
    //             const paragraphIndex = updatedTranscript.findIndex(
    //               (p) => p._id === edit.paragraph_id,
    //             );

    //             if (paragraphIndex !== -1) {
    //               updatedTranscript[paragraphIndex] = {
    //                 ...updatedTranscript[paragraphIndex],
    //                 timestamp_text: '',
    //                 words: [],
    //               };
    //             }
    //           }
    //         });

    //         const filteredMergeParagraphs = updatedTranscript.filter(
    //           (paragraph) => paragraph.timestamp_text !== '',
    //         );

    //         persistVideoTranscriptParagraphsIDB(
    //           processId || '',
    //           true,
    //           0,
    //           filteredMergeParagraphs,
    //         ).then(async () => {
    //           await queryClient.invalidateQueries({
    //             queryKey: ['version-history'],
    //           });

    //           await queryClient.prefetchQuery(['version-history'], async () => {
    //             const response = await getVersionHistory({
    //               process_id: processId || '',
    //             });
    //             return response.data;
    //           });

    //           document.dispatchEvent(new CustomEvent('refetch-segments'));
    //           document.dispatchEvent(new CustomEvent('refetch-sentences'));
    //           setSentencesDetails([]);
    //           setCallSentences(true);

    //           setTranscriptByParagraphs(filteredMergeParagraphs);

    //           resetEdits();

    //           resetReactVirtualized();
    //         });
    //       }
    //     },

    //     onError: (error) => {
    //       console.log('error', error);
    //       setIsSavingEdits(false);
    //     },
    //   },
    // );

    // make the function async promise
    try {
      await new Promise<void>((resolve, reject) => {
        batchUpdateParagraphMute(
          {
            process_id: processId || '',
            paragraph_updates: filteredPayload as PendingParagraphEdits[],
          },
          {
            onSuccess: async (response) => {
              const responseData = response.data;

              if (responseData && responseData.paragraph_timestamps) {
                const clonedTranscript = transcriptByParagraphs;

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
                      };
                    }

                    return clonedParagraph;
                  },
                );

                latestEdits.forEach((edit) => {
                  if (edit.type === 'merge' && edit.paragraph_text === '') {
                    const paragraphIndex = updatedTranscript.findIndex(
                      (p) => p._id === edit.paragraph_id,
                    );

                    if (paragraphIndex !== -1) {
                      updatedTranscript[paragraphIndex] = {
                        ...updatedTranscript[paragraphIndex],
                        timestamp_text: '',
                        words: [],
                      };
                    }
                  }
                });

                const filteredMergeParagraphs = updatedTranscript.filter(
                  (paragraph) => paragraph.timestamp_text !== '',
                );

                await persistVideoTranscriptParagraphsIDB(
                  processId || '',
                  true,
                  0,
                  filteredMergeParagraphs,
                );

                queryClient.invalidateQueries({
                  queryKey: ['version-history'],
                });
                document.dispatchEvent(new CustomEvent('refetch-segments'));

                queryClient.invalidateQueries({
                  queryKey: ['transcript-sentences-v1'],
                });

                setTranscriptByParagraphs(filteredMergeParagraphs);
                resetEdits();
                resetReactVirtualized();
                resolve();
              } else {
                reject(new Error('No paragraph timestamps in response'));
              }
            },
            onError: (error) => {
              console.error('mutation error', error);
              setIsSavingEdits(false);
              reject(error);
            },
          },
        );
      });

      // ✅ Execution continues here after mutation success
      setIsSavingEdits(false);
      // return true;
    } catch (err) {
      console.error('Failed to update paragraph:', err);
      // return false;
    }
  };

  const handleUpdateTranslatedParagraph = async () => {
    setIsSavingEdits(true);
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
      const modelUsed = getTranslationService(isWordCountMatch);

      await batchUpdateTranslatedParagraph({
        process_id: processId || '',
        model_used: modelUsed,
        target_translation_iso_code: targetTranslationISOCode || '',
        paragraph_updates: latestEdits,
      }).then(async (response) => {
        if (response.data.data) {
          await handleGetTranslationTranscript({
            language: translationTargetLanguage,
            isWordCountMatchPayload: isWordCountMatch,
          });

          await showTranslatedSegments({
            process_id: processId!,
            target_translation_iso_code: targetTranslationISOCode || '',
            model_used: modelUsed,
            skip: 1,
          });

          queryClient.invalidateQueries({
            queryKey: ['version-history-translated'],
          });

          setIsSavingEdits(false);
          setIsTranslationsEditing(false);

          // commented out for now
          // const updatedTranslatedData = [...showTranslatedData];
          // const updatedTranslatedSentencesDetails = [
          //   ...translatedSentencesDetails,
          // ];
          // console.log(response.data);
          // response.data.((item) => {
          //   const oldParagraph = item.old_paragraph;
          //   const newParagraph = item.new_paragraph;
          //   const paragraphIndex = updatedTranslatedData.findIndex(
          //     (paragraph) => paragraph._id === oldParagraph.paragraph_id,
          //   );
          //   if (paragraphIndex !== -1) {
          //     updatedTranslatedData[paragraphIndex] = {
          //       ...updatedTranslatedData[paragraphIndex],
          //       timestamp_text: newParagraph.paragraph_text,
          //       segments: newParagraph.segments.map(
          //         (segment: TranscribeSegment) => {
          //           return {
          //             // ...segment,
          //             timestamp_text:
          //               segment.timestamp_text || segment.timestamps_text,
          //             timestamp_start: segment.timestamp_start,
          //             timestamp_end: segment.timestamp_end,
          //             _id: segment._id,
          //             speaker: segment.speaker || 'etc',
          //             words: segment.words?.map((w: TranslatedWord) => ({
          //               ...w,
          //               __id: w._id,
          //               timestamp_text: w.timestamp_text,
          //               timestamp_start: w.timestamp_start,
          //               timestamp_end: w.timestamp_end,
          //             })),
          //           };
          //         },
          //       ),
          //     };
          //   }
          //   if (translatedSentencesDetails.length > 0) {
          //     oldParagraph.sentences.forEach((sentence: TranscribeSentence) => {
          //       const sentenceIndex =
          //         updatedTranslatedSentencesDetails.findIndex(
          //           (s) => s._id === sentence._id,
          //         );
          //       if (sentenceIndex !== -1) {
          //         const newSentence = newParagraph.sentences.find(
          //           (s: TranscribeSentence) => s._id === sentence._id,
          //         );
          //         if (newSentence) {
          //           updatedTranslatedSentencesDetails[sentenceIndex] = {
          //             ...updatedTranslatedSentencesDetails[sentenceIndex],
          //             sentence: newSentence.words
          //               .map((w: TranscribeWord) => w.word || w.timestamp_text)
          //               .join(' '),
          //             timestamp_start: newSentence.timestamp_start,
          //             timestamp_end: newSentence.timestamp_end,
          //             _id: newSentence._id,
          //             version: newSentence.version,
          //             words: newSentence.words.map((w: TranscribeWord) => ({
          //               ...w,
          //               __id: w._id,
          //               timestamp_text: w.timestamp_text || w.word,
          //               timestamp_start: w.timestamp_start,
          //               timestamp_end: w.timestamp_end,
          //             })),
          //           };
          //         }
          //       }
          //     });
          //   }
          // });
          // persistVideoTranslationIDB(
          //   processId || '',
          //   `${translationService}-${modelUsed}`,
          //   targetTranslationISOCode || '',
          //   updatedTranslatedData,
          // ).then(() => {
          //   queryClient.invalidateQueries({
          //     queryKey: ['version-history-translated'],
          //   });
          //   setShowTranslatedData(updatedTranslatedData);
          //   if (translatedSentencesDetails.length > 0) {
          //     persistVideoTranslationIDB(
          //       processId || '',
          //       `${translationService}-${modelUsed}`,
          //       targetTranslationISOCode || '',
          //       updatedTranslatedSentencesDetails,
          //       'sentence',
          //     ).then(() => {
          //       setTranslatedSentencesDetails(
          //         updatedTranslatedSentencesDetails,
          //       );
          //     });
          //   }
          //   resetReactVirtualized();
          //   setIsSavingEdits(false);
          //   setIsTranslationsEditing(false);
          // });
        }
      });
    } catch (error) {
      console.error('Error updating translated paragraphs:', error);
      setIsSavingEdits(false);
      setIsTranslationsEditing(false);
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
      <div className="w-[75%] mx-auto mt-10 space-y-[1.5rem] bg-red-500/0 h-[10rem]">
        {Array.from({ length: 3 }).map((_, idx) => {
          return (
            <LearnComponentSkeleton
              key={`learn-transcript-key-${Math.random() + idx}`}
              skeletonNumber={5}
              parentClassName="p-0 flex flex-col gap-4"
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
        'bg-red-400/0 h-[75%]',
        makewithsalinaroute && 'h-full',
        className,
      )}
    >
      <div className="h-[100%] pb-10">
        <div
          ref={transcriptRef}
          className={cn(
            'w-[100%] mx-auto bg-red-500/0 transcript-content relative', // w-[75%]
            translationTargetLanguage.label &&
              !hideTranslatedData &&
              'w-[100%] bg-red-500/0 mx-0',
            (makewithsalinaroute || isInChapter) && 'w-[100%]',
            isBatchUpdateParagraphLoading && 'opacity-80 pointer-events-none',
          )}
        >
          <TranscriptList
            showTranslatedData={showTranslatedData}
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

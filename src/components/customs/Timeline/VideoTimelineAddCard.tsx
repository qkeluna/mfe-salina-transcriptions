/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-cycle */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import getFileLinksService from '@/dataServices/salina/getFileLink';
import { useTranslateService } from '@/dataServices/salina/translateService';
import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import useMoveTime from '@/hooks/useMoveTime';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import useTranslate from '@/hooks/useTranslate';
import {
  getVideoTranslationsIDB,
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranslationIDB,
  removeVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import {
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import {
  TranscribeSegment,
  TranscribeWord,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import {
  AddNewTranslatedSegmentPayload,
  TranslatedCloseCaption,
} from '@/lib/typings/salinaV2/ISalinaTranslated';
import { cn, getTranslationService } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import ObjectID from 'bson-objectid';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { useQueryClient } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

interface SegmentType {
  _id: string;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
  speaker: string;
  words: TranscribeWord[];
  version: number;
  isTemp?: boolean;
}

interface Props {
  transcript: TranscribeSegment;
  zoomSize?: number;
  endTime: string;
}
export const VideoTimelineAddCard = ({
  transcript,
  zoomSize,
  endTime,
}: Props) => {
  const queryClient = useQueryClient();

  const { timestamp_end, timestamp_start, is_missing_transcript } = transcript;
  const [isLoading, setIsLoading] = useState(false);
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const { jumpTime, videoControls } = useMoveTime();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');

  const { handleGetVttLink } = getFileLinksService();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { setIsVideoPlaying, isVideoPlaying } = videoPlayerStore([
    'setIsVideoPlaying',
    'isVideoPlaying',
    'videoJSPlayerRef',
  ]);

  const { user } = useAuthStore();
  const { addSegmentMutation } = useUpdateTimestamp();
  const { mutate: addSegment, isLoading: isAddingSegment } =
    addSegmentMutation();
  const { addTranslatedSegmentV2 } = useTranslateService();
  const { showTranslatedSentences, handleGetTranslationTranscript } =
    useTranslate();

  const {
    closeCaptionDetails,
    setCloseCaptionDetails,
    setOpenReprocessModalData,
  } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
    'setOpenReprocessModalData',
  ]);

  const { setSentencesDetails, setTranslatedSentencesDetails } = useIdiomsStore(
    [
      'setSentencesDetails',
      'translatedSentencesDetails',
      'setTranslatedSentencesDetails',
    ],
  );

  const {
    showTranslatedCloseCaption,
    setShowTranslatedCloseCaption,
    isWordCountMatch,
    translationTargetLanguage,
    selectedPlatform,
  } = useTranslatedStore([
    'showTranslatedCloseCaption',
    'setShowTranslatedCloseCaption',
    'isWordCountMatch',
    'translationTargetLanguage',
    'selectedPlatform',
  ]);

  const isInShareVideo = pathname === '/transcriptions/shared';

  // get the distance between 00:00:00 as left: 0 to timestamp start converted to number
  const cardAlignmentStart = timestampToWidth(
    '00:00:00.000',
    timestamp_start as string,
    zoomSize,
  );

  const cardAlignmentEnd = timestampToWidth(
    '00:00:00.000',
    timestamp_end as string,
    zoomSize,
  );

  const endTimeToWidth = timestampToWidth(
    '00:00:00.000',
    endTime as string,
    zoomSize,
  );

  // adjust timestamp by 0.001 seconds to avoid overlap of segments
  const adjustTimestamp = (timestamp: string, method: 'add' | 'subtract') => {
    const seconds = timestampToSeconds(timestamp);
    const adjustedSeconds =
      method === 'add' ? seconds + 0.001 : seconds - 0.001;

    return convertSecondsToTimestamp(adjustedSeconds);
  };

  const startSeconds = timestampToSeconds(timestamp_start!);
  const endSeconds = timestampToSeconds(timestamp_end!);
  const duration = endSeconds - startSeconds;

  // add card right alignment
  const right = endTimeToWidth - cardAlignmentEnd;

  // fetches all persisted translated close caption
  const getAllTranslatedCloseCaption = async () => {
    const persistedCloseCaption = await getVideoTranslationsIDB(
      processId || '',
      `${selectedPlatform}-${getTranslationService(isWordCountMatch)}`,
      'all',
      'close_caption',
    );

    return persistedCloseCaption;
  };

  const handlePostTranslationSegment = async (
    startTimestamp: string,
    endTimestamp: string,
    targetIndex: number,
    translatedCaptionSegments: TranslatedCloseCaption[],
    version: number,
    submittedText: string = '',
  ) => {
    try {
      if (!translationLanguage && !translationTargetLanguage.value) {
        return translatedCaptionSegments;
      }

      const allTranslatedCloseCaption = await getAllTranslatedCloseCaption();

      const translationPayload: AddNewTranslatedSegmentPayload = {
        process_id: processId!,
        target_translation_iso_code:
          translationLanguage || translationTargetLanguage.value,
        model_used: getTranslationService(isWordCountMatch),
        timestamp_start: startTimestamp,
        timestamp_end: endTimestamp,
        timestamp_text: submittedText,
      };

      const translationResponse =
        await addTranslatedSegmentV2(translationPayload);

      const updatedSegments = [...translatedCaptionSegments];

      if (translationResponse && translationResponse.data) {
        const newSegmentIndex = targetIndex;

        if (newSegmentIndex >= 0 && newSegmentIndex < updatedSegments.length) {
          updatedSegments.splice(newSegmentIndex, 0, {
            _id: translationResponse.data.translated_segment,
            timestamp_start: startTimestamp,
            timestamp_end: endTimestamp,
            timestamp_text: submittedText,
            words:
              translationResponse.data.translated_words.map((word) => ({
                ...word,
                _id: word._id,
                timestamp_text: word.timestamp_text || '',
                timestamp_start: word.timestamp_start || '',
                timestamp_end: word.timestamp_end || '',
                confidence: word.confidence || 0,
                speaker: word.speaker || 'etc',
              })) || [],
          });
        }
      }

      // update transcript translated data
      // const updatedTranslatedData = updateTranslatedData(
      //   translationResponse,
      //   startTimestamp,
      //   endTimestamp,
      // );

      // update translated sentences
      // const updatedTranslatedSentences = updateTranslatedSentences(
      //   translationResponse,
      //   startTimestamp,
      //   endTimestamp,
      // );

      const finalSegments = updatedSegments.map((item, index) => ({
        ...item,
        segment_idx: index,
        speaker: 'etc',
        version,
        timestamp_text: item.timestamp_text || '',
        words: Array.isArray(item.words)
          ? item.words.map((word) => ({
              ...word,
              _id: word._id,
              timestamp_text: word.timestamp_text || '',
              timestamp_start: word.timestamp_start || '',
              timestamp_end: word.timestamp_end || '',
              speaker: word.speaker || 'etc',
              version: 0,
            }))
          : [],
      }));

      await Promise.all([
        persistVideoTranslationIDB(
          processId || '',
          `${translationService || 'gpt'}-${getTranslationService(isWordCountMatch)}`,
          translationLanguage ||
            translationTargetLanguage.value ||
            Object.keys(allTranslatedCloseCaption).at(-1) ||
            '',
          finalSegments,
          'close_caption',
        ),
        // persistVideoTranslationIDB(
        //   processId || '',
        //   `${translationService}-${getTranslationService(isWordCountMatch)}`,
        //   translationLanguage || '',
        //   updatedTranslatedData,
        // ),
      ]).then(async () => {
        setShowTranslatedCloseCaption(finalSegments);
        // setShowTranslatedData(updatedTranslatedData);

        // refetch paragraphs and sentences for now
        handleGetTranslationTranscript({
          language: translationTargetLanguage,
          isWordCountMatchPayload: isWordCountMatch,
        });

        setTranslatedSentencesDetails([]);
        showTranslatedSentences({
          target_translation_iso_code:
            translationLanguage || translationTargetLanguage.value,
          isWordCountMatchPayload: isWordCountMatch,
          refetchApi: true,
        });

        queryClient.invalidateQueries({
          queryKey: ['version-history-translated'],
        });

        if (Object.keys(allTranslatedCloseCaption).length > 1) {
          await removeVideoTranslationIDB(
            processId || '',
            `gpt-${getTranslationService(isWordCountMatch)}`,
            translationLanguage || translationTargetLanguage.label,
            translationTargetLanguage,
            'close_caption',
          );
        }
      });

      return finalSegments;
    } catch (error) {
      console.error(error);
      return translatedCaptionSegments;
    }
  };

  // Handle adding a new temporary translation segment
  const handleAddTranslationSegment = async (
    newTimestamp: TranscribeSegment,
    insertIndex: number,
  ) => {
    const allTranslatedCloseCaption = await getAllTranslatedCloseCaption();

    if (
      !allTranslatedCloseCaption ||
      Object.keys(allTranslatedCloseCaption).length === 0
    ) {
      return;
    }

    try {
      let updatedParsedCloseCaption: TranscribeSegment[] = [];

      if (showTranslatedCloseCaption.length !== 0) {
        const translatedCaptionSegments = [...showTranslatedCloseCaption];
        const tempId = ObjectID(new Date().getSeconds()).toHexString();

        const targetIndex =
          insertIndex === -1 ? translatedCaptionSegments.length : insertIndex;

        let startTimestamp = '';
        let endTimestamp = '';

        if (targetIndex > 0) {
          startTimestamp = adjustTimestamp(
            translatedCaptionSegments[targetIndex - 1].timestamp_end,
            'add',
          );
        } else {
          startTimestamp = newTimestamp.timestamp_start;
        }

        if (targetIndex < translatedCaptionSegments.length) {
          endTimestamp = adjustTimestamp(
            translatedCaptionSegments[targetIndex].timestamp_start,
            'subtract',
          );
        } else {
          endTimestamp = newTimestamp.timestamp_end;
        }

        translatedCaptionSegments.splice(targetIndex, 0, {
          _id: tempId,
          timestamp_start: startTimestamp,
          timestamp_end: endTimestamp,
          timestamp_text: '',
          words: [],
          isTemp: true,
        });

        const tempSegmentIndex = translatedCaptionSegments.map(
          (item, index) => ({
            ...item,
            segment_idx: index,
            speaker: 'etc',
            version: newTimestamp.version,
            timestamp_text: item.timestamp_text || '',
            words: item.words.map((word) => ({
              ...word,
              _id: word._id || `word-${Math.random()}`,
              timestamp_text: word.timestamp_text || '',
              timestamp_start: word.timestamp_start || '',
              timestamp_end: word.timestamp_end || '',
              speaker: word.speaker || 'etc',
              version: 0,
            })),
          }),
        );

        updatedParsedCloseCaption = tempSegmentIndex;
        setShowTranslatedCloseCaption(updatedParsedCloseCaption);

        if (updatedParsedCloseCaption.length !== 0) {
          persistVideoTranslationIDB(
            processId || '',
            `${translationService || 'gpt'}-${getTranslationService(isWordCountMatch)}`,
            translationLanguage ||
              translationTargetLanguage.value ||
              Object.keys(allTranslatedCloseCaption).at(-1) ||
              '',
            updatedParsedCloseCaption,
            'close_caption',
          );
        }

        // add permanent translation segment if the new timestamp is not temporary
        if (!newTimestamp.isTemp) {
          if (translationLanguage) {
            document.dispatchEvent(
              new CustomEvent('translated-edit', {
                detail: {
                  isTranslatedEditDisabled: false,
                },
              }),
            );

            setTimeout(async () => {
              const segmentElement = document.getElementById(
                `editable-closeCaption-translated-${tempId}`,
              );

              if (segmentElement) {
                segmentElement.focus();
              }
            }, 10);

            document.addEventListener(
              'segmentTranslatedTextSubmit',
              async function handleTranslationSubmit(e) {
                const event = e as CustomEvent<{ id: string; text: string }>;
                if (event.detail.id === tempId) {
                  await handlePostTranslationSegment(
                    startTimestamp,
                    endTimestamp,
                    targetIndex,
                    showTranslatedCloseCaption,
                    newTimestamp.version,
                    event.detail.text,
                  );

                  document.removeEventListener(
                    'segmentTranslatedTextSubmit',
                    handleTranslationSubmit,
                  );
                }
              },
            );
          } else {
            await handlePostTranslationSegment(
              startTimestamp,
              endTimestamp,
              targetIndex,
              showTranslatedCloseCaption,
              newTimestamp.version,
              '',
            );
          }
        }
      }
    } catch (error) {
      console.error({ error });
    }
  };

  // Handle updating the UI for the new segment
  const updateTranscription = (ApiResponseData: {
    _id: string;
    segment_idx?: number;
    sentence_idx?: number;
    chapter?: number;
    timestamp_start: string;
    timestamp_end: string;
    timestamp_text: string;
    words: TranscribeWord[];
    isTemp?: boolean;
    speaker?: string;
  }): {
    success: boolean;
  } => {
    const segmentToBeAdded: SegmentType = {
      _id: ApiResponseData._id,
      timestamp_end: ApiResponseData.timestamp_end,
      timestamp_start: ApiResponseData.timestamp_start,
      timestamp_text: ApiResponseData.timestamp_text,
      speaker: ApiResponseData.speaker || 'etc',
      words: ApiResponseData.words || [],
      version: 0,
    };

    if (ApiResponseData.isTemp) {
      segmentToBeAdded.isTemp = true;
    }

    const clonedCloseCaptionDetails = closeCaptionDetails;

    const existingIndex = clonedCloseCaptionDetails.findIndex(
      (seg) => seg._id === segmentToBeAdded._id,
    );

    if (existingIndex !== -1) {
      clonedCloseCaptionDetails.splice(existingIndex, 1);
    }

    // remove temporary segments and remove focus
    if (!ApiResponseData.isTemp) {
      for (let i = clonedCloseCaptionDetails.length - 1; i >= 0; i--) {
        if (clonedCloseCaptionDetails[i].isTemp) {
          clonedCloseCaptionDetails.splice(i, 1);
        }
      }

      setTimeout(() => {
        const activeElement = document.activeElement as HTMLElement;
        if (activeElement && activeElement.blur) {
          activeElement.blur();
        }
      }, 0);
    }

    const index = clonedCloseCaptionDetails.findIndex(
      (seg) =>
        seg.timestamp_start ===
        adjustTimestamp(segmentToBeAdded.timestamp_end, 'add'),
    );

    if (index !== -1) {
      clonedCloseCaptionDetails.splice(index, 0, segmentToBeAdded);
    } else {
      clonedCloseCaptionDetails.push(segmentToBeAdded);
    }

    setCloseCaptionDetails([...clonedCloseCaptionDetails]);

    handleAddTranslationSegment(segmentToBeAdded, index);

    if (!ApiResponseData.isTemp) {
      persistVideoTranscriptCloseCaptionIDB(
        processId || '',
        true,
        0,
        clonedCloseCaptionDetails.filter((seg) => !seg.isTemp),
      );

      // refetch subtitles
      handleGetVttLink({
        process_id: processId || '',
        ...(translationLanguage && {
          target_language: translationLanguage,
        }),
      });

      document.dispatchEvent(new CustomEvent('refetch-paragraphs'));

      setSentencesDetails([]);

      queryClient.invalidateQueries({
        queryKey: ['transcript-sentences-v1'],
      });

      queryClient.invalidateQueries({
        queryKey: ['version-history'],
      });
    }

    return {
      success: true,
    };
  };

  // remove temp segments in closeCaptionDetails array to ensure it is removed in UI
  const removeTempSegment = (tempId: string) => {
    const filteredSegments = closeCaptionDetails.filter(
      (seg) => seg._id !== tempId,
    );
    setCloseCaptionDetails(filteredSegments);

    if (showTranslatedCloseCaption.length !== 0) {
      const filteredTranslatedSegments = showTranslatedCloseCaption.filter(
        (seg) => seg._id !== tempId,
      );
      setShowTranslatedCloseCaption(filteredTranslatedSegments);
    }
  };

  // find the closest segment to get the speaker name
  const findClosestSegmentSpeaker = (tempSegment: SegmentType): string => {
    const tempStartSeconds = timestampToSeconds(tempSegment.timestamp_start);
    const tempEndSeconds = timestampToSeconds(tempSegment.timestamp_end);
    const tempMidpoint = (tempStartSeconds + tempEndSeconds) / 2;

    const validSegments = closeCaptionDetails
      .filter((seg) => !seg.isTemp && seg._id !== tempSegment._id)
      .sort(
        (a, b) =>
          timestampToSeconds(a.timestamp_start) -
          timestampToSeconds(b.timestamp_start),
      );

    if (validSegments.length === 0) {
      return 'etc'; // default
    }

    // Find the segment with the smallest distance to the new segment's midpoint
    const segmentDistances = validSegments.map((segment) => {
      const segmentStartSeconds = timestampToSeconds(segment.timestamp_start);
      const segmentEndSeconds = timestampToSeconds(segment.timestamp_end);
      const segmentMidpoint = (segmentStartSeconds + segmentEndSeconds) / 2;
      const distance = Math.abs(tempMidpoint - segmentMidpoint);

      return { segment, distance };
    });

    const closestSegmentData = segmentDistances.reduce((closest, current) =>
      current.distance < closest.distance ? current : closest,
    );

    return closestSegmentData.segment.speaker || 'etc';
  };

  // Add original transcript segment with text using the addSegment endpoint
  const handleAddSegmentWithText = (tempId: string, text: string) => {
    setIsLoading(true);

    const tempSegment = closeCaptionDetails.find((seg) => seg._id === tempId);
    if (!tempSegment) return;

    // get the speaker from the closest segment
    const closestSpeaker = findClosestSegmentSpeaker(tempSegment);

    addSegment(
      {
        process_id: processId || '',
        timestamp_start: tempSegment.timestamp_start,
        timestamp_end: tempSegment.timestamp_end,
        segment_idx: tempSegment.segment_idx!,
        timestamp_text: text,
        speaker: closestSpeaker,
      },
      {
        onSuccess: async (response: any) => {
          const newSegment = response.data;

          const formattedWords =
            newSegment.words?.map((word: any) => ({
              timestamp_end: word.timestamp_end,
              timestamp_start: word.timestamp_start,
              confidence: word.confidence || 1.0,
              timestamp_text: word.word,
              word_segment_idx: word.word_idx,
              _id: word._id,
            })) || [];

          const newAddSegment = {
            _id: newSegment.segment,
            timestamp_text: text,
            timestamp_start: tempSegment.timestamp_start,
            timestamp_end: tempSegment.timestamp_end,
            speaker: newSegment.speaker || closestSpeaker,
            version: newSegment.version,
            words: formattedWords,
            isTemp: false,
          };

          updateTranscription(newAddSegment);

          setIsLoading(false);
          resetReactVirtualized();
        },
        onError: () => {
          removeTempSegment(tempId);
          setIsLoading(false);
        },
      },
    );
  };

  // Main function to handle adding a new timestamp in UI and listen for the submit event to add the text to the segment
  const handleAddTimestamp = async (newTimestamp: TranscribeSegment) => {
    if (isVideoPlaying) {
      setIsVideoPlaying(false);
    }

    setIsLoading(true);

    if (newTimestamp && closeCaptionDetails) {
      const adjustedTimestampStart = adjustTimestamp(timestamp_start, 'add');
      const adjustedTimestampEnd = adjustTimestamp(timestamp_end, 'subtract');

      const tempId = ObjectID(new Date().getSeconds()).toHexString();

      const tempSegment = {
        _id: tempId,
        timestamp_text: '',
        timestamp_start: adjustedTimestampStart,
        timestamp_end: adjustedTimestampEnd,
        speaker: newTimestamp.speaker,
        version: newTimestamp.version,
        words: newTimestamp.words,
        isTemp: true,
      };

      const { success } = updateTranscription(tempSegment);

      if (success) {
        navigate(`/transcriptions/closecaption${search}`, {
          state: { ...state },
        });

        jumpTime({
          time: timestampToSeconds(newTimestamp.timestamp_start) + 0.3,
          playVideo: true,
        });

        videoControls({ play: false, mute: true });
        videoControls({ mute: false });

        setIsLoading(false);
        resetReactVirtualized();

        document.dispatchEvent(
          new CustomEvent('translated-edit', {
            detail: {
              isTranslatedEditDisabled: true,
            },
          }),
        );

        // event listener to call the addSegment endpoint and persist new text to indexedDB
        document.addEventListener(
          'segmentTextSubmit',
          function handleSubmit(e) {
            const event = e as CustomEvent<{ id: string; text: string }>;
            if (event.detail.id === tempId) {
              document.removeEventListener('segmentTextSubmit', handleSubmit);

              const { text } = event.detail;
              if (text.trim()) {
                handleAddSegmentWithText(tempId, text);
              } else {
                removeTempSegment(tempId);
              }
            }
          },
        );
      }
    }
  };

  const handleAddTimestamps = () => {
    const addNewTimestamp: TranscribeSegment = {
      _id: ObjectID(new Date().getSeconds()).toHexString(),
      timestamp_text: '',
      timestamp_start,
      timestamp_end,
      proofread: false,
      speaker: 'etc',
      version: 1,
      words: [],
    };

    handleAddTimestamp(addNewTimestamp);
  };

  return (
    <div
      className={cn(
        'absolute overflow-hidden rounded-xl',
        (isLoading || isAddingSegment) && 'pointer-events-none opacity-50',
      )}
      style={{
        left: cardAlignmentStart + 7,
        right,
        width: cardAlignmentEnd - cardAlignmentStart,
        minWidth: 10,
      }}
      key={
        timestampToSeconds(timestamp_start!) +
        timestampToSeconds(timestamp_end!)
      }
    >
      {/* Transcript Card */}
      {is_missing_transcript ? (
        <div className="my-[6px] flex h-[44px] w-full items-center justify-between rounded-[4px] bg-[#F9DCDA] px-2 text-sm text-[#DD2026] outline outline-2 outline-transparent hover:cursor-pointer">
          {duration >= 1 ? (
            <p
              className="truncate text-xs text-[#DD2026]"
              title="Missing Transcription"
            >
              Missing Transcription
            </p>
          ) : null}

          <TooltipWrapper side="right" content="Reprocess">
            <Button
              className="flex h-8 cursor-pointer items-center rounded-md bg-[#DD2026] px-2 text-white duration-300 hover:bg-[#DD2026]/60 hover:text-white"
              size="icon"
              variant="ghost"
              icon={<Icon.Reload className="size-4" />}
              onClick={() => {
                setOpenReprocessModalData({
                  reprocessData: transcript,
                  missing_transcript_duration: duration,
                  openReprocessModal: true,
                });
              }}
            />
          </TooltipWrapper>
        </div>
      ) : (
        <div
          onClick={() => {
            if (!isInShareVideo) {
              handleAddTimestamps();
            }
          }}
          className="my-[6px] flex h-[44px] w-full items-center justify-center rounded-[4px] bg-timeline-add-card text-sm text-gray-700 outline outline-2 outline-transparent hover:cursor-pointer"
          title={user.token === '' ? 'Sign in to add timestamp' : undefined}
        >
          <PlusCircle className="text-white" />
        </div>
      )}
    </div>
  );
};

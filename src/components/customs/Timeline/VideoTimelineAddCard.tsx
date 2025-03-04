/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-cycle */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import useMoveTime from '@/hooks/useMoveTime';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { ISegments, useVideoStore } from '@/zustand/stores/videoStore';
import ObjectID from 'bson-objectid';
import { PlusCircle } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { useTranslateService } from '@/dataServices/salina/translateService';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useState } from 'react';

const adjustAndCombineSegments = (data: any) => {
  let globalSegmentIdx = 0;

  return data.map((item: any) => {
    const combinedText = item.segments
      .map((s: any) => s.timestamp_text)
      .join(' ');
    const timestampStart = item.segments[0]?.timestamp_start || '';
    const timestampEnd = item.segments.at(-1)?.timestamp_end || '';

    return {
      ...item,
      timestamp_text: combinedText, // Merged text from all segments
      timestamp_start: timestampStart, // Start from first segment
      timestamp_end: timestampEnd, // End from last segment
      segments: item.segments.map((segment: any) => ({
        ...segment,
        segment_idx: globalSegmentIdx++, // Ensure incremental indexing
      })),
    };
  });
};

interface Props {
  transcript: ITranscriptTimestamps;
  zoomSize?: number;
  endTime: string;
}
export const VideoTimelineAddCard = ({
  transcript,
  zoomSize,
  endTime,
}: Props) => {
  // const queryClient = useQueryClient();

  const { timestamp_end, timestamp_start } = transcript;
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const { jumpTime } = useMoveTime();
  const processId = searchParams.get('processId');
  const translationLanguage = searchParams.get('translationLanguage');

  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { addTranslatedSegment } = useTranslateService();

  // const { showTranslatedClosedCaption } = useTranslate();

  const { setIsVideoPlaying, isVideoPlaying } = videoPlayerStore([
    'setIsVideoPlaying',
    'isVideoPlaying',
    'videoJSPlayerRef',
  ]);

  const { user } = useAuthStore();
  const { addSegmentMutation } = useUpdateTimestamp();
  const { mutate: addSegment, isLoading: isAddingSegment } =
    addSegmentMutation();

  // const { getTranscriptParagraphs } = syncTranscript();

  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);

  const { transcription, setTranscription } = useVideoStore([
    'transcription',
    'setTranscription',
  ]);

  const { parsedCloseCaption, setParsedCloseCaption } = useTranslatedStore([
    'parsedCloseCaption',
    'setParsedCloseCaption',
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

  // add card right alignment
  const right = endTimeToWidth - cardAlignmentEnd;

  const handleAddTranslationSegment = async (
    newTimestamp: ITranscriptTimestamps,
  ) => {
    try {
      await addTranslatedSegment({
        language_code: translationLanguage!,
        process_id: processId!,
        translated_by: 'gpt',
        timestamp_start: newTimestamp.timestamp_start,
        timestamp_end: newTimestamp.timestamp_end,
        segment_idx: newTimestamp.segment_idx!,
        timestamp_text: '',
      });

      let updatedParsedCloseCaption: ISegments[] = [];

      if (parsedCloseCaption.length !== 0) {
        const translaedCaptionSegments = parsedCloseCaption;

        translaedCaptionSegments.splice(
          newTimestamp.segment_idx === -1 ? 0 : newTimestamp.segment_idx!,
          0,
          {
            _id: `${Math.random()}-${new Date().getTime()}`,
            segment_idx: newTimestamp.segment_idx!,
            timestamp_start: newTimestamp.timestamp_start,
            timestamp_end: newTimestamp.timestamp_end,
            timestamp_text: '',
          },
        );

        const updateSegementIndex = translaedCaptionSegments.map(
          (item, index) => ({
            ...item,
            segment_idx: index,
          }),
        );

        updatedParsedCloseCaption = updateSegementIndex;
      }

      if (updatedParsedCloseCaption.length !== 0) {
        setParsedCloseCaption(updatedParsedCloseCaption);
      }
    } catch (error) {
      console.log({ error });
    }
  };

  const handleAddTimestamp = async (newTimestamp: ITranscriptTimestamps) => {
    if (isVideoPlaying) {
      setIsVideoPlaying(false);
    }

    setIsLoading(true);

    // console.log({ oldTranscript: transcription });

    if (newTimestamp && closeCaptionDetails) {
      if (translationLanguage) {
        handleAddTranslationSegment(newTimestamp);
      }

      addSegment(
        {
          process_id: processId || '',
          timestamp_start: newTimestamp.timestamp_start,
          timestamp_end: newTimestamp.timestamp_end,
          segment_idx: newTimestamp.segment_idx!,
          timestamp_text: '',
        },
        {
          onSuccess: async (response: any) => {
            // const response = await getTranscriptParagraphs({
            //   processId: processId || '',
            // });
            // if (!response.data.length) return;
            // const updatedResponseTranscript = response.data;
            // const transcriptParagraphsData = updatedResponseTranscript.map(
            //   (item) => {
            //     return {
            //       language_code: '',
            //       segments: item.segments,
            //       text: item.text,
            //     };
            //   },
            // );
            // if (setTranscription) {
            //   setTranscription(transcriptParagraphsData);
            //   navigate(`/transcriptions/closecaption${search}`, {
            //     state: { ...state },
            //   });
            //   setTimeout(() => {
            //     jumpTime({
            //       time: timestampToSeconds(newTimestamp.timestamp_start),
            //     });
            //   }, 500);
            //   await persistVideoTranscriptIDB(
            //     processId || '',
            //     isTranscriptionComplete,
            //     currentTranscriptPage,
            //     transcriptParagraphsData,
            //   ).then(() => {
            //     // if (processId) {
            //     //   updateTranscript({
            //     //     process_id: processId,
            //     //     transcribe_timestamps: [newSegment!],
            //     //   });
            //     // }
            //   });
            //   setIsLoading(false);
            //   resetReactVirtualized();
            // }

            navigate(`/transcriptions/closecaption${search}`, {
              state: { ...state },
            });
            // await queryClient.invalidateQueries({
            //   queryKey: ['transcript-paragraphs'],
            // });

            const newSegment = response.data as any;

            const segmentToBeAdded = {
              segment_idx: newSegment.segment_idx,
              timestamp_end: newSegment.timestamp_end,
              timestamp_start: newSegment.timestamp_start,
              timestamp_text: newSegment.timestamp_text,
              _id: newSegment._id,

              words: [
                {
                  timestamp_text: '',
                  timestamp_end: newSegment.timestamp_end,
                  timestamp_start: newSegment.timestamp_start,
                  word_segment_idx: 0,
                  speaker: null,
                },
              ],
            };

            const transcriptionToBeUpdated =
              transcription?.[newSegment.chapter].segments;

            if (transcriptionToBeUpdated) {
              const updatedTranscription = [...transcription]; // Clone the outer array
              const segments = [
                ...updatedTranscription[newSegment.chapter].segments,
              ]; // Clone segments array

              // Find the index of the matching segment
              const index = segments.findIndex(
                (seg) => seg.segment_idx === newSegment.segment_idx,
              );

              if (index !== -1) {
                // Insert the new segment right above the found index
                segments.splice(index, 0, segmentToBeAdded);
              } else {
                // If no matching segment is found, just append it
                segments.push(segmentToBeAdded);
              }

              // Update the chapter with the new segments array
              updatedTranscription[newSegment.chapter] = {
                ...updatedTranscription[newSegment.chapter],
                segments,
              };

              const adjustedTranscription =
                adjustAndCombineSegments(updatedTranscription);

              setTranscription(adjustedTranscription);

              console.log({ adjustedTranscription, newSegment });
            }

            setTimeout(() => {
              jumpTime({
                time: timestampToSeconds(newSegment.timestamp_start),
              });
            }, 1000);

            setIsLoading(false);
            resetReactVirtualized();
          },

          onError: () => {
            setIsLoading(false);
          },
        },
      );
    }
  };

  const handleAddTimestamps = () => {
    const addNewTimestamp: ITranscriptTimestamps = {
      _id: ObjectID(new Date().getSeconds()).toHexString(),
      timestamp_text: '',
      timestamp_start,
      timestamp_end,
      timestamp_cpm: 0,
      timestamp_cps: 0,
      timestamp_wpm: 0,
      timestamp_wps: 0,
      segment_idx: transcript.segment_idx,
      // addTimestamp_idx: indexBefore,
      proofread: false,
      timestamp_cpl: 0,
      transcription_segment: transcript.transcription_segment,
    };

    handleAddTimestamp(addNewTimestamp);
  };

  return (
    <div
      className={cn(
        'absolute overflow-hidden rounded-xl',
        (isLoading || isAddingSegment) && 'opacity-50 pointer-events-none',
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
      <div
        onClick={() => {
          if (!isInShareVideo) {
            handleAddTimestamps();
          }
        }}
        className={`flex h-[38px] w-full items-center justify-center rounded-[4px]
             bg-[#717171]/20 text-sm text-gray-700
             outline outline-2 outline-transparent hover:cursor-pointer my-2`}
        title={user.token === '' ? 'Sign in to add timestamp' : undefined}
      >
        <PlusCircle className=" text-white" />
      </div>
    </div>
  );
};

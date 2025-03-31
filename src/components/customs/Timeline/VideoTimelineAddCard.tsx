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
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { ISegments } from '@/zustand/stores/videoStore';
import ObjectID from 'bson-objectid';
import { PlusCircle } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { useTranslateService } from '@/dataServices/salina/translateService';
import { persistVideoTranscriptCloseCaptionIDB } from '@/lib/helpers/localforagehelper';
import { TranscribeSegment } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useState } from 'react';

// const adjustAndCombineSegments = (data: any) => {
//   let globalSegmentIdx = 0;

//   return data.map((item: any) => {
//     const combinedText = item.segments
//       .map((s: any) => s.timestamp_text)
//       .join(' ');
//     const timestampStart = item.segments[0]?.timestamp_start || '';
//     const timestampEnd = item.segments.at(-1)?.timestamp_end || '';

//     return {
//       ...item,
//       timestamp_text: combinedText, // Merged text from all segments
//       timestamp_start: timestampStart, // Start from first segment
//       timestamp_end: timestampEnd, // End from last segment
//       segments: item.segments.map((segment: any) => ({
//         ...segment,
//         segment_idx: globalSegmentIdx++, // Ensure incremental indexing
//       })),
//     };
//   });
// };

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
  // const queryClient = useQueryClient();

  const { timestamp_end, timestamp_start } = transcript;
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const { jumpTime, videoControls } = useMoveTime();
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

  const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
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
    newTimestamp: TranscribeSegment,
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

  const updateTranscription = (ApiResponseData: {
    _id: string;
    segment_idx?: number;
    sentence_idx?: number;
    chapter?: number;
    timestamp_start: string;
    timestamp_end: string;
    timestamp_text: string;
  }): {
    success: boolean;
    // updatedCloseCaptionDetails: typeof clonedCloseCaptionDetails;
  } => {
    const segmentToBeAdded = {
      // segment_idx: ApiResponseData.segment_idx,
      timestamp_end: ApiResponseData.timestamp_end,
      timestamp_start: ApiResponseData.timestamp_start,
      timestamp_text: ApiResponseData.timestamp_text,
      _id: ApiResponseData._id,
      speaker: 'etc',
      words: [],
      version: 0,
    };

    const clonedCloseCaptionDetails = closeCaptionDetails;

    const index = clonedCloseCaptionDetails.findIndex(
      (seg) => seg.timestamp_start === segmentToBeAdded.timestamp_end,
    );

    console.log({ index });

    if (index !== -1) {
      clonedCloseCaptionDetails.splice(index, 0, segmentToBeAdded);
    }

    setCloseCaptionDetails(clonedCloseCaptionDetails);

    persistVideoTranscriptCloseCaptionIDB(
      processId || '',
      true,
      0,
      clonedCloseCaptionDetails,
    );

    return {
      success: true,
    };

    // if (index !== -1) {

    // const updatedTranscription = transcription; // Clone the outer array

    // if (chapterToUpdate) {
    //   const segments = [...chapterToUpdate.segments]; // Clone the segments array

    //   // Find the index of the matching segment
    //   const index = segments.findIndex(
    //     (seg) => seg.segment_idx === ApiResponseData.segment_idx,
    //   );

    //   if (index === -1) {
    //     toast({
    //       variant: 'destructive',
    //       title: 'Segment not found',
    //       description: 'Reloading the page. Please wait...',
    //       // action: <ToastAction altText="Try again">Try again</ToastAction>,
    //     });

    //     setTimeout(() => {
    //       persistVideoTranscriptIDB(processId || '', false, 0, []).then(() => {
    //         window.location.reload();
    //       });
    //     }, 1000);

    //     return {
    //       success: false,
    //       updatedTranscription,
    //     };
    //   }

    //   // Insert or append the new segment
    //   if (index !== -1) {
    //     segments.splice(index, 0, segmentToBeAdded); // Insert at the found index
    //   }

    //   // Update the chapter with the new segments array
    //   updatedTranscription[ApiResponseData.chapter] = {
    //     ...chapterToUpdate,
    //     segments,
    //   };
    // }

    // const adjustedTranscription = adjustAndCombineSegments(
    //   updatedTranscription!,
    // );
    // setTranscription(adjustedTranscription);

    // persistVideoTranscriptIDB(
    //   processId || '',
    //   isTranscriptionComplete,
    //   0,
    //   adjustedTranscription || [],
    // );

    // return {
    //   success: true,
    //   updatedTranscription: adjustedTranscription,
    // };
  };

  const handleAddTimestamp = async (newTimestamp: TranscribeSegment) => {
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
            const newSegment = response.data;

            console.log({ newSegment });

            const news = {
              _id: newSegment.segment,
              timestamp_text: '',
              timestamp_start: newTimestamp.timestamp_start,
              timestamp_end: newTimestamp.timestamp_end,
              speaker: newSegment.speaker,
              version: newSegment.version,
            };

            const { success } = updateTranscription(news);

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
            }
          },

          onError: () => {
            setIsLoading(false);
          },
        },
      );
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

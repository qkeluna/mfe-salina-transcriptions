/* eslint-disable import/no-cycle */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import useMoveTime from '@/hooks/useMoveTime';
import {
  // persistVideoData,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { useAuthStore } from '@/zustand/stores/authStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  // IProgressiveTranscription,
  IWordSegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import ObjectID from 'bson-objectid';
import { PlusCircle } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

interface Props {
  transcript: ITranscriptTimestamps;
  zoomSize?: number;
  endTime: string;
  // handleAddTimestamp: (newTimestamps: ITranscriptTimestamps) => void;
  // excessTimestampWidth: number;
  indexBefore: number;
  // isLoading?: boolean;
  // onChange: (duration: number) => void;
  // transcription?: IProgressiveTranscription[];
}
export const VideoTimelineAddCard = ({
  indexBefore,
  transcript,
  zoomSize, // handleAddTimestamp,
  // onChange,
  endTime,
  // transcription,
}: Props) => {
  // const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const { jumpTime } = useMoveTime();
  const processId = searchParams.get('processId');
  // const translationServiceFromParams = searchParams.get('translationService');
  // const translationLanguageFromParams = searchParams.get('translationLanguage');

  // const { setActiveTab } = transcribeStore();
  const { transcription } = useVideoStore(['transcription']);
  // const { getVideoDetails } = useVideo();
  const { setIsVideoPlaying, isVideoPlaying } = videoPlayerStore([
    'setIsVideoPlaying',
    'isVideoPlaying',
    'videoJSPlayerRef',
  ]);
  const { user } = useAuthStore();
  const { timestamp_end, timestamp_start } = transcript;

  // const { addSegment } = useUpdateTimestamp();
  const {
    closeCaptionDetails,
    setCloseCaptionDetails,
    // transcriptDetails,
    // setTranscriptDetails,
  } = transcribeStore(['closeCaptionDetails', 'setCloseCaptionDetails']);

  const {
    transcodedData,
    setTranscodedData,
    isTranscriptionComplete,
    currentTranscriptPage,
    setTranscription,
  } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
    'isTranscriptionComplete',
    'currentTranscriptPage',
    'setTranscription',
  ]);

  // const { mutateAsync: mutateAddTimestamp, isLoading: isAddTimestampLoading } =
  //   useMutation(addSegment);

  const isInShareVideo = pathname === '/video/shared';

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

  // const newTimestampEndToWidth = timestampToWidth(
  //   '00:00:00.000',
  //   timestamp_end,
  //   zoomSize,
  // );

  // add card right alignment
  const right = endTimeToWidth - cardAlignmentEnd;

  const handleAddTimestamp = async (newTimestamp: ITranscriptTimestamps) => {
    if (isVideoPlaying) {
      setIsVideoPlaying(false);
      // setVideoPlayer({
      //   ...videoPlayer,
      //   videoIsPlaying: false,
      // });
    }
    if (newTimestamp && closeCaptionDetails) {
      // update array here

      const clonedCloseCaptionDetails = [...closeCaptionDetails];

      const findIndexCCPosition = clonedCloseCaptionDetails.findIndex(
        (item) => item.timestamp_start === newTimestamp.timestamp_end,
      );

      clonedCloseCaptionDetails.splice(
        findIndexCCPosition === -1 ? 0 : findIndexCCPosition,
        0,
        newTimestamp,
      );

      setCloseCaptionDetails(
        clonedCloseCaptionDetails.map((item, index) => ({
          ...item,
          segment_idx: index,
        })),
      );

      const newSegment = {
        timestamp_start: newTimestamp.timestamp_start,
        timestamp_end: newTimestamp.timestamp_end,
        timestamp_text: '',
        words: [] as IWordSegments[],
        segment_idx: newTimestamp.segment_idx || 0,
        _id: ObjectID(new Date().getSeconds()).toHexString(),
      };

      const updatedSegment = transcription
        ? transcription
            .filter((_, index) => index === newTimestamp.transcription_segment)
            .map((item) => item.segments)
            .flat(1)
        : [];

      const findIndexTracriptCCPosition = updatedSegment.findIndex(
        (item) => item.timestamp_start === newTimestamp.timestamp_end,
      );

      updatedSegment.splice(
        findIndexTracriptCCPosition === -1 ? 0 : findIndexTracriptCCPosition,
        0,
        newSegment,
      );

      const updatedTranscript = transcription
        ? transcription.map((item, index) => {
            if (index === newTimestamp.transcription_segment) {
              return {
                ...item,
                segments: updatedSegment,
              };
            }
            return item;
          })
        : [];

      // if (videoJSPlayerRef) {
      //   videoJSPlayerRef.currentTime(
      //     timestampToSeconds(newTimestamp.timestamp_end),
      //   );
      // }

      if (setTranscription) {
        setTranscription(updatedTranscript);

        await persistVideoTranscriptIDB(
          processId || '',
          isTranscriptionComplete,
          currentTranscriptPage,
          updatedTranscript,
        );

        navigate(`/video/closecaption${search}`, {
          state: { ...state },
        });
        setTimeout(() => {
          jumpTime({
            time: timestampToSeconds(newTimestamp.timestamp_start),
          });
        }, 500);

        setTranscodedData({
          ...transcodedData,

          transcript: updatedTranscript,
        });
      }

      // setTimelineTimestamps(undefined);
      // mutateAddTimestamp(
      //   {
      //     process_id: processId as string,
      //     timestamp_end: newTimestamp.timestamp_end,
      //     timestamp_start: newTimestamp.timestamp_start,
      //     segment_idx: newTimestamp.segment_idx!,
      //     timestamp_text: newTimestamp.timestamp_text,
      //   },
      //   {
      //     onSuccess: async () => {
      //       // await getVideoDetails({ isChunking: true });
      //       // setActiveTab(transcriptionTabs.CLOSECAPTION);
      //       // navigate(`/transcription/closecaption${search}`, {
      //       //   state: { ...state },
      //       // });
      //       // setVideoPlayer({
      //       //   ...videoPlayer,
      //       //   videoCurrentTime:
      //       //     timestampToSeconds(
      //       //       newTimestamp?.timestamp_start || '00:00:00.000',
      //       //     ) + 0.5,
      //       //   // videoIsPlaying: true,
      //       // });
      //       // playerRef.current?.seekTo(
      //       //   timestampToSeconds(
      //       //     newTimestamp?.timestamp_start || '00:00:00.000',
      //       //   ) + 0.1,
      //       // );
      //       // setTimeout(() => {
      //       //   onChange(timestampToSeconds(newTimestamp.timestamp_start));
      //       // }, 0);
      //     },
      //     onError: (error: any) => {
      //       // toast({
      //       //   variant: 'destructive',
      //       //   title: toastLang.error,
      //       //   description: (error as any).response?.data.message as string,
      //       // });
      //     },
      //   },
      // );
    }
  };

  const handleAddTimestamps = () => {
    const addNewTimestamp: ITranscriptTimestamps = {
      timestamp_text: '',
      timestamp_start,
      timestamp_end,
      timestamp_cpm: 0,
      timestamp_cps: 0,
      timestamp_wpm: 0,
      timestamp_wps: 0,
      // segment_idx: indexBefore ? indexBefore.segment_idx! + 1 : 0,
      segment_idx: indexBefore,
      addTimestamp_idx: indexBefore,
      proofread: false,
      timestamp_cpl: 0,
      transcription_segment: transcript.transcription_segment,
    };

    handleAddTimestamp(addNewTimestamp);
  };

  return (
    <div
      className={` absolute overflow-hidden rounded-xl `}
      style={{
        left: cardAlignmentStart + 7,
        right,
        width: cardAlignmentEnd - cardAlignmentStart,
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

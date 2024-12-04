/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-cycle */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import useMoveTime from '@/hooks/useMoveTime';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { persistVideoTranscriptIDB } from '@/lib/helpers/localforagehelper';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { useAuthStore } from '@/zustand/stores/authStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { IWordSegments, useVideoStore } from '@/zustand/stores/videoStore';
import ObjectID from 'bson-objectid';
import { PlusCircle } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

interface Props {
  transcript: ITranscriptTimestamps;
  zoomSize?: number;
  endTime: string;
  indexBefore: number;
}
export const VideoTimelineAddCard = ({
  indexBefore,
  transcript,
  zoomSize,
  endTime,
}: Props) => {
  const { timestamp_end, timestamp_start } = transcript;
  const [searchParams] = useSearchParams();
  const { updateTranscript } = syncTranscript();
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const { jumpTime } = useMoveTime();
  const processId = searchParams.get('processId');

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { transcription } = useVideoStore(['transcription']);
  const { setIsVideoPlaying, isVideoPlaying } = videoPlayerStore([
    'setIsVideoPlaying',
    'isVideoPlaying',
    'videoJSPlayerRef',
  ]);
  const { user } = useAuthStore();

  const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
  ]);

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

  const handleAddTimestamp = async (newTimestamp: ITranscriptTimestamps) => {
    if (isVideoPlaying) {
      setIsVideoPlaying(false);
    }

    // console.log({ oldTranscript: transcription });

    if (newTimestamp && closeCaptionDetails) {
      const clonedCloseCaptionDetails = [...closeCaptionDetails];

      const findIndexCCPosition = clonedCloseCaptionDetails.findIndex(
        (item) => item.timestamp_start === newTimestamp.timestamp_end,
      );

      clonedCloseCaptionDetails.splice(
        findIndexCCPosition === -1 ? 0 : findIndexCCPosition,
        0,
        newTimestamp,
      );

      const updatedCCsegmentIndex = clonedCloseCaptionDetails.map(
        (item, idx) => ({
          ...item,
          segment_idx: idx,
        }),
      );

      const filterRecentlyAdded = updatedCCsegmentIndex.filter(
        (item) => item._id === newTimestamp._id,
      );

      console.log({ filterRecentlyAdded });

      // setCloseCaptionDetails(
      //   updatedCCsegmentIndex.map((item, index) => ({
      //     ...item,
      //     segment_idx: index,
      //   })),
      // );

      const newSegment = {
        timestamp_start: filterRecentlyAdded[0].timestamp_start,
        timestamp_end: filterRecentlyAdded[0].timestamp_end,
        timestamp_text: '',
        words: [] as IWordSegments[],
        segment_idx: filterRecentlyAdded[0].segment_idx || 0,
        _id: filterRecentlyAdded[0]._id,
        proofread: filterRecentlyAdded[0].proofread,
      };

      console.log(newSegment);

      const updatedSegment = transcription
        ? transcription
            .filter((_, index) => index === newTimestamp.transcription_segment)
            .map((item) => item.segments)
            .flat(1)
        : [];

      // console.log({ updatedSegment });

      const findIndexTracriptCCPosition = updatedSegment.findIndex(
        (item) => item.timestamp_start === newTimestamp.timestamp_end,
      );

      updatedSegment.splice(
        findIndexTracriptCCPosition === -1 ? 0 : findIndexTracriptCCPosition,
        0,
        newSegment,
      );

      // const updatedSegmentIndex = updatedSegment.map((item, idx) => ({
      //   ...item,
      //   segment_idx: idx,
      // }));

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

      console.log({ updatedTranscript });

      if (setTranscription) {
        setTranscription(updatedTranscript);

        await persistVideoTranscriptIDB(
          processId || '',
          isTranscriptionComplete,
          currentTranscriptPage,
          updatedTranscript,
        ).then(() => {
          // if (processId) {
          //   updateTranscript({
          //     process_id: processId,
          //     transcribe_timestamps: [newSegment!],
          //   });
          // }
        });

        navigate(`/transcriptions/closecaption${search}`, {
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

        resetReactVirtualized();
      }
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
      segment_idx: indexBefore,
      // addTimestamp_idx: indexBefore,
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

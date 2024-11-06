/* eslint-disable no-plusplus */
import { isInBetweenCurrent, isInPrevTime } from '@/lib/helpers/boolHelpers';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { IWordSegments } from '@/zustand/stores/videoStore';
import { useMemo } from 'react';

export const useActiveKeyWord = () => {
  const { wordTranscriptDetails } = transcribeStore(['wordTranscriptDetails']);
  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const activeWordKey = useMemo(() => {
    const item = wordTranscriptDetails?.find((word: any) =>
      isInBetweenCurrent(
        word.timestamp_start,
        word.timestamp_end,
        videoCurrentTime,
      ),
    );

    return item;
  }, [videoCurrentTime]);

  const activePrevKey = useMemo(() => {
    const item = wordTranscriptDetails?.find((word: any) =>
      isInPrevTime({
        end: word.timestamp_start!,
        curr: videoCurrentTime!,
      }),
    );

    return item;
  }, [videoCurrentTime]);

  const getActiveWordSegment = ({
    time,
    wordSegments,
    isPrev,
  }: {
    time: number;
    wordSegments: IWordSegments[];
    isPrev: boolean;
  }) => {
    // Use find to locate the active word segment
    // return (
    //   wordSegments?.find((segment) => {
    //     const start = timestampToSeconds(segment.timestamp_start);
    //     const end = timestampToSeconds(segment.timestamp_end);

    //     // If the time matches the current segment
    //     return time >= start && time <= end;
    //   }) || null
    // ); // Return null if no segment is found

    const activeIndex = wordSegments?.findIndex((segment) => {
      const start = timestampToSeconds(segment.timestamp_start);
      const end = timestampToSeconds(segment.timestamp_end);

      // Return true if the current time is within this segment
      return time >= start && time <= end;
    });

    // If the current active segment is found, return it
    if (activeIndex !== -1) {
      return wordSegments[activeIndex];
    }

    if (!isPrev) {
      return null;
    }

    // If no current active segment, return the previous segment (starting from the end)
    for (let i = wordSegments.length - 1; i >= 0; i--) {
      const start = timestampToSeconds(wordSegments[i].timestamp_start);
      if (time >= start) {
        return wordSegments[i]; // Return the last segment where time >= start
      }
    }

    // Fallback (this will never return null as long as the array has segments)
    return null;

    // return currentActiveSegment;
  };

  return {
    activeWordKey,
    activePrevKey,
    getActiveWordSegment,
  };
};

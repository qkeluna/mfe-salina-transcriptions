/* eslint-disable no-plusplus */
import { isInBetweenCurrent, isInPrevTime } from '@/lib/helpers/boolHelpers';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { IWordSegments } from '@/zustand/stores/videoStore';
import { useMemo } from 'react';

/**
 * Retrieves the active keyword and previous keyword based on the current video time.
 *
 * @returns {Object} An object containing the active word key, previous word key, and a function to get the active word segment.
 */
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

  /**
   * Gets the active word segment based on the provided time and word segments.
   *
   * @param {number} time - The current time to check against the segments.
   * @param {IWordSegments[]} wordSegments - The array of word segments to search through.
   * @param {boolean} isPrev - Flag indicating whether to return the previous segment if no active segment is found.
   * @returns {IWordSegments | null} The active word segment or null if not found.
   */
  const getActiveWordSegment = ({
    time,
    wordSegments,
    isPrev,
  }: {
    time: number;
    wordSegments: IWordSegments[];
    isPrev: boolean;
  }) => {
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
  };

  /**
   * Gets the active word segment based on the provided time and word segments.
   *
   * @param {number} time - The current time to check against the segments.
   * @param {IWordSegments[]} wordSegments - The array of word segments to search through.
   * @param {boolean} isPrev - Flag indicating whether to return the previous segment if no active segment is found.
   * @returns {IWordSegments | null} The active word segment or null if not found.
   */
  const getActiveWordSegment1 = ({
    time,
    wordSegments,
    isPrev,
  }: {
    time: number;
    wordSegments: TranscribeWord[];
    isPrev: boolean;
  }) => {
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
  };

  return {
    activeWordKey,
    activePrevKey,
    getActiveWordSegment,
    getActiveWordSegment1,
  };
};

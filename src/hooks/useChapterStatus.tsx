/* eslint-disable no-plusplus */
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { ChapterItemType } from '@/zustand/stores/chapterStore';
import { useEffect, useState } from 'react';

/**
 * Determines the status of the current chapter based on provided timestamps and chapter data.
 *
 * @param {string} timestampStart - The start timestamp of the current chapter.
 * @param {string} timestampEnd - The end timestamp of the current chapter.
 * @param {ChapterItemType[]} chapters - An array of chapter items.
 * @param {ChapterItemType | null} activeChapter - The currently active chapter item.
 * @returns {{ isInCurrentChapter: boolean, currentChapterIndex: number | null }} - The current chapter status and index.
 */
export const useChapterStatus = (
  timestampStart: string,
  timestampEnd: string,
  chapters: ChapterItemType[],
  activeChapter: ChapterItemType | null,
) => {
  const [isInCurrentChapter, setIsInCurrentChapter] = useState<boolean>(false);
  const [currentChapterIndex, setCurrentChapterIndex] = useState<number | null>(
    null,
  );

  useEffect(() => {
    const checkIfInCurrentChapter = (): boolean => {
      if (!activeChapter) return false;

      const start = timestampToSeconds(timestampStart);
      const end = timestampToSeconds(timestampEnd);

      const activeChapterStart = timestampToSeconds(
        activeChapter.timestamp_start,
      );
      const activeChapterEnd = timestampToSeconds(activeChapter.timestamp_end);

      return start >= activeChapterStart && end <= activeChapterEnd;
    };

    const findChapterIndex = (): number | null => {
      const captionStartTimestamp = timestampToSeconds(timestampStart);

      for (let i = 0; i < chapters.length; i++) {
        const chap = chapters[i];
        if (
          captionStartTimestamp === timestampToSeconds(chap.timestamp_start)
        ) {
          return i + 1;
        }
      }
      return null;
    };

    setIsInCurrentChapter(checkIfInCurrentChapter());
    setCurrentChapterIndex(findChapterIndex());
  }, [timestampStart, timestampEnd, chapters, activeChapter]);

  return { isInCurrentChapter, currentChapterIndex };
};

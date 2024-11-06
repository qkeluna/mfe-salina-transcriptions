/* eslint-disable no-plusplus */
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { ChapterItemType } from '@/zustand/stores/chapterStore';
import { useEffect, useState } from 'react';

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
    // Checks if the given chapter item is the active chapter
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

    // Returns the chapter index of a given chapter timestamp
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

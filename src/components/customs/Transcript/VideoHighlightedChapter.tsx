/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
import { useTheme } from '@/components/ui/theme-provider';
import useMoveTime from '@/hooks/useMoveTime';
import {
  confidenceColor,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import {
  transcribeStore,
  TranscriptWordProps,
} from '@/zustand/stores/transcribeStore';
import { useMemo } from 'react';

interface VideoHighlightedChapterProps {
  chapterWords: TranscriptWordProps[];
  timestamp_start: string;
  timestamp_end: string;
  activeWordKey: TranscriptWordProps | undefined;
  highlightText: (text: string, wordIndex: number) => React.ReactNode;
  searchQuery: string;
}

/**
 * Renders the highlighted chapter transcript for the currently active chapter.
 * Similar to VideoHighlightedTranscript but for chapter view.
 */
const VideoHighlightedChapter = ({
  chapterWords = [],
  timestamp_start,
  timestamp_end,
  activeWordKey,
  highlightText,
  searchQuery,
}: VideoHighlightedChapterProps) => {
  const start = timestampToSeconds(timestamp_start);
  const end = timestampToSeconds(timestamp_end);

  const { selectedHighlightOption, isWordConfidenceOn } = transcribeStore([
    'selectedHighlightOption',
    'isWordConfidenceOn',
  ]);
  const {
    original: { positions: originalHighlightPositions, currentIndex },
  } = useHighlightSearchStore(['original']);

  const { jumpTime } = useMoveTime();
  const { theme } = useTheme();

  const wordsWithinTimestamp = useMemo(() => {
    return chapterWords?.filter(
      (word) =>
        timestampToSeconds(word.timestamp_start) >= start &&
        timestampToSeconds(word.timestamp_end) <= end,
    );
  }, [chapterWords, start, end]);

  // Group words into paragraphs: max 10 sentences
  const paragraphs = useMemo(() => {
    const paragraphsArray: Array<{
      words: typeof wordsWithinTimestamp;
      originalIndices: number[];
    }> = [];
    let currentParagraph: typeof wordsWithinTimestamp = [];
    let currentOriginalIndices: number[] = [];
    let sentenceCount = 0;

    wordsWithinTimestamp?.forEach((word, originalIndex) => {
      currentParagraph.push(word);
      currentOriginalIndices.push(originalIndex);

      if (/[.!?]+$/.test(word.timestamp_text.trim())) {
        sentenceCount += 1;
      }

      if (sentenceCount === 10) {
        paragraphsArray.push({
          words: currentParagraph,
          originalIndices: currentOriginalIndices,
        });
        currentParagraph = [];
        currentOriginalIndices = [];
        sentenceCount = 0;
      }
    });

    if (currentParagraph.length > 0) {
      paragraphsArray.push({
        words: currentParagraph,
        originalIndices: currentOriginalIndices,
      });
    }

    return paragraphsArray;
  }, [wordsWithinTimestamp]);

  if (!wordsWithinTimestamp || wordsWithinTimestamp.length === 0) return null;

  return (
    <>
      {paragraphs.map((paragraph, paraIndex) => (
        <p key={`highlighted-paragraph-${paraIndex}`} className="mb-4">
          {paragraph.words.map((textData, index) => {
            const isActiveHighlight =
              currentIndex !== -1 &&
              originalHighlightPositions[currentIndex]?._id === textData._id;

            const activeTimestampStart = timestampToSeconds(
              activeWordKey?.timestamp_start!,
            );
            const activeTimestampEnd = timestampToSeconds(
              activeWordKey?.timestamp_end!,
            );
            const textDataTimestampStart = timestampToSeconds(
              textData.timestamp_start,
            );
            const textDataTimestampEnd = timestampToSeconds(
              textData.timestamp_end,
            );

            const isActiveWord =
              activeTimestampStart >= textDataTimestampStart &&
              activeTimestampEnd <= textDataTimestampEnd;

            const isActiveWordInCurrentChapter =
              activeWordKey &&
              activeTimestampStart >= start &&
              activeTimestampStart <= end;

            const isHighlightedForOption1 =
              selectedHighlightOption === 'option1' &&
              isActiveWord &&
              isActiveWordInCurrentChapter &&
              textDataTimestampStart >= start &&
              textDataTimestampEnd <= end;

            const isHighlightedForOption3 =
              selectedHighlightOption === 'option3' &&
              isActiveWordInCurrentChapter &&
              activeWordKey?.timestamp_start! >= textData.timestamp_start &&
              textDataTimestampStart >= start &&
              textDataTimestampEnd <= end;

            return (
              <p
                key={`highlighted-word-${paraIndex}-${index}-${textData.word_segment_idx}`}
                className={cn(
                  'inline-flex min-w-0 items-center justify-center break-words px-[1px]',
                  isHighlightedForOption3 && 'bg-[#E05044] text-white',
                )}
                onClick={() => {
                  jumpTime({
                    time: timestampToSeconds(textData?.timestamp_start),
                    pauseVideo: true,
                  });
                }}
              >
                <span className=""> </span>
                <span
                  id={`text-id-${textData?.timestamp_start}`}
                  className={cn(
                    'relative z-10 ml-1 inline-flex h-[1.2rem] cursor-pointer items-center justify-center break-words rounded-[4px] px-[1px] hover:bg-accent-main hover:text-white',
                    isWordConfidenceOn &&
                      !isHighlightedForOption3 &&
                      confidenceColor(
                        textData?.confidence || 100,
                        theme,
                        false,
                      ),
                    isHighlightedForOption1 && 'bg-[#E05044] text-white',
                    originalHighlightPositions.some(
                      (position) => position._id === textData._id,
                    ) && `highlight ${isActiveHighlight ? 'active' : ''}`,
                  )}
                >
                  {searchQuery
                    ? highlightText(
                        textData.timestamp_text,
                        paragraph.originalIndices[index],
                      )
                    : textData.timestamp_text?.trim() ||
                      textData.word?.trim() ||
                      ''}
                </span>
              </p>
            );
          })}
        </p>
      ))}
    </>
  );
};

export default VideoHighlightedChapter;

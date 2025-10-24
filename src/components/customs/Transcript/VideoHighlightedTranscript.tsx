/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable consistent-return */
import { useTheme } from '@/components/ui/theme-provider';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import useMoveTime from '@/hooks/useMoveTime';
import {
  confidenceColor,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
// import { IWordSegments } from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
  timestamp_start: string;
  timestamp_end: string;
  getWordsArray: TranscribeWord[];
  isMissingTranscript: boolean;
  // isSaving: boolean;
};

/**
 * Renders the highlighted transcript based on the provided word segments and timestamps.
 * @param {TranscribeWord[]} getWordsArray - Array of word segments to display.
 * @param {string} timestamp_end - The end timestamp for the highlighted section.
 * @param {string} timestamp_start - The start timestamp for the highlighted section.
 * @param {boolean} isSaving - Indicates if the transcript is currently being saved.
 */
const VideoHighlightedTranscript = ({
  getWordsArray,
  timestamp_end,
  timestamp_start,
  isMissingTranscript,
  // isSaving,
}: Props) => {
  const start = timestampToSeconds(timestamp_start);
  const end = timestampToSeconds(timestamp_end);

  const filteredWordsArray = getWordsArray.filter(
    (item) => item.timestamp_text != null,
  );

  const [motionStyle, setMotionStyle] = useState({
    width: 10,
    left: 0,
    top: 0,
    height: 25,
  });

  const { selectedHighlightOption, isWordConfidenceOn, isTranscriptEditing } =
    transcribeStore([
      'selectedHighlightOption',
      'isWordConfidenceOn',
      'isTranscriptEditing',
    ]);
  const {
    original: { positions: originalHighlightPositions, currentIndex },
  } = useHighlightSearchStore(['original']);
  const wordsParentRef = useRef<HTMLDivElement>(null);

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);
  const { getActiveWordSegment1 } = useActiveKeyWord();

  const activeWordKey = useMemo(() => {
    if (filteredWordsArray && filteredWordsArray.length > 0) {
      return getActiveWordSegment1({
        time: videoCurrentTime,
        wordSegments: filteredWordsArray,
        isPrev: true,
      });
    }
  }, [videoCurrentTime, filteredWordsArray]);

  const { jumpTime, videoControls } = useMoveTime();
  const { theme } = useTheme();

  /**
   * Render highlighted words based on the provided word segments and active timestamp.
   * Filters words within the specified start and end timestamps, then maps them to JSX elements.
   *
   * @returns {JSX.Element[]} An array of paragraph elements representing the highlighted words.
   */
  const renderWords = useMemo(() => {
    const wordsWithinTimestamp = filteredWordsArray?.filter(
      (word) =>
        timestampToSeconds(word?.timestamp_start) >= start &&
        timestampToSeconds(word?.timestamp_end) <= end,
    );

    if (wordsWithinTimestamp) {
      return wordsWithinTimestamp.map((textData, i: number) => {
        const isActiveHighlight =
          currentIndex !== -1 &&
          originalHighlightPositions[currentIndex]?._id === textData._id;

        const activeTimestampStart = timestampToSeconds(
          activeWordKey?.timestamp_start!,
        );
        const activeTimestampEnd = timestampToSeconds(
          activeWordKey?.timestamp_end!,
        );
        const texDataTimestampStart = timestampToSeconds(
          textData.timestamp_start,
        );

        const texDataTimestampEnd = timestampToSeconds(textData.timestamp_end);

        const ActiveWord =
          activeTimestampStart >= texDataTimestampStart &&
          activeTimestampEnd <= texDataTimestampEnd;

        const isHighlightedForOption3 =
          selectedHighlightOption === 'option3' &&
          activeTimestampStart >= texDataTimestampStart;

        return (
          <p
            id={`text-id-${textData?.timestamp_start}`}
            key={`word-level-transcript-${textData?.timestamp_start}-${i}`}
            className={cn(
              'inline-flex min-w-0 items-center justify-center break-words',
              isHighlightedForOption3 &&
                !isTranscriptEditing &&
                'bg-[#E05044] text-white',
              // isSaving && 'opacity-[0.5]',
            )}
            onClick={() => {
              jumpTime({
                time: timestampToSeconds(textData?.timestamp_start),
              });
              videoControls({
                play: false,
              });
            }}
          >
            <p
              className={cn(
                'relative z-10 ml-1 inline-flex h-[1.2rem] cursor-pointer items-center justify-center break-words rounded-[4px] px-[1px] !text-transcript font-normal hover:bg-accent-main hover:text-white',
                isWordConfidenceOn &&
                  confidenceColor(
                    textData?.confidence || 100,
                    theme,
                    isHighlightedForOption3,
                  ),
                selectedHighlightOption === 'option1' &&
                  !isTranscriptEditing &&
                  ActiveWord &&
                  timestampToSeconds(textData.timestamp_start) >= start &&
                  timestampToSeconds(textData.timestamp_end) <= end &&
                  'bg-[#E05044] text-white',
                // isSaving && 'opacity-[0.5]',
                originalHighlightPositions.some(
                  (position) => position._id === textData._id,
                ) && `highlight ${isActiveHighlight ? 'active' : ''}`,
              )}
            >
              {textData?.timestamp_text?.trim() || textData?.word}
            </p>
          </p>
        );
      });
    }
  }, [
    timestamp_start,
    timestamp_end,
    filteredWordsArray,
    activeWordKey,
    selectedHighlightOption,
    isWordConfidenceOn,
    theme,
  ]);

  useEffect(() => {
    const activeIndex = filteredWordsArray?.findIndex(
      (item) =>
        timestampToSeconds(activeWordKey?.timestamp_start!) >=
          timestampToSeconds(item.timestamp_start) &&
        timestampToSeconds(activeWordKey?.timestamp_end!) <=
          timestampToSeconds(item.timestamp_end),
    );

    const wordElement =
      wordsParentRef?.current?.childNodes[activeIndex!]?.childNodes[0];

    if (wordElement instanceof HTMLElement) {
      setMotionStyle({
        width: wordElement.offsetWidth + 2,
        left: wordElement.offsetLeft,
        top: wordElement.offsetTop,
        height: wordElement.offsetHeight,
      });
    }
  }, [activeWordKey]);

  return (
    <div ref={wordsParentRef}>
      {!isMissingTranscript && (
        <>
          {renderWords}
          {selectedHighlightOption === 'option2' && !isTranscriptEditing && (
            <motion.span
              animate={motionStyle}
              className={cn(
                'absolute -z-10 rounded-md bg-[#E05044] shadow-sm transition-all duration-100 ease-out',
              )}
            />
          )}
        </>
      )}
    </div>
  );
};

export default VideoHighlightedTranscript;

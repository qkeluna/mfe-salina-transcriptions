/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { useTheme } from '@/components/ui/theme-provider';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import useMoveTime from '@/hooks/useMoveTime';
import {
  confidenceColor,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { ITranscribeWordTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
  // timestamp_start_init: string;
  // timestamp_end_init: string;
  wordsArray: ITranscribeWordTimestamps[] | undefined;
};

/**
 * Highlight words in the video caption based on the current playback time.
 *
 * @param {string} timestamp_start_init - The initial start timestamp for the caption.
 * @param {string} timestamp_end_init - The initial end timestamp for the caption.
 * @param {ITranscribeWordTimestamps[]} wordsArray - An array of words with their timestamps.
 */
const VideoHighlightedCaption = ({
  // timestamp_start_init,
  // timestamp_end_init,
  wordsArray,
}: Props) => {
  // const start = timestampToSeconds(timestamp_start_init);
  // const end = timestampToSeconds(timestamp_end_init);
  const { jumpTime, videoControls } = useMoveTime();
  const { theme } = useTheme();
  const wordsParentRef = useRef<HTMLDivElement>(null);
  const { getActiveWordSegment } = useActiveKeyWord();

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);
  const {
    original: { positions: originalHighlightPositions, currentIndex, query },
  } = useHighlightSearchStore(['original']);

  const { selectedHighlightOption, isWordConfidenceOn, isTranscriptEditing } =
    transcribeStore([
      'selectedHighlightOption',
      'isWordConfidenceOn',
      'isTranscriptEditing',
    ]);

  // const activeWordKey = useMemo(() => {
  //   const item = wordsArray?.find(({ timestamp_end, timestamp_start }) =>
  //     isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
  //   );

  //   return item;
  // }, [videoCurrentTime]);

  const activeWordKey = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return getActiveWordSegment({
        time: videoCurrentTime,
        wordSegments: wordsArray!,
        isPrev: true,
      });
    }
  }, [videoCurrentTime, wordsArray]);

  const [motionStyle, setMotionStyle] = useState({
    width: 10,
    left: 0,
    top: 0,
    height: 25,
  });

  /**
   * Renders the words in the caption based on the provided wordsArray.
   * Highlights words based on the selected highlight option and current playback time.
   *
   * @returns {JSX.Element} The rendered words or a placeholder if no words are available.
   */
  const renderWords = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return wordsArray.map((textData: any) => {
        const isActiveHighlight =
          currentIndex !== -1 &&
          originalHighlightPositions[currentIndex]?._id === textData?._id;

        const isHighlightedForOption3 =
          selectedHighlightOption === 'option3' &&
          timestampToSeconds(activeWordKey?.timestamp_start || '') >=
            timestampToSeconds(textData.timestamp_start);
        const isHighlightedForOption1 =
          selectedHighlightOption === 'option1' &&
          timestampToSeconds(textData.timestamp_start) >=
            timestampToSeconds(activeWordKey?.timestamp_start || '') &&
          timestampToSeconds(textData.timestamp_end) <=
            timestampToSeconds(activeWordKey?.timestamp_end || '');

        return (
          <p
            className={cn(
              'inline-flex items-center justify-center',
              isWordConfidenceOn &&
                confidenceColor(
                  textData?.confidence || 100,
                  theme,
                  isHighlightedForOption3,
                ),
              isHighlightedForOption3 &&
                !isTranscriptEditing &&
                'text-white bg-[#E05044]',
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
                'inline-flex rounded-[4px] z-10 relative break-words ml-1 h-[1.2rem] justify-center items-center cursor-pointer hover:bg-accent-main hover:text-white', // TODO: remove hover when editing
                isHighlightedForOption1 &&
                  !isTranscriptEditing &&
                  'text-white bg-[#E05044]',
                isWordConfidenceOn &&
                  confidenceColor(
                    textData?.confidence || 100,
                    theme,
                    isHighlightedForOption3 || isHighlightedForOption1,
                  ),
                originalHighlightPositions.some(
                  (position) => position._id === textData._id,
                ) && `highlight ${isActiveHighlight ? 'active' : ''}`,
              )}
            >
              {textData.timestamp_text}
            </p>
          </p>
        );
      });
    }

    return <span className="text-xs opacity-40">[add caption here]</span>;
  }, [
    activeWordKey,
    isWordConfidenceOn,
    theme,
    currentIndex,
    query,
    isTranscriptEditing,
  ]);

  useEffect(() => {
    const activeIndex = wordsArray?.findIndex(
      (item) =>
        timestampToSeconds(item.timestamp_start) >=
          timestampToSeconds(activeWordKey?.timestamp_start || '') &&
        timestampToSeconds(item.timestamp_end) <=
          timestampToSeconds(activeWordKey?.timestamp_end || ''),
    );

    const wordElement =
      wordsParentRef?.current?.childNodes[activeIndex!]?.childNodes[0];

    const currentActiveWord =
      wordsParentRef?.current?.querySelector('.active-word');

    if (currentActiveWord) {
      currentActiveWord.classList.remove('active-word');
    }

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
      {renderWords}

      {selectedHighlightOption === 'option2' && !isTranscriptEditing && (
        <motion.span
          animate={motionStyle}
          className={cn(
            'absolute bg-[#E05044] -z-10 transition-all ease-out rounded-md duration-100 shadow-sm',
          )}
        />
      )}
    </div>
  );
};

export default VideoHighlightedCaption;

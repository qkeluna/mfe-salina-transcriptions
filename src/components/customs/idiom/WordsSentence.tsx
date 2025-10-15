/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { useTheme } from '@/components/ui/theme-provider';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import useMoveTime from '@/hooks/useMoveTime';
import {
  confidenceColor,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
  wordsArray: TranscribeWord[];
  timestamp_start: string;
  timestamp_end: string;
};

const WordsSentence = ({
  wordsArray,
  timestamp_start,
  timestamp_end,
}: Props) => {
  const { theme } = useTheme();
  const { getActiveWordSegment } = useActiveKeyWord();

  const wordsParentRef = useRef<HTMLDivElement>(null);

  const { jumpTime, videoControls } = useMoveTime();

  const { selectedHighlightOption, isWordConfidenceOn, isTranscriptEditing } =
    transcribeStore([
      'selectedHighlightOption',
      'isWordConfidenceOn',
      'isTranscriptEditing',
    ]);

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const start = timestampToSeconds(timestamp_start);
  const end = timestampToSeconds(timestamp_end);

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

  const renderWords = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return wordsArray.map((textData: any) => {
        const activeTimestampStart = timestampToSeconds(
          activeWordKey?.timestamp_start || '',
        );

        const activeTimestampEnd = timestampToSeconds(
          activeWordKey?.timestamp_end || '',
        );

        const texDataTimestampStart = timestampToSeconds(
          textData.timestamp_start,
        );

        const texDataTimestampEnd = timestampToSeconds(textData.timestamp_end);

        const isHighlightedForOption3 =
          selectedHighlightOption === 'option3' &&
          activeTimestampStart >= texDataTimestampStart &&
          texDataTimestampStart >= start &&
          texDataTimestampEnd <= end;

        const ActiveWord =
          activeTimestampStart >= texDataTimestampStart &&
          activeTimestampEnd <= texDataTimestampEnd;

        return (
          <p
            className={cn(
              'inline-flex items-center justify-center',
              isHighlightedForOption3 &&
                !isTranscriptEditing &&
                'bg-[#E05044] text-white',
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
              id={`text-id-${textData.timestamp_start || textData._id}`}
              className={cn(
                'relative z-10 ml-1 inline-flex h-[1.2rem] cursor-pointer items-center justify-center break-words rounded-[4px] !text-transcript hover:bg-accent-main hover:text-white', // TODO: remove hover when editing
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
              )}
            >
              {textData.timestamp_text}
            </p>
          </p>
        );
      });
    }

    return <span className="text-xs opacity-40">[add caption here]</span>;
  }, [activeWordKey, isWordConfidenceOn, theme, selectedHighlightOption]);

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

      {selectedHighlightOption === 'option2' && (
        <motion.span
          animate={motionStyle}
          className={cn(
            'absolute -z-10 rounded-md bg-[#E05044] shadow-sm transition-all duration-100 ease-out',
          )}
        />
      )}
    </div>
  );
};

export default WordsSentence;

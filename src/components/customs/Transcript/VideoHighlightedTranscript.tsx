/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable consistent-return */
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import useMoveTime from '@/hooks/useMoveTime';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { IWordSegments } from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
  timestamp_start: string;
  timestamp_end: string;
  getWordsArray: IWordSegments[];
  isSaving: boolean;
};

const VideoHighlightedTranscript = ({
  getWordsArray,
  timestamp_end,
  timestamp_start,
  isSaving,
}: Props) => {
  const start = timestampToSeconds(timestamp_start);
  const end = timestampToSeconds(timestamp_end);

  const [motionStyle, setMotionStyle] = useState({
    width: 10,
    left: 0,
    top: 0,
    height: 25,
  });

  const { selectedHighlightOption } = transcribeStore([
    'selectedHighlightOption',
  ]);

  const wordsParentRef = useRef<HTMLDivElement>(null);

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);
  const { getActiveWordSegment } = useActiveKeyWord();

  const activeWordKey = useMemo(() => {
    return getActiveWordSegment({
      time: videoCurrentTime,
      wordSegments: getWordsArray!,
      isPrev: true,
    });
  }, [videoCurrentTime]);

  const { jumpTime } = useMoveTime();

  const renderWords = useMemo(() => {
    const wordsWithinTimestamp = getWordsArray?.filter(
      (word) =>
        timestampToSeconds(word?.timestamp_start) >= start &&
        timestampToSeconds(word?.timestamp_end) <= end,
    );

    if (wordsWithinTimestamp) {
      return wordsWithinTimestamp.map((textData, i: number) => {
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
        // return (
        //   <span
        //     key={`word-level-transcript-${textData?.timestamp_start}-${i}`}
        //     className={cn(
        //       ' px-[1px] break-words min-w-0',

        //       selectedHighlightOption === 'option3' &&
        //         activeWordKey?.timestamp_start! >= textData.timestamp_start &&
        //         timestampToSeconds(textData.timestamp_start) >= start &&
        //         timestampToSeconds(textData.timestamp_end) <= end &&
        //         'text-white bg-[#E05044]',
        //     )}
        //   >
        //     <span className=""> </span>
        //     <span
        //       style={{ wordBreak: 'break-word' }}
        //       key={`text-${textData?.timestamp_start}`}
        //       id={`text-id-${textData?.timestamp_start}`}
        //       className={cn(
        //         'rounded-[4px] px-[1px] cursor-pointer relative',
        //         selectedHighlightOption === 'option1' &&
        //           activeWordKey?.timestamp_start === textData.timestamp_start &&
        //           timestampToSeconds(textData.timestamp_start) >= start &&
        //           timestampToSeconds(textData.timestamp_end) <= end &&
        //           'text-white bg-[#E05044]',
        //         isSaving && 'opacity-[0.5]',

        //         // isHighlightedText &&
        //         //   activeWordKey?.timestamp_start ===
        //         //     textData?.timestamp_start &&
        //         //   activeWordKey?.timestamp_text === textData?.timestamp_text &&
        //         //   'text-white bg-[#E05044]',
        //       )}
        //       onClick={() => {
        //         jumpTime({
        //           time: timestampToSeconds(textData?.timestamp_start),
        //           pauseVideo: true,
        //         });
        //         // handleMoveTime({
        //         //   time: timestampToSeconds(textData?.timestamp_start),
        //         // });
        //       }}
        //     >
        //       {textData?.timestamp_text?.trim()}
        //     </span>
        //   </span>
        // );
        return (
          <p
            key={`word-level-transcript-${textData?.timestamp_start}-${i}`}
            className={cn(
              'inline-flex items-center justify-center break-words min-w-0',
              selectedHighlightOption === 'option3' &&
                activeTimestampStart >= texDataTimestampStart &&
                'text-white bg-[#E05044]',

              isSaving && 'opacity-[0.5]',
            )}
            onClick={() => {
              jumpTime({
                time: timestampToSeconds(textData?.timestamp_start),
                pauseVideo: true,
              });
            }}
          >
            <p
              className={cn(
                'inline-flex rounded-[4px] z-10 relative break-words px-[1px] ml-1 h-[1.2rem] justify-center items-center',
                selectedHighlightOption === 'option1' &&
                  ActiveWord &&
                  timestampToSeconds(textData.timestamp_start) >= start &&
                  timestampToSeconds(textData.timestamp_end) <= end &&
                  'text-white bg-[#E05044]',
                isSaving && 'opacity-[0.5]',
              )}
            >
              {textData?.timestamp_text?.trim()}
            </p>
          </p>
        );
      });
    }
  }, [
    timestamp_start,
    timestamp_end,
    getWordsArray,
    activeWordKey,
    isSaving,
    selectedHighlightOption,
  ]);

  useEffect(() => {
    const activeIndex = getWordsArray?.findIndex(
      (item) =>
        timestampToSeconds(activeWordKey?.timestamp_start!) >=
          timestampToSeconds(item.timestamp_start) &&
        timestampToSeconds(activeWordKey?.timestamp_end!) <=
          timestampToSeconds(item.timestamp_end),
    );

    const wordElement =
      wordsParentRef?.current?.childNodes[activeIndex!]?.childNodes[0];

    if (wordElement instanceof HTMLElement) {
      // wordElement.classList.add('active-word');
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
          // ref={animationRef}
          animate={motionStyle}
          className={cn(
            'absolute bg-[#E05044] -z-10 transition-all ease-out rounded-md duration-100 shadow-sm',
          )}
        />
      )}
    </div>
  );
};

export default VideoHighlightedTranscript;

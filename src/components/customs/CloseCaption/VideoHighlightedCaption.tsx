/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import useMoveTime from '@/hooks/useMoveTime';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { ITranscribeWordTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useMemo, useRef } from 'react';

type Props = {
  timestamp_start_init: string;
  timestamp_end_init: string;
  wordsArray: ITranscribeWordTimestamps[] | undefined;
  // moveCurrentTime: (time: string) => void;
};

const VideoHighlightedCaption = ({
  timestamp_start_init,
  timestamp_end_init,
  wordsArray,
  // moveCurrentTime,
}: Props) => {
  // const [scope, animate] = useAnimate();
  const start = timestampToSeconds(timestamp_start_init);
  const end = timestampToSeconds(timestamp_end_init);
  const { jumpTime } = useMoveTime();
  const wordsParentRef = useRef<HTMLDivElement>(null);

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);
  // const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);

  const activeWordKey: any = useMemo(() => {
    const item: any = wordsArray?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item;
  }, [videoCurrentTime]);

  // const activeWordKey = useMemo(() => {
  //   const item: any = getActiveWordSegment({
  //     time: videoCurrentTime,
  //     wordSegments: wordsArray!,
  //     isPrev: true,
  //   });
  //   return item;
  // }, [videoCurrentTime]);

  //   console.log('HELLOOOO');

  // const wordsWithinTimestamp = getWordsArray?.filter(
  //   (word) =>
  //     timestampToSeconds(word.timestamp_start) >= start &&
  //     timestampToSeconds(word.timestamp_end) <= end,
  // );

  // const [motionStyle, setMotionStyle] = useState({
  //   width: 0,
  //   left: 0,
  //   top: 0,
  //   height: 0,
  // });

  const renderWords = () => {
    if (wordsArray && wordsArray.length > 0) {
      return wordsArray.map((textData: any) => {
        return (
          // <span
          //   // eslint-disable-next-line react/no-array-index-key
          //   key={textData.word_segment_idx}
          //   className={cn(
          //     'rounded-[4px]',
          //     activeWordKey?.word_segment_idx === textData?.word_segment_idx &&
          //       'text-white bg-[#E05044]',
          //   )}
          // >
          //   {textData.timestamp_text}{' '}
          // </span>

          <span
            key={`word-level-time-cc-${textData.word_segment_idx}`}
            className={cn(
              '',
              // activePrevKey?.word_segment_idx! > textData?.word_segment_idx &&
              //   'text-white bg-[#E05044] ',
            )}
          >
            <span className=""> </span>
            {/* <span className="text-transparent bg-transparent w-fit absolute break-normal -z-[100]">
              {textData.timestamp_text.trim()}
              <motion.span
                animate={{
                  width:
                    activeWordKey?.word_segment_idx ===
                      textData.word_segment_idx &&
                    timestampToSeconds(textData.timestamp_start) >= start &&
                    timestampToSeconds(textData.timestamp_end) <= end
                      ? 'fit-content'
                      : '0px',
                  paddingLeft:
                    activeWordKey?.word_segment_idx ===
                      textData.word_segment_idx &&
                    timestampToSeconds(textData.timestamp_start) >= start &&
                    timestampToSeconds(textData.timestamp_end) <= end
                      ? '1px'
                      : '0px',
                  paddingRight:
                    activeWordKey?.word_segment_idx ===
                      textData.word_segment_idx &&
                    timestampToSeconds(textData.timestamp_start) >= start &&
                    timestampToSeconds(textData.timestamp_end) <= end
                      ? '1px'
                      : '0px',
                }}
                transition={{
                  delay:
                    activeWordKey?.word_segment_idx ===
                      textData.word_segment_idx &&
                    timestampToSeconds(textData.timestamp_start) >= start &&
                    timestampToSeconds(textData.timestamp_end) <= end
                      ? 0
                      : 0.3,
                }}
                exit={{
                  width: '0px',
                  paddingLeft: '0px',
                  paddingRight: '0px',
                }}
                className={`absolute bg-[#E05044] w-0 overflow-hidden rounded-[4px] px-[0px] break-normal -z-[100] ${
                  activeWordKey?.word_segment_idx ===
                    textData.word_segment_idx &&
                  timestampToSeconds(textData.timestamp_start) >= start &&
                  timestampToSeconds(textData.timestamp_end) <= end
                    ? 'left-0 text-transparent' // text-white
                    : 'right-0 text-transparent' // text-white
                }`}
              >
                {textData.timestamp_text.trim()}
              </motion.span>
            </span> */}
            <span
              key={`text-${textData.word_segment_idx}`}
              id={`text-id-${textData.timestamp_start}`}
              className={cn(
                'rounded-[4px] px-[1px] z-10 relative',
                activeWordKey?.word_segment_idx === textData.word_segment_idx &&
                  timestampToSeconds(textData.timestamp_start) >= start &&
                  timestampToSeconds(textData.timestamp_end) <= end &&
                  'text-white bg-[#E05044]',
              )}
              onClick={() => {
                // moveCurrentTime(textData?.timestamp_start);
                jumpTime({
                  time: timestampToSeconds(textData?.timestamp_start),
                  pauseVideo: true,
                });
              }}
            >
              {/* {activeWordKey?.word_segment_idx ===
                textData.word_segment_idx && (
                <motion.div className="w-full h-full bg-red-500 absolute top-0 left-0" />
              )} */}

              {textData.timestamp_text.trim()}
            </span>
          </span>
        );
      });
    }

    return <span className="text-xs opacity-40">[add caption here]</span>;
  };

  // useEffect(() => {
  //   const activeIndex = wordsArray?.findIndex(
  //     (item) => activeWordKey?.word_segment_idx === item.word_segment_idx,
  //   );

  //   const wordElement = wordsParentRef?.current?.childNodes[activeIndex!];

  //   const currentActiveWord =
  //     wordsParentRef?.current?.querySelector('.active-word');

  //   if (currentActiveWord) {
  //     currentActiveWord.classList.remove('active-word');
  //   }

  //   // console.log({ activeIndex, wordElement });

  //   if (wordElement instanceof HTMLElement) {
  //     wordElement.classList.add('active-word');
  //     setMotionStyle({
  //       width: wordElement.offsetWidth,
  //       left: wordElement.offsetLeft,
  //       top: wordElement.offsetTop,
  //       height: wordElement.offsetHeight,
  //     });
  //   }
  // }, [activeWordKey]);

  return (
    <div ref={wordsParentRef}>
      {renderWords()}
      {/* <span id="test" className="absolute bg-blue-500 h-8 w-8" /> */}
      {/* <motion.span
        // ref={animationRef}
        animate={motionStyle}
        className={cn(
          'absolute bg-red-500 -z-10 h-8 transition-all ease-out duration-300 shadow-sm',
        )}
      /> */}
      {/* <span className="text-xs opacity-40">[add caption here]</span>; */}
    </div>
  );
};

export default VideoHighlightedCaption;

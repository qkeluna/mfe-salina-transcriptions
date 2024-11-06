/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/naming-convention */
import ArrowLeftTriangle from '@/assets/icons/ArrowLeftTriangle';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import useMoveTime from '@/hooks/useMoveTime';

interface SingleTranscriptProps {
  data: {
    proofread: boolean;
    segment_idx: number;
    timestamp_cpl: number;
    timestamp_cpm: number;
    timestamp_cps: number;
    timestamp_end: string;
    timestamp_start: string;
    timestamp_text: string;
  };

  active: string | undefined;
}

const SingleTranscript = ({ data, active }: SingleTranscriptProps) => {
  const { timestamp_end, timestamp_start, timestamp_text } = data;
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const { selectedLanguageValue } = useTranslatedStore([
    'selectedLanguageValue',
  ]);
  // const { videoPlayer } = videoPlayerStore();
  const { wordTranscriptDetails, isHighlightedText, videoDetails } =
    transcribeStore([
      'wordTranscriptDetails',
      'isHighlightedText',
      'videoDetails',
    ]);
  const animationRef = useRef<HTMLSpanElement | null>(null);
  const { activeWordKey } = useActiveKeyWord();
  const { handleMoveTime } = useMoveTime();

  const getGroupTranscription = () => {
    const start = timestampToSeconds(timestamp_start);
    const end = timestampToSeconds(timestamp_end);

    const wordsWithinTimestamp = wordTranscriptDetails?.filter(
      (word: any) =>
        timestampToSeconds(word.timestamp_start) >= start &&
        timestampToSeconds(word.timestamp_end) <= end,

      //   (timestampToSeconds(word.timestamp_start) >= start &&
      //   timestampToSeconds(word.timestamp_start) <= end) ||
      // (timestampToSeconds(word.timestamp_end) >= start &&
      //   timestampToSeconds(word.timestamp_end) <= end)
    );

    return wordsWithinTimestamp?.map((textData: any) => {
      return (
        <span
          className={cn(
            '',
            // activePrevKey?.word_segment_idx! > textData?.word_segment_idx &&
            //   'text-white bg-[#E05044] ',
          )}
        >
          <span className=""> </span>
          <span
            key={`text-${textData.word_segment_idx}`}
            id={`text-id-${textData?.timestamp_start}`}
            className={cn(
              'rounded-[2px] px-[1px] cursor-pointer',
              isHighlightedText &&
                activeWordKey?.word_segment_idx ===
                  textData?.word_segment_idx &&
                'text-white bg-[#E05044]',
            )}
            onClick={() => {
              handleMoveTime({
                time: timestampToSeconds(textData.timestamp_start),
              });
            }}
          >
            {textData.timestamp_text.trim()}
          </span>
        </span>
      );
    });
  };

  // const [motionStyle, setMotionStyle] = useState({
  //   width: 0,
  //   left: 0,
  //   top: 0,
  //   height: 0,
  // });

  // useEffect(() => {
  //   const activeElement = document.getElementById(
  //     `text-id-${activeWordKey?.timestamp_start}`,
  //   );

  //   const parent = activeElement?.parentElement?.parentElement;
  //   const parentElement = activeElement;

  //   // if (animationRef.current && parentElement) {
  //   //   animationRef.current.style.width = `${parentElement.offsetWidth}px`;
  //   //   animationRef.current.style.left = `${parentElement.offsetLeft}px`;
  //   //   animationRef.current.style.top = `${parentElement.offsetTop}px`;
  //   //   animationRef.current.style.height = `${parentElement.offsetHeight}px`;
  //   // }

  //   if (activeElement) {
  //     setMotionStyle({
  //       width: activeElement.offsetWidth,
  //       left: activeElement.offsetLeft,
  //       top: activeElement.offsetTop,
  //       height: activeElement.offsetHeight,
  //     });
  //   }

  //   // const allElements = parent?.querySelectorAll('[id^="text-id-"]');

  //   // console.log(allElements);

  //   // if (allElements) {
  //   //   allElements.forEach((element) => {
  //   //     if (element === activeElement) {
  //   //       element.style.color = 'white';
  //   //     } else {
  //   //       element.style.color = 'black';
  //   //     }
  //   //   });
  //   // }
  // }, [activeWordKey]);

  return (
    <div
      className={cn(
        'pt-8 pb-4 flex items-start px-5 bg-blue-500/0 min-w-0',
        selectedLanguageValue && 'w-[100%]',
        makewithairoute && 'px-0 pt-0',
      )}
    >
      <div className="bg-red-500/0 w-full">
        <div>
          <p
            className={cn(
              'font-normal text-[0.938rem] leading-[1.75rem] bg-blue-500/0 w-full break-words isolate relative',
              active === timestamp_start &&
                !isHighlightedText &&
                'font-semibold',
            )}
            // style={{ wordSpacing: '-2rem' }}
          >
            {videoDetails?.is_youtube_cc
              ? timestamp_text
              : getGroupTranscription()}

            {active === timestamp_start && (
              <motion.span
                ref={animationRef}
                // animate={motionStyle}
                className={cn(
                  'absolute bg-red-500 -z-10 h-8 transition-all ease-out duration-300 shadow-sm',
                )}
              />
            )}
          </p>

          <div className="flex items-center mt-4 gap-2 bg-red-400/0">
            <ArrowLeftTriangle className="w-3" />
            <p className={cn('text-[0.75rem] text-black')}>{timestamp_end}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleTranscript;

/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/naming-convention */
import ArrowLeftTriangle from '@/assets/icons/ArrowLeftTriangle';
import { useChapterStatus } from '@/hooks/useChapterStatus';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { persistVideoTranscriptIDB } from '@/lib/helpers/localforagehelper';
import { splitTextByCPL } from '@/lib/helpers/splitTextByCpl';
import {
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useChapterStore } from '@/zustand/stores/chapterStore';
import {
  transcribeStore,
  TranscriptWordProps,
} from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  ContextType,
  ISegments,
  IWordSegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import ObjectID from 'bson-objectid';
import { motion } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import { useOutletContext, useSearchParams } from 'react-router-dom';

interface SingleTranscriptProps {
  chapterId: number;
  chapterWords: TranscriptWordProps[];
}

const SingleTranscriptChapter = ({
  chapterId,
  chapterWords = [],
}: SingleTranscriptProps) => {
  const { selectedLanguageValue } = useTranslatedStore([
    'selectedLanguageValue',
  ]);
  const { isHighlightedText } = transcribeStore(['isHighlightedText']);
  const { activeChapter, chapter } = useChapterStore([
    'activeChapter',
    'chapter',
  ]);
  const {
    isVideoPlaying,
    setIsVideoPlaying,
    playerRef,
    videoCurrentTime,
    setVideoCurrentTime,
  } = videoPlayerStore([
    'isVideoPlaying',
    'setIsVideoPlaying',
    'playerRef',
    'videoCurrentTime',
    'setVideoCurrentTime',
  ]);
  const { isTranscriptionComplete, currentTranscriptPage } = useVideoStore([
    'isTranscriptionComplete',
    'currentTranscriptPage',
  ]);
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const { timestamp_end, timestamp_start } = chapter.chapterize[chapterId];
  const animationRef = useRef<HTMLSpanElement | null>(null);

  const outletContext = useOutletContext<ContextType>();

  const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState('');

  const { isInCurrentChapter, currentChapterIndex } = useChapterStatus(
    timestamp_start,
    timestamp_end,
    chapter.chapterize,
    activeChapter,
  );

  const activeWordKey: any = useMemo(() => {
    const item = chapterWords?.find((word) =>
      isInBetweenCurrent(
        word?.timestamp_start,
        word?.timestamp_end,
        videoCurrentTime,
      ),
    );

    return item;
  }, [videoCurrentTime]);

  const moveCurrentTime = (timestamp: string) => {
    const time = timestampToSeconds(timestamp) + 0.01;
    let fixedTime = Number(time.toFixed(2));

    if (fixedTime < 1) {
      fixedTime = 1;
    }

    playerRef.current?.seekTo(fixedTime);
    setVideoCurrentTime(fixedTime);
    setIsVideoPlaying(isVideoPlaying);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   // videoCurrentTime: fixedTime,
    //   videoIsPlaying: videoPlayer.videoIsPlaying,
    // });
  };

  const getGroupTranscription = () => {
    const start = timestampToSeconds(timestamp_start);
    const end = timestampToSeconds(timestamp_end);

    const wordsWithinTimestamp = chapterWords?.filter(
      (word) =>
        timestampToSeconds(word.timestamp_start) >= start &&
        timestampToSeconds(word.timestamp_end) <= end,
    );

    const sentences = wordsWithinTimestamp
      .map((word) => word.timestamp_text)
      .join(' ');

    return wordsWithinTimestamp?.map((textData, index) => {
      return (
        <span
          key={`chapter-word-${index}-${textData.word_segment_idx}`}
          className={cn(
            '',
            // activePrevKey?.word_segment_idx! > textData?.word_segment_idx &&
            //   'text-white bg-[#E05044] ',
          )}
        >
          <span className=""> </span>
          <span
            id={`text-id-${textData?.timestamp_start}`}
            className={cn(
              'rounded-[2px] px-[1px] cursor-pointer',
              isHighlightedText &&
                activeWordKey?.timestamp_start === textData?.timestamp_start &&
                activeWordKey?.timestamp_text === textData?.timestamp_text &&
                'text-white bg-[#E05044]',
            )}
            onClick={() => {
              // setIsEditing(true);
              setEditInfo(sentences);
              moveCurrentTime(textData?.timestamp_start);
            }}
          >
            {textData.timestamp_text.trim()}
          </span>
        </span>
      );
    });
  };

  // Splits paragraph into max 4 sentences
  // const splitSentence = (
  //   words: TranscriptWordProps[],
  //   sentencesPerChunk: number,
  // ): string[][] => {
  //   const sentences =
  //     words
  //       .map((word) => word.timestamp_text)
  //       .join(' ')
  //       .match(/[^.!?]+[.!?]+/g) || [];

  //   return sentences.reduce(
  //     (chunks: string[][], sentence: string, index: number) => {
  //       const chunkIndex = Math.floor(index / sentencesPerChunk);
  //       return [
  //         ...chunks.slice(0, chunkIndex),
  //         [...(chunks[chunkIndex] || []), sentence],
  //         ...chunks.slice(chunkIndex + 1),
  //       ];
  //     },
  //     [],
  //   );
  // };

  // Renders the transcription text separated by chapter
  // const renderTranscription = (words: TranscriptWordProps[]) => {
  //   if (isHighlightedText) {
  //     return getGroupTranscription();
  //   }

  //   const chunks = splitSentence(words, 4);

  //   return chunks.map((chunk, chunkIndex) => (
  //     <div key={`chunk-${chunkIndex}`} className="mb-4">
  //       {chunk.map((word, wordIndex) => (
  //         <span
  //           key={`${wordIndex}`}
  //           onClick={() => {
  //             // console.log(word);
  //           }}
  //         >
  //           {word}
  //         </span>
  //       ))}
  //     </div>
  //   ));
  // };

  const handleSubmit = async () => {
    setIsEditing(false);

    const transcription_segment = chapterId;

    const getSegment = outletContext?.transcription
      ? outletContext?.transcription.filter(
          (_, index) => index === transcription_segment,
        )
      : [];

    const updatedSegment = getSegment.map((item) => {
      const newSegment = splitTextByCPL(editInfo, 40);

      const segmentStart = timestampToSeconds(item.segments[0].timestamp_start);
      const segmentEnd = timestampToSeconds(
        item.segments[item.segments.length - 1].timestamp_end,
      );
      const totalDuration = segmentEnd - segmentStart;

      const newSegmentDuration = totalDuration / newSegment.length;

      const updatedSegments: ISegments[] = newSegment.map((segment, idx) => {
        const newSegmentStart = segmentStart + idx * newSegmentDuration;
        const newSegmentEnd =
          idx === newSegment.length - 1
            ? segmentEnd
            : newSegmentStart + newSegmentDuration;

        const words = segment.split(' ');
        const wordDuration = (newSegmentEnd - newSegmentStart) / words.length;
        const wordSegments: IWordSegments[] = words.map((word, i) => {
          const wordSegmentStart = newSegmentStart + i * wordDuration;
          const wordSegmentEnd = wordSegmentStart + wordDuration;

          return {
            timestamp_end: convertSecondsToTimestamp(wordSegmentEnd),
            timestamp_start: convertSecondsToTimestamp(wordSegmentStart),
            confidence: 1.0, // example value
            timestamp_text: word,
            word_segment_idx: i,
          };
        });

        return {
          timestamp_end: convertSecondsToTimestamp(newSegmentEnd),
          timestamp_start: convertSecondsToTimestamp(newSegmentStart),
          segment_idx: idx, // example value
          timestamp_text: segment,
          _id: ObjectID(new Date().getSeconds()).toHexString(),
          words: wordSegments,
        };
      });

      return {
        ...item,
        text: editInfo,
        segments: updatedSegments,
      };
    });

    if (outletContext?.setTranscription) {
      const updatedTranscript = outletContext?.transcription
        ? outletContext?.transcription.map((item, index) => {
            if (index === transcription_segment) {
              return updatedSegment[0];
            }
            return item;
          })
        : [];

      outletContext?.setTranscription(updatedTranscript);

      persistVideoTranscriptIDB(
        processId || '',
        isTranscriptionComplete,
        currentTranscriptPage,
        updatedTranscript,
      );

      // persistVideoData('files', processId || '', {
      //   ...transcodedData,

      //   transcript: updatedTranscript,
      // }).then(() => {
      //   if (processId) {
      //     // updateTranscript({
      //     //   process_id: processId,
      //     //   transcribe_timestamps: [updatedSegment[0]],
      //     // });
      //   }
      // });
    }
  };

  const handleKeyEvent = async (
    event: React.KeyboardEvent<HTMLParagraphElement>,
  ) => {
    if (event.key === 'Enter') {
      handleSubmit();
      // event.preventDefault();
    }
  };

  const handleEditMode = () => {
    setIsVideoPlaying(false);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: false,
    // });
  };

  const handleOnInputChange = (e: any) => {
    const value = e.currentTarget.innerText
      .replace(/\n/g, '')
      .replace(/^\s+/, '');

    setEditInfo(value);
  };

  return (
    <div
      className={cn(
        'pb-4 flex items-start px-5 bg-input-and-foreground-main/0 min-w-0',
        selectedLanguageValue && 'w-[100%]',
        isInCurrentChapter && 'bg-card-main',
      )}
    >
      <div className={cn('bg-red-500/0 w-full flex gap-4')}>
        <p
          className={cn(
            'font-semibold text-[0.938rem] text-text-paragraph bg-home-card px-2 h-fit rounded-full mt-1 flex items-center justify-center cursor-pointer',
            isInCurrentChapter && 'bg-primary-500 text-white',
          )}
          onClick={() => moveCurrentTime(timestamp_start)}
        >
          {currentChapterIndex}
        </p>

        <div>
          {/* <div
            className={cn(
              'font-normal text-[0.938rem] leading-[1.75rem] bg-blue-500/0 w-full break-words isolate relative pr-4',
              isInCurrentChapter && !isHighlightedText && 'font-semibold',
            )}
          >
            {chapterWords.length > 0 ? (
              renderTranscription(chapterWords)
            ) : (
              <span>No words available for this chapter.</span>
            )}

            {isInCurrentChapter && (
              <motion.span
                ref={animationRef}
                // animate={motionStyle}
                className={cn(
                  'absolute bg-red-500 -z-10 h-8 transition-all ease-out duration-300 shadow-sm',
                )}
              />
            )}
          </div> */}
          <p
            className={cn(
              'font-normal text-[0.938rem] leading-[1.75rem] bg-blue-500/0 w-full break-words isolate relative text-text-paragraph',
              isInCurrentChapter && !isHighlightedText && 'font-semibold',
            )}
            // onClick={() => {
            //   setIsEditing(true);
            //   setEditInfo(timestamp_text);
            // }}
            onBlur={handleSubmit}
            onKeyDown={handleKeyEvent}
            // style={{ wordSpacing: '-2rem' }}
          >
            {!isEditing ? (
              getGroupTranscription()
            ) : (
              <ContentEditable
                id="editable-transcript"
                className="outline-none min-h-[2rem]"
                html={editInfo}
                onChange={handleOnInputChange}
                onKeyDown={handleEditMode}
              />
            )}

            {isInCurrentChapter && (
              <motion.span
                ref={animationRef}
                // animate={motionStyle}
                className={cn(
                  'absolute bg-red-500 -z-10 h-8 transition-all ease-out duration-300 shadow-sm',
                )}
              />
            )}
          </p>

          <div className={cn('flex items-center mt-4 gap-2 bg-red-400/0')}>
            <ArrowLeftTriangle className="w-3 text-text-paragraph" />
            <p className={cn('text-[0.75rem] text-text-paragraph')}>
              {timestamp_end}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleTranscriptChapter;

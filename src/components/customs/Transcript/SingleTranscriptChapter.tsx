/* eslint-disable consistent-return */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { useTheme } from '@/components/ui/theme-provider';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import { useChapterStatus } from '@/hooks/useChapterStatus';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import { persistVideoTranscriptIDB } from '@/lib/helpers/localforagehelper';
import { splitTextByCPL } from '@/lib/helpers/splitTextByCpl';
import {
  confidenceColor,
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useChapterStore } from '@/zustand/stores/chapterStore';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import {
  transcribeStore,
  TranscriptWordProps,
} from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  ISegments,
  IWordSegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import ObjectID from 'bson-objectid';
import { motion } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import { useSearchParams } from 'react-router-dom';
import VideoHighlightedChapter from './VideoHighlightedChapter';

interface SingleTranscriptProps {
  chapterId: number;
  chapterWords: TranscriptWordProps[];
}

/**
 * Renders a single transcript chapter.
 * @param {number} chapterId - The ID of the chapter.
 * @param {TranscriptWordProps[]} chapterWords - The words to be displayed in the chapter.
 */
const SingleTranscriptChapter = ({
  chapterId,
  chapterWords = [],
}: SingleTranscriptProps) => {
  const { selectedLanguageValue } = useTranslatedStore([
    'selectedLanguageValue',
  ]);
  const { isHighlightedText, isWordConfidenceOn, selectedHighlightOption } =
    transcribeStore([
      'isHighlightedText',
      'isWordConfidenceOn',
      'selectedHighlightOption',
    ]);
  const { activeChapter, chapter } = useChapterStore([
    'activeChapter',
    'chapter',
  ]);
  const { setIsVideoPlaying, videoCurrentTime } = videoPlayerStore([
    'setIsVideoPlaying',
    'videoCurrentTime',
  ]);
  const {
    isTranscriptionComplete,
    currentTranscriptPage,
    transcription,
    setTranscription,
  } = useVideoStore([
    'isTranscriptionComplete',
    'currentTranscriptPage',
    'transcription',
    'setTranscription',
  ]);

  const { searchQuery, currentHighlightIndex, highlightPositions, getRegex } =
    useHighlightSearch('original');
  const { setCurrentHighlightIndex } = useHighlightSearchStore([
    'setCurrentHighlightIndex',
  ]);
  const { jumpTime } = useMoveTime();
  const { theme } = useTheme();
  const { getActiveWordSegment } = useActiveKeyWord();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const { timestamp_end, timestamp_start } = chapter.chapterize[chapterId];
  const animationRef = useRef<HTMLSpanElement | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState('');
  const [motionStyle, setMotionStyle] = useState({
    width: 10,
    left: 0,
    top: 0,
    height: 25,
  });

  const wordsParentRef = useRef<HTMLDivElement | null>(null);

  const { isInCurrentChapter, currentChapterIndex } = useChapterStatus(
    timestamp_start,
    timestamp_end,
    chapter.chapterize,
    activeChapter,
  );

  const activeWordKey: any = useMemo(() => {
    if (chapterWords && chapterWords.length > 0) {
      return getActiveWordSegment({
        time: videoCurrentTime,
        wordSegments: chapterWords,
        isPrev: true,
      });
    }
    return null;
  }, [videoCurrentTime, chapterWords, getActiveWordSegment]);

  const highlightText = (text: string, wordIndex: number) => {
    if (!searchQuery.trim()) return text;

    const regex = getRegex(searchQuery);
    const parts = text.split(regex);

    const highlightInfosForWord = highlightPositions.filter(
      (pos) => pos.timestamp_start === chapterWords[wordIndex]?.timestamp_start,
    );

    let matchIndexInWord = 0;

    return parts.map((part, index) => {
      if (regex.test(part)) {
        const highlightInfo = highlightInfosForWord[matchIndexInWord];
        matchIndexInWord++;

        return (
          <span
            key={`highlight-${chapterId}-${wordIndex}-${index}`}
            className={cn(
              'highlight',
              highlightInfo &&
                currentHighlightIndex === highlightInfo.globalIndex &&
                'active',
            )}
            data-highlight-index={highlightInfo?.globalIndex}
            data-highlight-type="original"
            data-chapter-id={chapterId}
            onClick={() =>
              highlightInfo &&
              setCurrentHighlightIndex('original', highlightInfo.globalIndex)
            }
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const getGroupTranscription = () => {
    const start = timestampToSeconds(timestamp_start);
    const end = timestampToSeconds(timestamp_end);

    const wordsWithinTimestamp = chapterWords?.filter(
      (word) =>
        timestampToSeconds(word.timestamp_start) >= start &&
        timestampToSeconds(word.timestamp_end) <= end,
    );

    if (!wordsWithinTimestamp || wordsWithinTimestamp.length === 0) return null;

    // Group words into paragraphs: max 10 sentences
    const paragraphs: Array<{
      words: typeof wordsWithinTimestamp;
      originalIndices: number[];
    }> = [];
    let currentParagraph: typeof wordsWithinTimestamp = [];
    let currentOriginalIndices: number[] = [];
    let sentenceCount = 0;

    wordsWithinTimestamp.forEach((word, originalIndex) => {
      currentParagraph.push(word);
      currentOriginalIndices.push(originalIndex);

      if (/[.!?]+$/.test(word.timestamp_text.trim())) {
        sentenceCount++;
      }

      if (sentenceCount === 10) {
        paragraphs.push({
          words: currentParagraph,
          originalIndices: currentOriginalIndices,
        });
        currentParagraph = [];
        currentOriginalIndices = [];
        sentenceCount = 0;
      }
    });

    // Push remaining words into last paragraph
    if (currentParagraph.length > 0) {
      paragraphs.push({
        words: currentParagraph,
        originalIndices: currentOriginalIndices,
      });
    }

    const sentences = wordsWithinTimestamp
      .map((word) => word.timestamp_text)
      .join(' ');

    return (
      <>
        {paragraphs.map((paragraph, paraIndex) => (
          <p key={`paragraph-${paraIndex}`} className="mb-4">
            {paragraph.words.map((textData, index) => {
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

              const isHighlightedForOption1 =
                selectedHighlightOption === 'option1' &&
                isInCurrentChapter &&
                isActiveWord &&
                textDataTimestampStart >= start &&
                textDataTimestampEnd <= end;

              const isHighlightedForOption3 =
                selectedHighlightOption === 'option3' &&
                activeWordKey?.timestamp_start! >= textData.timestamp_start &&
                textDataTimestampStart >= start &&
                textDataTimestampEnd <= end;

              const WordWrapper = isInCurrentChapter ? 'p' : 'span';

              return (
                <WordWrapper
                  key={`chapter-word-${paraIndex}-${index}-${textData.word_segment_idx}`}
                  className={cn(
                    'inline-flex min-w-0 items-center justify-center break-words',
                    isInCurrentChapter && 'px-[1px]',
                    !isInCurrentChapter && 'px-[1px]',
                    isHighlightedForOption3 && 'bg-[#E05044] text-white',
                  )}
                >
                  <span className=""> </span>
                  <span
                    id={`text-id-${textData?.timestamp_start}`}
                    className={cn(
                      'relative z-10 cursor-pointer rounded-[4px] px-[1px]',
                      isInCurrentChapter &&
                        'ml-1 inline-flex h-[1.2rem] items-center justify-center break-words',
                      !isInCurrentChapter && 'rounded-[2px]',
                      'hover:bg-accent-main hover:text-white',
                      isHighlightedText &&
                        isInCurrentChapter &&
                        activeWordKey?.timestamp_start ===
                          textData?.timestamp_start &&
                        activeWordKey?.timestamp_text ===
                          textData?.timestamp_text &&
                        'bg-[#E05044] text-white',
                      isHighlightedForOption1 && 'bg-[#E05044] text-white',
                      isWordConfidenceOn &&
                        !isHighlightedForOption3 &&
                        confidenceColor(
                          textData?.confidence || 100,
                          theme,
                          false,
                        ),
                    )}
                    onClick={() => {
                      setEditInfo(sentences);
                      jumpTime({
                        time: timestampToSeconds(textData?.timestamp_start),
                        pauseVideo: true,
                      });
                    }}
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
                </WordWrapper>
              );
            })}
          </p>
        ))}
      </>
    );
  };

  /**
   * Submits the edited transcription segment, updating the transcription context and
   * persisting the changes to the IndexedDB.
   */
  const handleSubmit = async () => {
    setIsEditing(false);

    const transcription_segment = chapterId;

    const getSegment = transcription
      ? transcription.filter((_, index) => index === transcription_segment)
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

    const updatedTranscript = transcription
      ? transcription.map((item, index) => {
          if (index === transcription_segment) {
            return updatedSegment[0];
          }
          return item;
        })
      : [];

    setTranscription(updatedTranscript);

    persistVideoTranscriptIDB(
      processId || '',
      isTranscriptionComplete,
      currentTranscriptPage,
      updatedTranscript,
    );
  };

  const handleKeyEvent = async (
    event: React.KeyboardEvent<HTMLParagraphElement>,
  ) => {
    if (event.key === 'Enter') {
      handleSubmit();
    }
  };

  const handleEditMode = () => {
    setIsVideoPlaying(false);
  };

  const handleOnInputChange = (e: any) => {
    const value = e.currentTarget.innerText
      .replace(/\n/g, '')
      .replace(/^\s+/, '');

    setEditInfo(value);
  };

  // option 2 highlight effect
  useMemo(() => {
    if (selectedHighlightOption === 'option2' && wordsParentRef.current) {
      const start = timestampToSeconds(timestamp_start);
      const end = timestampToSeconds(timestamp_end);

      const wordsWithinTimestamp = chapterWords?.filter(
        (word) =>
          timestampToSeconds(word.timestamp_start) >= start &&
          timestampToSeconds(word.timestamp_end) <= end,
      );

      const activeIndex = wordsWithinTimestamp?.findIndex((item) => {
        const activeTimestampStart = timestampToSeconds(
          activeWordKey?.timestamp_start!,
        );
        const activeTimestampEnd = timestampToSeconds(
          activeWordKey?.timestamp_end!,
        );
        const itemTimestampStart = timestampToSeconds(item.timestamp_start);
        const itemTimestampEnd = timestampToSeconds(item.timestamp_end);

        return (
          activeTimestampStart >= itemTimestampStart &&
          activeTimestampEnd <= itemTimestampEnd
        );
      });

      if (activeIndex !== undefined && activeIndex !== -1) {
        const wordElement = document.getElementById(
          `text-id-${wordsWithinTimestamp?.[activeIndex]?.timestamp_start}`,
        );

        if (wordElement instanceof HTMLElement) {
          setMotionStyle({
            width: wordElement.offsetWidth + 2,
            left: wordElement.offsetLeft,
            top: wordElement.offsetTop,
            height: wordElement.offsetHeight,
          });
        }
      }
    }
  }, [
    activeWordKey,
    selectedHighlightOption,
    chapterWords,
    timestamp_start,
    timestamp_end,
  ]);

  return (
    <div
      className={cn(
        'flex min-w-0 items-start bg-input-and-foreground-main/0 px-5 pb-4',
        selectedLanguageValue && 'w-[100%]',
        isInCurrentChapter && 'bg-card-main',
      )}
    >
      <div className={cn('flex w-full gap-4 bg-red-500/0')}>
        <p
          className={cn(
            'mt-1 flex h-fit cursor-pointer items-center justify-center rounded-full bg-home-card px-2 text-[15px] font-semibold text-text-paragraph',
            isInCurrentChapter && 'bg-primary-500 text-white',
          )}
        >
          {currentChapterIndex}
        </p>

        <div>
          <div
            ref={wordsParentRef}
            className={cn(
              'relative isolate w-full break-words bg-blue-500/0 !text-transcript font-normal text-text-paragraph',
              isInCurrentChapter &&
                !isHighlightedText &&
                (!selectedHighlightOption ||
                  selectedHighlightOption === 'off') &&
                'font-semibold',
            )}
            onBlur={handleSubmit}
            onKeyDown={handleKeyEvent}
          >
            {!isEditing && isInCurrentChapter && (
              <VideoHighlightedChapter
                chapterWords={chapterWords}
                timestamp_start={timestamp_start}
                timestamp_end={timestamp_end}
                activeWordKey={activeWordKey}
                highlightText={highlightText}
                searchQuery={searchQuery}
              />
            )}

            {!isEditing && !isInCurrentChapter && getGroupTranscription()}

            {isEditing && (
              <ContentEditable
                id="editable-transcript"
                className="min-h-[2rem] outline-none"
                html={editInfo}
                onChange={handleOnInputChange}
                onKeyDown={handleEditMode}
              />
            )}

            {isInCurrentChapter && (
              <motion.span
                ref={animationRef}
                className={cn(
                  'absolute -z-10 h-8 bg-red-500 shadow-sm transition-all duration-300 ease-out',
                )}
              />
            )}

            {selectedHighlightOption === 'option2' && isInCurrentChapter && (
              <motion.span
                animate={motionStyle}
                className={cn(
                  'absolute -z-10 rounded-md bg-[#E05044] shadow-sm transition-all duration-100 ease-out',
                )}
              />
            )}
          </div>

          {chapterWords && chapterWords.length > 0 && (
            <div className={cn('mt-4 flex items-center gap-2 bg-red-400/0')}>
              <Icon.ArrowLeftTriangle className="w-3 text-text-paragraph" />
              <p className={cn('text-[0.75rem] text-text-paragraph')}>
                {timestamp_end}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleTranscriptChapter;

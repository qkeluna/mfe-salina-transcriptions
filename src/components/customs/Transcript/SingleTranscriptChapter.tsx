/* eslint-disable consistent-return */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { useTheme } from '@/components/ui/theme-provider';
import { useChapterStatus } from '@/hooks/useChapterStatus';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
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
  const { isHighlightedText, isWordConfidenceOn } = transcribeStore([
    'isHighlightedText',
    'isWordConfidenceOn',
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

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const { timestamp_end, timestamp_start } = chapter.chapterize[chapterId];
  const animationRef = useRef<HTMLSpanElement | null>(null);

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
            {paragraph.words.map((textData, index) => (
              <span
                key={`chapter-word-${paraIndex}-${index}-${textData.word_segment_idx}`}
              >
                <span className=""> </span>
                <span
                  id={`text-id-${textData?.timestamp_start}`}
                  className={cn(
                    'rounded-[2px] px-[1px] cursor-pointer hover:bg-accent-main hover:text-white',
                    isHighlightedText &&
                      activeWordKey?.timestamp_start ===
                        textData?.timestamp_start &&
                      activeWordKey?.timestamp_text ===
                        textData?.timestamp_text &&
                      'text-white bg-[#E05044]',
                    isWordConfidenceOn &&
                      confidenceColor(textData?.confidence || 100, theme),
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
              </span>
            ))}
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
            'font-semibold text-[15px] text-text-paragraph bg-home-card px-2 h-fit rounded-full mt-1 flex items-center justify-center cursor-pointer',
            isInCurrentChapter && 'bg-primary-500 text-white',
          )}
        >
          {currentChapterIndex}
        </p>

        <div>
          <p
            className={cn(
              'font-normal !text-transcript bg-blue-500/0 w-full break-words isolate relative text-text-paragraph',
              isInCurrentChapter && !isHighlightedText && 'font-semibold',
            )}
            onBlur={handleSubmit}
            onKeyDown={handleKeyEvent}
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
                className={cn(
                  'absolute bg-red-500 -z-10 h-8 transition-all ease-out duration-300 shadow-sm',
                )}
              />
            )}
          </p>

          {chapterWords && chapterWords.length > 0 && (
            <div className={cn('flex items-center mt-4 gap-2 bg-red-400/0')}>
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

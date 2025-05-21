/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/naming-convention */
import { useChapterStatus } from '@/hooks/useChapterStatus';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useChapterStore } from '@/zustand/stores/chapterStore';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import {
  TranslatedWord,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';

interface SingleTranscriptTranslatedProps {
  chapterId: number;
  chapterWordsTranslated: TranslatedWord[];
}

/**
 * Renders a single translated transcript chapter.
 *
 * @param {number} chapterId - The ID of the chapter.
 * @param {SentenceTranslate[]} chapterSentences - The sentences to be displayed in the chapter.
 */
const SingleTranslatedTranscriptChapter = ({
  chapterId,
  chapterWordsTranslated,
}: SingleTranscriptTranslatedProps) => {
  const { activeChapter, chapter } = useChapterStore([
    'activeChapter',
    'chapter',
  ]);
  const { timestamp_end, timestamp_start } = chapter.chapterize[chapterId];
  const { isVideoPlaying, setIsVideoPlaying, playerRef, setVideoCurrentTime } =
    videoPlayerStore([
      'isVideoPlaying',
      'setIsVideoPlaying',
      'playerRef',
      'setVideoCurrentTime',
    ]);
  const { isTranslatingTranscript } = useTranslatedStore([
    'isTranslatingTranscript',
  ]);
  const { jumpTime } = useMoveTime();

  const { isInCurrentChapter, currentChapterIndex } = useChapterStatus(
    timestamp_start,
    timestamp_end,
    chapter.chapterize,
    activeChapter,
  );

  const { searchQuery, currentHighlightIndex, highlightPositions, getRegex } =
    useHighlightSearch('translated');
  const { setCurrentHighlightIndex } = useHighlightSearchStore([
    'setCurrentHighlightIndex',
  ]);

  const highlightText = (text: string, wordIndex: number) => {
    if (!searchQuery.trim()) return text;

    const regex = getRegex(searchQuery);
    const parts = text.split(regex);

    const highlightInfosForWord = highlightPositions.filter(
      (pos) =>
        pos.timestamp_start ===
        chapterWordsTranslated[wordIndex]?.timestamp_start,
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
            data-highlight-type="translated"
            data-chapter-id={chapterId}
            onClick={() =>
              highlightInfo &&
              setCurrentHighlightIndex('translated', highlightInfo.globalIndex)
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

    const wordsWithinTimestamp = chapterWordsTranslated?.filter(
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

    // Push remaining words into paragraph
    if (currentParagraph.length > 0) {
      paragraphs.push({
        words: currentParagraph,
        originalIndices: currentOriginalIndices,
      });
    }

    return (
      <>
        {paragraphs.map((paragraph, paraIndex) => (
          <p key={`paragraph-${paraIndex}`} className="mb-4">
            {paragraph.words.map((textData, index) => (
              <span
                key={`chapter-word-${paraIndex}-${index}-${textData.word_id}`}
              >
                <span className=""> </span>
                <span
                  id={`text-id-${textData?.timestamp_start}`}
                  className={cn(
                    'rounded-[2px] px-[1px] cursor-pointer hover:bg-accent-main hover:text-white',
                  )}
                  onClick={() => {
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
                    : textData.timestamp_text?.trim() || ''}
                </span>
              </span>
            ))}
          </p>
        ))}
      </>
    );
  };

  if (isTranslatingTranscript) {
    return (
      <div
        className={cn(
          'w-[90%] mx-auto mt-4 space-y-[1.5rem] bg-red-500/0 h-[10rem]',
        )}
      >
        <LearnComponentSkeleton
          skeletonNumber={5}
          parentClassName="p-0 flex flex-col gap-4"
          skeletonClassName="mt-0 w-full"
        />
      </div>
    );
  }

  const moveCurrentTime = (timestamp: string) => {
    const time = timestampToSeconds(timestamp) + 0.01;
    let fixedTime = Number(time.toFixed(2));

    if (fixedTime < 1) {
      fixedTime = 1;
    }

    playerRef.current?.seekTo(fixedTime);
    setVideoCurrentTime(fixedTime);
    setIsVideoPlaying(isVideoPlaying);
  };

  return (
    <div
      className={cn(
        'flex px-5 items-start gap-4 min-w-0 bg-input-and-foreground-main',
        isInCurrentChapter && !isTranslatingTranscript && 'bg-card-main',
      )}
    >
      <p
        className={cn(
          'font-semibold text-[0.938rem] text-text-paragraph bg-home-card px-2 h-fit rounded-full mt-1 flex items-center justify-center cursor-pointer',
          isInCurrentChapter && 'bg-primary-500 text-white',
          isTranslatingTranscript && 'hidden',
        )}
        onClick={() => moveCurrentTime(timestamp_start)}
      >
        {currentChapterIndex}
      </p>

      {chapterWordsTranslated && chapterWordsTranslated.length > 0 ? (
        <p className="!text-transcript w-full break-words bg-red-500/0 text-text-paragraph">
          {getGroupTranscription()}
        </p>
      ) : (
        <div className={cn('w-[90%] mx-auto my-2 bg-red-500/0 h-fit')}>
          <LearnComponentSkeleton
            skeletonNumber={2}
            parentClassName="p-0 flex flex-col gap-4"
            skeletonClassName="mt-0 w-full"
          />
        </div>
      )}
    </div>
  );
};

export default SingleTranslatedTranscriptChapter;

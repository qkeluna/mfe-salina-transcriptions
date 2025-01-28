/* eslint-disable no-plusplus */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/naming-convention */
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  SentenceTranslate,
  useChapterStore,
} from '@/zustand/stores/chapterStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useChapterStatus } from '@/hooks/useChapterStatus';
import { cn } from '@/lib/utils';
import { textAreaValue, timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';

interface SingleTranscriptTranslatedProps {
  chapterId: number;
  chapterSentences: SentenceTranslate[];
}

/**
 * Renders a single translated transcript chapter.
 *
 * @param {number} chapterId - The ID of the chapter.
 * @param {SentenceTranslate[]} chapterSentences - The sentences to be displayed in the chapter.
 */
const SingleTranslatedTranscriptChapter = ({
  chapterId,
  chapterSentences,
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

  const splitSentence = (
    sentencesArr: SentenceTranslate[],
    sentencesPerChunk: number,
  ) => {
    const sentenceRegex = /[^.!?。！？]+[.!?。！？]?/g;

    const sentences =
      sentencesArr
        .map((st) => st)
        .join(' ')
        .match(sentenceRegex) || [];

    const chunks = [];
    for (let i = 0; i < sentences.length; i += sentencesPerChunk) {
      chunks.push(sentences.slice(i, i + sentencesPerChunk));
    }

    return chunks;
  };

  const highlightText = (text: string, wordIndex: number) => {
    if (!searchQuery.trim()) return text;

    const regex = getRegex(searchQuery);
    const parts = text.split(regex);

    const highlightInfosForWord = highlightPositions.filter(
      (pos) => pos.chapterId === String(chapterId),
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

  const renderTranscription = (sentencesArr: SentenceTranslate[]) => {
    const chunks = splitSentence(sentencesArr, 4);

    return chunks.map((chunk, chunkIndex) => (
      <div key={`chunk-${chunkIndex}`} className="mb-4">
        {chunk.map((word, wordIndex) => (
          <span key={`${wordIndex}`}>
            {searchQuery
              ? highlightText(textAreaValue(word), wordIndex)
              : textAreaValue(word)}
          </span>
        ))}
      </div>
    ));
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

      {chapterSentences && chapterSentences.length > 0 ? (
        <p className="text-[0.938rem] leading-[1.75rem] w-full break-words bg-red-500/0 text-text-paragraph">
          {renderTranscription(chapterSentences)}
        </p>
      ) : (
        <p className="text-[0.938rem] leading-[1.75rem] w-full break-words bg-red-500/0 text-text-paragraph">
          No words available for this chapter.
        </p>
      )}
    </div>
  );
};

export default SingleTranslatedTranscriptChapter;

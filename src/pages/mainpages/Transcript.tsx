/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-underscore-dangle */
import LearnComponentSkeleton from '@/components/customs/Skeletons/LearnComponentSkeleton';
import SingleTranscript from '@/components/customs/Transcript/SingleTranscript';
import SingleTranscriptChapter from '@/components/customs/Transcript/SingleTranscriptChapter';
import SingleTranslatedTranscript from '@/components/customs/Transcript/SingleTranslatedTranscript';
import SingleTranslatedTranscriptChapter from '@/components/customs/Transcript/SingleTranslatedTranscriptChapter';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import {
  TranscribeWord,
  TranscriptByParagraphs,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import {
  ChapterWords,
  ChapterWordsTranslated,
  useChapterStore,
} from '@/zustand/stores/chapterStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import {
  TranslatedData,
  TranslatedWord,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

interface Props {
  className?: string;
  type?: 'original' | 'translated';
}

/**
 * This component displays the transcript of a video, including both original and translated captions.
 * It handles chapter segmentation, active caption highlighting based on video playback time, and manages
 * the fetching and rendering of transcript data.
 */
const Transcript = ({ className = '', type = 'original' }: Props) => {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const { translationTargetLanguage, hideTranslatedData, showTranslatedData } =
    useTranslatedStore([
      'translationTargetLanguage',
      'hideTranslatedData',
      'showTranslatedData',
    ]);

  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const isInChapter = pathname.includes('chapter');

  const { processStatus } = transcribeStore(['processStatus']);
  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);
  const { chapter } = useChapterStore(['chapter']);

  const { scanTextForHighlights, searchQuery, isMatchCase } =
    useHighlightSearch(type);

  const [chapterWords, setChapterWords] = useState<ChapterWords>({});
  const [chapterWordsTranslated, setChapterWordsTranslated] =
    useState<ChapterWordsTranslated>({});

  const active: any = useMemo(() => {
    if (isInChapter) {
      const activeChapter: any = chapter.chapterize.find(
        ({ timestamp_end, timestamp_start }) =>
          isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
      );
      return activeChapter?.timestamp_start;
    }
    const item: any = transcriptByParagraphs?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );
    return item?.timestamp_start;
  }, [videoCurrentTime, isInChapter]);

  /**
   * Retrieves words from the transcript based on chapter timestamps.
   *
   * @returns {ChapterWords} An object mapping chapter IDs to arrays of words
   *                         found within the corresponding chapter timestamps.
   */
  const getChapterWords = (): ChapterWords => {
    const newChapterWords: ChapterWords = {};

    if (!transcriptByParagraphs) {
      return newChapterWords;
    }

    chapter.chapterize.forEach((chapterItem) => {
      const start = timestampToSeconds(chapterItem.timestamp_start);
      const end = timestampToSeconds(chapterItem.timestamp_end);

      const uniqueWordsSet = new Set<string>();

      const wordsInChapter = transcriptByParagraphs.flatMap(
        (paragraph: TranscriptByParagraphs) => {
          if (!paragraph || !paragraph.words) return [];

          return paragraph.words.filter((word: TranscribeWord) => {
            const wordStart = timestampToSeconds(word.timestamp_start);
            const wordEnd = timestampToSeconds(word.timestamp_end);

            if (wordStart >= start && wordEnd <= end) {
              const uniqueKey = `${word.timestamp_start}-${word.timestamp_end}`;

              if (!uniqueWordsSet.has(uniqueKey)) {
                uniqueWordsSet.add(uniqueKey);
                return true;
              }
            }
            return false;
          });
        },
      );

      newChapterWords[chapterItem.id] = wordsInChapter;
    });

    return newChapterWords;
  };

  /**
   * Extracts translated sentences from caption data based on chapter timestamps.
   *
   * @returns {ChapterSentenceTranslate} An object mapping chapter IDs to arrays of
   *                                     translated sentences found within the
   *                                     corresponding chapter timestamps.
   */
  const getTranslatedWords = (): ChapterWordsTranslated => {
    const newChapterWordsTranslated: ChapterWordsTranslated = {};

    if (!showTranslatedData) {
      return newChapterWordsTranslated;
    }

    chapter.chapterize.forEach((chapterItem) => {
      const start = timestampToSeconds(chapterItem.timestamp_start);
      const end = timestampToSeconds(chapterItem.timestamp_end);

      const uniqueWordsSet = new Set<string>();

      const wordsInChapter = showTranslatedData.flatMap(
        (paragraph: TranslatedData) => {
          if (!paragraph || !paragraph.words) return [];

          return paragraph.words.filter((word: TranslatedWord) => {
            const wordStart = timestampToSeconds(word.timestamp_start);
            const wordEnd = timestampToSeconds(word.timestamp_end);

            if (wordStart >= start && wordEnd <= end) {
              const uniqueKey = `${word.timestamp_start}-${word.timestamp_end}`;

              if (!uniqueWordsSet.has(uniqueKey)) {
                uniqueWordsSet.add(uniqueKey);
                return true;
              }
            }
            return false;
          });
        },
      );

      newChapterWordsTranslated[chapterItem.id] = wordsInChapter;
    });

    return newChapterWordsTranslated;
  };

  useEffect(() => {
    if (!transcriptByParagraphs && !isInChapter) return;

    setChapterWords(getChapterWords());
    setChapterWordsTranslated(getTranslatedWords());
  }, [transcriptByParagraphs, showTranslatedData, chapter, processStatus]);

  useEffect(() => {
    if (
      transcriptByParagraphs &&
      searchQuery &&
      isInChapter &&
      hideTranslatedData
    ) {
      const allWords = chapter.chapterize.flatMap((chapterItem) => {
        const wordsInChapter = chapterWords[chapterItem.id] || [];

        return wordsInChapter.map((word) => ({
          timestamp_text: word.timestamp_text,
          word: word.timestamp_text,
          segment_idx: word.word_segment_idx,
          timestamp_start: word.timestamp_start,
          transcription_segment: chapterItem.id,
          _id: word._id,
        }));
      });

      if (allWords.length > 0) {
        scanTextForHighlights(allWords, searchQuery, 'segment_idx');
      }
    }
  }, [
    transcriptByParagraphs,
    searchQuery,
    isInChapter,
    chapter.chapterize,
    chapterWords,
    hideTranslatedData,
    isMatchCase,
  ]);

  useEffect(() => {
    if (
      showTranslatedData &&
      searchQuery &&
      isInChapter &&
      !hideTranslatedData
    ) {
      const allWords = chapter.chapterize.flatMap((chapterItem) => {
        const wordsInChapter = chapterWordsTranslated[chapterItem.id] || [];

        return wordsInChapter.map((word) => ({
          timestamp_text: word.timestamp_text,
          word: word.timestamp_text,
          segment_idx: word._id,
          timestamp_start: word.timestamp_start,
          transcription_segment: chapterItem.id,
          chapterId: chapterItem.id,
          _id: word._id,
        }));
      });

      if (allWords.length > 0) {
        scanTextForHighlights(allWords, searchQuery, 'segment_idx');
      }
    }
  }, [
    showTranslatedData,
    searchQuery,
    isInChapter,
    chapter.chapterize,
    chapterWordsTranslated,
    hideTranslatedData,
    isMatchCase,
  ]);

  useEffect(() => {
    if (active) {
      const element = document.getElementById(active);

      if (element && transcriptRef.current !== null) {
        const overflowElement = transcriptRef.current.parentElement;
        const half = (overflowElement?.clientHeight || 0) / 2;
        overflowElement?.scrollTo({
          top: element.offsetTop - half + 180,
          behavior: 'smooth',
        });
      }
    }
  }, [active, transcriptRef.current]);

  if (
    processStatus?.statusInPercentage !== '' ||
    (isInChapter && !chapter.isDone && chapter.chapterize.length === 0)
  ) {
    return (
      <div
        className={cn(
          'mx-auto mt-2 h-[10rem] w-[75%] space-y-[1.5rem] bg-red-500/0',
          isInChapter && 'w-[90%]',
        )}
      >
        {Array.from({ length: 3 }).map((_, idx) => {
          return (
            <LearnComponentSkeleton
              key={`learn-transcript-key-${Math.random() + idx}`}
              skeletonNumber={5}
              parentClassName="p-0 flex flex-col gap-2"
              skeletonClassName="mt-0 w-full"
            />
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'h-[75%] bg-red-400/0',
        makewithairoute && 'h-full',
        isInChapter && 'h-[97%]',
        className,
      )}
    >
      <div
        className={cn(
          'h-[100%] pb-4',
          (makewithairoute || isInChapter) && 'scrollbar',
        )}
      >
        <div
          ref={transcriptRef}
          className={cn(
            'mx-auto w-[75%] bg-red-500/0',
            translationTargetLanguage.label &&
              !hideTranslatedData &&
              'mx-0 w-[100%] bg-red-500/0',
            (makewithairoute || isInChapter) && 'w-[100%]',
          )}
        >
          {isInChapter && (chapterWords || chapterWordsTranslated)
            ? chapter.chapterize.map((chapterItem) => {
                const chapterId = chapterItem.id;
                const wordsForChapter = chapterWords[chapterId];
                const wordsTranslatedForChapter =
                  chapterWordsTranslated[chapterId];

                return (
                  <div
                    key={`chapter-item-key-${chapterId}`}
                    id={chapterItem.timestamp_start}
                    className="grid bg-red-500/0 pb-3 pt-1"
                  >
                    {!hideTranslatedData ? null : (
                      <SingleTranscriptChapter
                        key={`transcript-key-${chapterId}`}
                        chapterId={chapterId}
                        chapterWords={wordsForChapter}
                      />
                    )}

                    {translationTargetLanguage.label && !hideTranslatedData && (
                      <SingleTranslatedTranscriptChapter
                        key={`transcript-translated-key-${chapterId}`}
                        chapterId={chapterId}
                        chapterWordsTranslated={wordsTranslatedForChapter}
                      />
                    )}
                  </div>
                );
              })
            : transcriptByParagraphs?.map((item: any) => (
                <div
                  key={`transcript-key-${item.segment_idx}`}
                  id={item.timestamp_start}
                  className={cn(
                    'grid bg-red-500/0',
                    translationTargetLanguage.label &&
                      !hideTranslatedData &&
                      !makewithairoute &&
                      !isInChapter &&
                      'grid-cols-2',
                  )}
                >
                  {(makewithairoute || isInChapter) &&
                  !hideTranslatedData ? null : (
                    <SingleTranscript data={item} active={active} />
                  )}

                  {translationTargetLanguage.label && !hideTranslatedData && (
                    <SingleTranslatedTranscript data={item} />
                  )}
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};

export default Transcript;

/* eslint-disable react/no-array-index-key */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import SingleChapter from '@/components/customs/Chapter/SingleChapter';
import Grid from '@/components/customs/Wrappers/Grid';
import { cn } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useChapterServices } from '@/dataServices/salina/chaptersService';
import {
  ChapterItemType,
  useChapterStore,
} from '@/zustand/stores/chapterStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { useSearchParams } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
import { errorLang } from '@/lib/lang/errorLang';
import { BEBOT } from '@/shared/endpoints/endpoints';
import ChapterSkeleton from '@/components/customs/Skeletons/ChapterSkeleton';
import { useTheme } from '@/components/ui/theme-provider';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChapterData } from '@/hooks/useChapterData';
import newTokenService from '@/dataServices/auth/newToken';
import LanguageDropdownButton from '@/components/customs/Translate/LanguageDropdownButton';
import Bugsnag from '@bugsnag/js';
import { createXHRError } from '@/lib/lang/xhrErrors';
import ExpandableSearchBar from '@/components/customs/Transcription/ExpandableSearchBar';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import Transcript from './Transcript';

/**
 * This component handles the display and management of video chapters, fetching chapter data,
 * processing and rendering individual chapters, and integrating with the video player state.
 */
const Chapter = () => {
  const { user, salinaToken, setSalinaToken } = useAuthStore();
  const { getNewToken } = newTokenService();
  const { showTimeline } = useTimelineStore(['showTimeline']);
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const xhr = new XMLHttpRequest();
  const [allChapters, setAllChapters] = useState<ChapterItemType[]>([]);

  const { translationTargetLanguage, hideTranslatedData } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
  ]);
  const { transcriptDetails } = transcribeStore(['transcriptDetails']);
  const { videoCurrentTime, setShowPip } = videoPlayerStore([
    'videoCurrentTime',
    'setShowPip',
  ]);
  const { splitChapters } = useChapterServices();
  const { isLoading, isChapterAvailable, isChaptersTabDisabled, chaptersData } =
    useChapterData(processId);
  const {
    chapter,
    setChapter,
    activeChapter,
    setActiveChapter,
    isGenerating,
    setIsGenerating,
  } = useChapterStore([
    'chapter',
    'activeChapter',
    'isGenerating',
    'setIsGenerating',
    'setActiveChapter',
    'setChapter',
  ]);
  const { toast } = useToast();
  const { theme } = useTheme();

  const chapterListRef = useRef<HTMLDivElement | null>(null);
  const [isProcessingComplete, setIsProcessingComplete] = useState(false);

  const active: any = useMemo(() => {
    const item = chapter.chapterize?.find(
      ({ timestamp_end, timestamp_start }) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );
    return item || null;
  }, [videoCurrentTime]);

  /**
   * Handles the progress of chapter generation by processing incoming data,
   * cleaning it, and updating the chapter state with the newly created chapters.
   *
   * @param {string[]} data - An array of strings representing the raw chapter data.
   */
  const handleOnProgress = (data: string[]) => {
    if (!data || data.length === 0) {
      return;
    }

    const cleanText = data.map((item) =>
      item
        .replace(`"content": "`, '')
        .replace(/"$/, '')
        .replace('{', '')
        .replace('}', '')
        .replace('\\"', '"')
        .replace('\\n\\n', '\n\n')
        .replace('\\n', '\n')
        .replace('\\u', ''),
    );

    const joinText = cleanText
      .join('')
      .replace(/"$/, '')
      .replace(
        /"data": \[\], "message": "Streaming has successfully generated", "success": true/,
        '',
      );

    const chapterSections = joinText.split(/(?=###)/);

    const chapters = chapterSections.map((item, index) => {
      const cleanItem = item.replace(/^###\s*/, '');

      const [title, ...rest] = cleanItem.split('\n');
      const content = rest.join('\n');

      const timestampMatch = content.match(/(\d+(?:\.\d+)?-\d+(?:\.\d+)?)$/);
      const timestamp = timestampMatch ? timestampMatch[1] : '';

      const chapterText = content
        .replace(/(\d+(?:\.\d+)?-\d+(?:\.\d+)?)$/, '')
        .trim();

      return splitChapters(index, `${title}\n\n${chapterText}`, timestamp);
    });

    const combinedChapters = chapters.flat();
    setChapter({
      chapterize: combinedChapters,
      processID: processId!,
      isDone: true,
    });
    setAllChapters(combinedChapters);
  };

  const resetState = () => {
    setAllChapters([]);
    setIsGenerating(false);
    setIsProcessingComplete(false);
  };

  /** Sends a request to generate new chapters and handles the response. */
  const handleQuery = async () => {
    setAllChapters([]);
    setIsProcessingComplete(false);
    setIsGenerating(true);

    xhr.open('POST', BEBOT.UTILS.CHAPTERS);
    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = 300000;

    xhr.onerror = () => {
      const error = createXHRError(xhr, BEBOT.UTILS.CHAPTERS);
      resetState();

      Bugsnag.notify(error);
      window.location.reload();
    };
    xhr.ontimeout = () => {
      resetState();
    };
    xhr.onprogress = async () => {
      if (xhr.status === 401) {
        const token = await getNewToken();

        setSalinaToken({
          access_token: token.access_token,
          refresh_token: token.refresh_token,
        });

        xhr.setRequestHeader('Authorization', `Bearer ${token.access_token}`);
        xhr.setRequestHeader('Content-Type', 'application/json');
        handleQuery();

        return;
      }

      if (xhr.status >= 400) {
        const parse: { message: string; data: []; success: boolean } =
          JSON.parse(xhr.responseText);

        if (parse.message.includes('processing')) {
          toast({
            variant: 'default',
            title: 'Processing in Progress',
            description:
              'Chapterization is currently in progress for this record. Please wait until it is completed.',
            duration: 4000,
          });
          return;
        }

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || parse.message || errorLang.tryAgain,
          duration: 4000,
        });

        // resetState();
        setIsGenerating(true);
        return;
      }

      if (xhr.status >= 500) {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || errorLang.tryAgain,
          duration: 4000,
        });

        resetState();
        return;
      }

      const splitText = xhr.responseText.split('}{');
      handleOnProgress(splitText);
    };

    xhr.onload = () => {
      if (xhr.status === 200) {
        setIsGenerating(false);
        setIsProcessingComplete(true);
      }
    };

    const requestData = {
      transcribed_id: processId,
      user_id: user._id,
    };

    xhr.send(JSON.stringify(requestData));
  };

  const fetchData = async () => {
    if (isChaptersTabDisabled) {
      return;
    }

    if (!isChapterAvailable && !isGenerating) {
      handleQuery();
    } else if (chaptersData && chaptersData.data?.chapterization_status) {
      const processedChapters = chaptersData.data.chapterization.map(
        (chap, index) => {
          return splitChapters(index, chap.chapter, chap.timestamp);
        },
      );

      const combinedChapters = processedChapters.flat();
      setChapter({
        chapterize: combinedChapters,
        processID: processId!,
        isDone: true,
      });
      setAllChapters(combinedChapters);
    }
  };

  useEffect(() => {
    if (active?.timestamp_start) {
      setActiveChapter(active);
      const updatedChapters = chapter.chapterize.map((chap) =>
        chap === active
          ? { ...chap, isActive: true }
          : { ...chap, isActive: false },
      );
      setChapter({ ...chapter, chapterize: updatedChapters });

      const element = document.getElementById(
        `chap-${active?.timestamp_start}`,
      );

      if (element && chapterListRef.current !== null) {
        const overflowElement = chapterListRef.current;
        const half = (overflowElement?.clientHeight || 0) / 2;
        overflowElement?.scrollTo({
          top: element.offsetTop - half + 180,
          behavior: 'smooth',
        });
      }
    } else {
      setActiveChapter(null);
    }
  }, [active?.timestamp_start, chapterListRef.current]);

  useEffect(() => {
    if (!processId) return;

    if (chapter.processID === processId && chapter.chapterize.length > 0) {
      setAllChapters(chapter.chapterize);
      return;
    }

    if (!isGenerating && !isProcessingComplete && !isLoading) {
      fetchData();
    }

    setShowPip(false);
  }, [
    processId,
    isGenerating,
    isProcessingComplete,
    isLoading,
    isChapterAvailable,
    chaptersData,
  ]);

  return (
    <div
      className={cn(
        'h-[calc(100vh-48px)] bg-red-300/0 pb-7 overflow-hidden',
        showTimeline && 'h-[calc(100vh-11rem)]',
      )}
    >
      <Grid colsStart={2} className="h-full">
        <div className={cn('space-y-10 mt-[90px] min-w-0 overflow-hidden')}>
          {isGenerating ? (
            Array.from({ length: 3 }).map((_, idx) => {
              return (
                <ChapterSkeleton
                  key={`chapter-skeleton-key-${Math.random() + idx}`}
                />
              );
            })
          ) : (
            <div
              ref={chapterListRef}
              className="space-y-8 min-w-0 overflow-y-auto scrollbar h-full pb-24 px-4"
            >
              {allChapters.map((chap, index) => (
                <div
                  id={`chap-${chap.timestamp_start}`}
                  key={`chap-${index}-${chap.timestamp_start}`}
                >
                  <SingleChapter
                    key={`single-chap-${index}`}
                    processId={processId!}
                    chapterNumber={index + 1}
                    title={chap.title}
                    summary={chap.summary}
                    timestamp_start={chap.timestamp_start}
                    timestamp_end={chap.timestamp_end}
                    nextTimeStart={
                      index + 1 < allChapters.length
                        ? allChapters[index + 1].timestamp_start
                        : allChapters[allChapters.length - 1].timestamp_start
                    }
                    previousTimeEnd={
                      index > 0 ? allChapters[index - 1].timestamp_end : '0'
                    }
                    active={activeChapter}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className={cn(
            'h-full flex flex-col border-l-2 overflow-auto',
            theme !== 'light' && 'border-l-[1px] border-stroke-card',
          )}
        >
          <div className="min-w-0 ">
            <div
              className={cn(
                'flex gap-2 px-4 my-4 sticky top-0 z-10',
                translationTargetLanguage.label &&
                  !hideTranslatedData &&
                  'bg-input-and-foreground-main',
              )}
            >
              <LanguageDropdownButton isFor="video" />
              <ExpandableSearchBar
                transcript={transcriptDetails}
                type={hideTranslatedData ? 'original' : 'translated'}
              />
            </div>
          </div>
          <div
            className="flex-1 overflow-y-auto scrollbar mt-4"
            data-transcript-container
          >
            <Transcript type={hideTranslatedData ? 'original' : 'translated'} />
          </div>
        </div>
      </Grid>
    </div>
  );
};

export default Chapter;

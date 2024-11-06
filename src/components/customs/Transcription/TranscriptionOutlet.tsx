// import { transcriptionTabs } from '@/lib/constants';
// import { toast } from '@/components/ui/use-toast';
// import { useTranslateQuery } from '@/dataServices/salina/getTranslateQuery';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
// import { useVideo } from '@/hooks/useVideo';
// import useTranslate from '@/hooks/useTranslate';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
// import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
// import CloseCaption from '@/pages/mainpages/CloseCaption';
// import Transcript from '@/pages/mainpages/Transcript';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
// import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useMemo, useRef } from 'react';
// import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { Outlet, useLocation } from 'react-router-dom';
import { Outlet, useLocation } from 'react-router-dom';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import TranslatedTo from './TranslatedTo';

type ActiveKeyInformarion = {
  proofread: boolean;
  segment_idx: number | null;
  timestamp_cpl: number;
  timestamp_cpm: number;
  timestamp_cps: number;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
};

type ActiveKeyTranslated = Omit<ActiveKeyInformarion, 'proofread'>;

const TranscriptionOutlet = () => {
  const { showTimeline } = useTimelineStore(['showTimeline']);
  const { pathname } = useLocation();

  const isMakeWithAi = pathname.includes('makewithai');
  const isTranscript = pathname === '/transcription';
  const isCloseCaption = pathname === '/transcription/closecaption';
  const isInSentence = pathname === '/transcription/sentence';
  const isInChapter = pathname === '/transcription/chapter';

  const transcriptRef = useRef<HTMLDivElement>(null);
  const {
    transcriptDetails,
    closeCaptionDetails,
    setCurrentCloseCaption,
    // isScrolling,
    isHighlightedText,
    selectedCCToShow,
  } = transcribeStore([
    'transcriptDetails',
    'closeCaptionDetails',
    'setCurrentCloseCaption',
    // isScrolling,
    'isHighlightedText',
    'selectedCCToShow',
  ]);
  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);
  const { activeWordKey } = useActiveKeyWord();
  const {
    hideTranslatedData,
    translationTargetLanguage,
    showTranslatedCloseCaption,
  } = useTranslatedStore([
    'hideTranslatedData',
    'translationTargetLanguage',
    'showTranslatedCloseCaption',
  ]);
  const { sentenceActiveKey } = useIdiomsStore(['sentenceActiveKey']);

  const active: any = useMemo(() => {
    const item: any = transcriptDetails?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item;
  }, [videoCurrentTime]);

  const closeCaptionActiveKey = useMemo(() => {
    const item = closeCaptionDetails?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item as ActiveKeyInformarion;
  }, [videoCurrentTime]);

  const TranslatedCloseCaptionActiveKey = useMemo(() => {
    const item = showTranslatedCloseCaption?.find(
      ({ timestamp_end, timestamp_start }) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item as ActiveKeyTranslated;
  }, [videoCurrentTime]);

  useEffect(() => {
    // if (isHighlightedText) return;

    if (
      active?.timestamp_start &&
      isTranscript &&
      !isHighlightedText
      // isScrolling
    ) {
      const element = document.getElementById(active?.timestamp_start);

      if (element && transcriptRef.current !== null) {
        const overflowElement = transcriptRef.current;
        const half = overflowElement?.clientHeight || 0 / 2;
        overflowElement?.scrollTo({
          top: element.offsetTop - half + 180,
          behavior: 'smooth',
        });
      }
    }

    if (closeCaptionActiveKey?.timestamp_start) {
      if (selectedCCToShow === 'transcript') {
        setCurrentCloseCaption(closeCaptionActiveKey?.timestamp_text!);
      }

      if (selectedCCToShow === 'translated') {
        setCurrentCloseCaption(
          TranslatedCloseCaptionActiveKey?.timestamp_text!,
        );
      }

      if (!isCloseCaption) return;
      const element = document.getElementById(
        closeCaptionActiveKey?.timestamp_start,
      );

      const overflowElement = transcriptRef.current;
      if (element && transcriptRef.current !== null && overflowElement) {
        const offset = -200;

        // Calculate the desired scroll position
        const elementRect = element?.getBoundingClientRect();

        if (elementRect) {
          const scrollPosition =
            overflowElement.scrollTop + elementRect.top + offset;

          overflowElement?.scrollTo({
            top: scrollPosition,
            behavior: 'smooth',
          });
        }
      }
    }

    if (sentenceActiveKey) {
      if (!isInSentence) return;

      const element = document.getElementById(sentenceActiveKey!);

      const overflowElement = transcriptRef.current;
      if (element && transcriptRef.current !== null && overflowElement) {
        const offset = -200;

        // Calculate the desired scroll position
        const elementRect = element?.getBoundingClientRect();

        if (elementRect) {
          const scrollPosition =
            overflowElement.scrollTop + elementRect.top + offset;

          overflowElement?.scrollTo({
            top: scrollPosition,
            behavior: 'smooth',
          });
        }
      }
    }
  }, [
    active?.timestamp_start,
    transcriptRef.current,
    closeCaptionActiveKey?.timestamp_start,
  ]);

  useEffect(() => {
    if (activeWordKey && isTranscript && isHighlightedText) {
      const element = document.getElementById(
        `text-id-${activeWordKey?.timestamp_start}`,
      );

      // element?.scrollIntoView({ behavior: 'smooth' });

      // * uncomment for adding offset when scrolling
      const overflowElement = transcriptRef.current;

      if (overflowElement) {
        // Calculate the offset
        const offset = -200; // Adjust this value as needed

        // Calculate the desired scroll position
        const elementRect = element?.getBoundingClientRect();

        if (elementRect) {
          const scrollPosition =
            overflowElement.scrollTop + elementRect.top + offset;

          overflowElement?.scrollTo({
            top: scrollPosition,
            behavior: 'smooth',
          });
        }
      }
    }
  }, [activeWordKey?.timestamp_start]);

  return (
    <div
      ref={transcriptRef}
      className={cn(
        'scrollbar bg-red-500/0 h-[calc(100svh-4.6rem)] top-0 isolate relative transition-all ease-in-out duration-500',
        showTimeline && 'h-[calc(100svh-13.3rem)]',
        isMakeWithAi && 'h-full pb-0',
        isInChapter && 'h-full overflow-hidden',
      )}
    >
      <div
        className={cn(
          'sticky top-0 z-10',
          (isMakeWithAi || isInChapter) && 'hidden',
        )}
      >
        <TranslatedTo />
      </div>

      <Outlet />

      <div
        className={cn(
          'absolute top-0 -z-10 h-full w-full ',
          translationTargetLanguage.label &&
            !hideTranslatedData &&
            'grid grid-cols-2',
          (isMakeWithAi || isInChapter) && 'hidden',
        )}
      >
        <div />
        {/* allysa here */}
        <div className="bg-background-500" />
      </div>
    </div>
  );
};

export default TranscriptionOutlet;

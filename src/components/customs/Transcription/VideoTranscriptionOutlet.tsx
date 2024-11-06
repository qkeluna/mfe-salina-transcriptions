/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useMemo, useRef } from 'react';
import {
  ContextType,
  IProgressiveTranscription,
  IProgressiveTranslation,
  ISegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import VideoTranslatedTo from './VideoTranslatedTo';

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

// type ActiveKeyTranslated = Omit<ActiveKeyInformarion, 'proofread'>;

interface Props {
  transcription?: IProgressiveTranscription[];
  parsedCloseCaption?: IProgressiveTranslation[];
  setParsedCloseCaption?: React.Dispatch<
    React.SetStateAction<IProgressiveTranslation[]>
  >;
}

const VideoTranscriptionOutlet = ({
  transcription,
  parsedCloseCaption,
  setParsedCloseCaption,
}: Props) => {
  // const xhr = new XMLHttpRequest();

  const { showTimeline } = useTimelineStore(['showTimeline']);

  const { sentenceActiveKey } = useIdiomsStore(['sentenceActiveKey']);

  const { pathname } = useLocation();
  // const { toast } = useToast();

  const isMakeWithAi = pathname.includes('makewithai');
  const isTranscript = pathname === '/video/transcription';
  const isCloseCaption = pathname === '/video/closecaption';
  const isInChapter = pathname === '/video/chapter';
  const isInSentence = pathname === '/video/sentence';

  // const [searchParams] = useSearchParams();
  // const processId = searchParams.get('processId');
  // const fileId = searchParams.get('fileId');
  // const roomId = searchParams.get('roomId');

  const { setTranscription } = useVideoStore(['setTranscription']);

  const transcriptRef = useRef<HTMLDivElement>(null);
  const {
    transcriptDetails,
    closeCaptionDetails,
    setCurrentCloseCaption,
    isHighlightedText,
    selectedCCToShow,
  } = transcribeStore([
    'transcriptDetails',
    'closeCaptionDetails',
    'setCurrentCloseCaption',
    'isHighlightedText',
    'selectedCCToShow',
  ]);
  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);
  // const { activeWordKey } = useActiveKeyWord();
  // const { status } = useVideoStore();

  const {
    hideTranslatedData,
    translationTargetLanguage,
    showTranslatedCloseCaption,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'showTranslatedCloseCaption',
    'hideTranslatedData',
  ]);

  const wordsArray = transcription
    ?.map((item: IProgressiveTranscription) => item.segments)
    .flat(1)
    .map((item: ISegments) => item?.words || [])
    .flat(1);

  const activeWordKey: any = useMemo(() => {
    const item = wordsArray?.find((word) =>
      isInBetweenCurrent(
        word?.timestamp_start,
        word?.timestamp_end,
        videoCurrentTime,
      ),
    );

    return item;
  }, [videoCurrentTime]);

  const active: any = useMemo(() => {
    const item: any = transcriptDetails?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item;
  }, [videoCurrentTime]);

  const closeCaptionActiveKey = useMemo(() => {
    // if (selectedCCToShow !== 'transcript') return undefined;

    const item = closeCaptionDetails?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item as ActiveKeyInformarion;
  }, [videoCurrentTime]);

  const TranslatedCloseCaptionActiveKey = useMemo(() => {
    // if (selectedCCToShow !== 'translated') return undefined;

    const item = showTranslatedCloseCaption?.find(
      ({ timestamp_end, timestamp_start }) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item as ITranslatedCloseCaption;
  }, [videoCurrentTime]);

  useEffect(() => {
    // if (isHighlightedText) return;
    const overflowElement = transcriptRef.current;

    if (active?.timestamp_start && isTranscript && !isHighlightedText) {
      const element = document.getElementById(active?.timestamp_start);
      const offset = -150;
      const elementRect = element?.getBoundingClientRect();

      if (element && transcriptRef.current !== null) {
        if (elementRect && overflowElement) {
          const scrollPosition =
            overflowElement.scrollTop + elementRect.top + offset;

          overflowElement?.scrollTo({
            top: scrollPosition,
            behavior: 'smooth',
          });
        }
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

      // const overflowElement = transcriptRef.current;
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

    if (!isInSentence) return;

    const element = document.getElementById(sentenceActiveKey!);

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
  }, [
    active?.timestamp_start,
    transcriptRef.current,
    closeCaptionActiveKey?.timestamp_start,
    sentenceActiveKey,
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
      id="transcript-scrollable-outlet-parent"
      ref={transcriptRef}
      className={cn(
        'bg-red-500/0 h-[calc(100svh-5rem)] top-0 isolate relative transition-all ease-in-out duration-500 overflow-hidden', // add scrollbar if needed
        showTimeline && 'h-[calc(100svh-13.5rem)]',
        isMakeWithAi && 'h-full pb-0',
        isInChapter && 'h-full overflow-hidden',
      )}
      // style={{
      //   scrollbarGutter: 'auto',
      // }}
    >
      <div
        className={cn(
          'sticky top-0 z-10',
          (isMakeWithAi || isInChapter) && 'hidden',
        )}
      >
        <VideoTranslatedTo
          parsedCloseCaption={parsedCloseCaption}
          setParsedCloseCaption={setParsedCloseCaption}
        />
      </div>

      <Outlet
        context={
          {
            setTranscription,
            transcription,
            parsedCloseCaption,
            setParsedCloseCaption,
          } as ContextType
        }
      />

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
        <div className="bg-background-translated" />
      </div>
    </div>
  );
};

export default VideoTranscriptionOutlet;

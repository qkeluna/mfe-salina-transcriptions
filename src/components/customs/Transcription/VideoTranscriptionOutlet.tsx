/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { ISegments, TranscriptionType } from '@/zustand/stores/videoStore';
import { useEffect, useMemo, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
// import VideoTranslatedTo from './VideoTranslatedTo';
import TranslationsHeader from './NewWorkflow/TranslationsHeader';
import TranscriptPanelHeader from './NewWorkflow/TranscriptPanelHeader';

type ActiveKeyInformation = {
  proofread: boolean;
  segment_idx: number | null;
  timestamp_cpl: number;
  timestamp_cpm: number;
  timestamp_cps: number;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
};

interface Props {
  transcription?: TranscriptionType[];
  // parsedCloseCaption?: ISegments[];
  // setParsedCloseCaption?: (value: ISegments[]) => void;
}

/**
 * Renders the transcription and close caption
 * functionalities for the video player.
 *
 * @param {IProgressiveTranscription[]} [props.transcription] - The transcription data.
 */
const VideoTranscriptionOutlet = ({ transcription }: Props) => {
  const { showTimeline } = useTimelineStore(['showTimeline']);

  const { sentenceActiveKey } = useIdiomsStore(['sentenceActiveKey']);

  const { pathname } = useLocation();

  const isInChapter = pathname.includes('chapter');
  const isTranscript = pathname === '/transcriptions/transcription';
  const isCloseCaption = pathname === '/transcriptions/closecaption';
  const isInSentence = pathname === '/transcriptions/sentence';
  const isInMakeWithSalina = pathname === '/transcriptions/makewithsalina';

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
    ?.map((item: TranscriptionType) => item.segments)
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
    const item = closeCaptionDetails?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item as ActiveKeyInformation;
  }, [videoCurrentTime]);

  const TranslatedCloseCaptionActiveKey = useMemo(() => {
    const item = showTranslatedCloseCaption?.find(
      ({ timestamp_end, timestamp_start }) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item as unknown as ITranslatedCloseCaption;
  }, [videoCurrentTime]);

  /**
   * Scrolls the transcript view to the active segment or close caption based on the current video time.
   *
   * This effect checks for the active transcript segment, close caption, and sentence to ensure the
   * appropriate element is in view. It adjusts the scroll position with a specified offset for better
   * visibility.
   *
   * Dependencies:
   * - active?.timestamp_start: The start timestamp of the active transcript segment.
   * - transcriptRef.current: Reference to the transcript scrollable element.
   * - closeCaptionActiveKey?.timestamp_start: The start timestamp of the active close caption.
   * - sentenceActiveKey: The key of the currently active sentence.
   */
  useEffect(() => {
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

      if (element && transcriptRef.current !== null && overflowElement) {
        const offset = -200;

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

      const overflowElement = transcriptRef.current;

      if (overflowElement) {
        const offset = -200; // Adjust this value as needed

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
        'h-[calc(100svh-1rem)] top-0 isolate relative transition-all ease-in-out duration-500 rounded-lg', // add scrollbar if needed
        showTimeline && 'h-full',
        isInChapter && 'h-full overflow-hidden',
      )}
    >
      <TranscriptPanelHeader />
      {!isInMakeWithSalina && (
        <div className="sticky top-0 z-10">
          {/* <VideoTranslatedTo /> */}
          <TranslationsHeader />
        </div>
      )}

      <Outlet />

      <div
        className={cn(
          'absolute top-0 -z-10 h-full w-full ',
          translationTargetLanguage.label &&
            !hideTranslatedData &&
            'grid grid-cols-2',
          (isInChapter || isInMakeWithSalina) && 'hidden',
        )}
      >
        <div />
        <div className="bg-background-translated" />
      </div>
    </div>
  );
};

export default VideoTranscriptionOutlet;

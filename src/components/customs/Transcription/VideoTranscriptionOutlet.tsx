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
import {
  ISegments,
  TranscriptionType,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation, useSearchParams } from 'react-router-dom';

import CheckCircle from '@/assets/icons/CheckCircle';

import { useWebSocket } from '../Wrappers/WebsocketProvider';
// import VideoTranslatedTo from './VideoTranslatedTo';
import ActivityCardProgress from '../Sidebar/ActivityCardProgress';
import { EditingProvider } from '../Wrappers/EditingContext';
import HiglightPopoverGuide from './NewWorkflow/HighlightPopoverGuide';
import TranscriptPanelHeader from './NewWorkflow/TranscriptPanelHeader';
import TranslationsHeader from './NewWorkflow/TranslationsHeader';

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
  const { socket, websocketIsConnected } = useWebSocket();
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const { showTimeline } = useTimelineStore(['showTimeline']);

  const { sentenceActiveKey } = useIdiomsStore(['sentenceActiveKey']);

  const { status } = useVideoStore(['status']);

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

  // Local state for activity tracking from WebSocket
  const [activityData, setActivityData] = useState({
    headerTitle: '',
    progress: 0,
    duration: 0,
    status: '',
  });

  // State for managing completion delay
  const [showCompletionMessage, setShowCompletionMessage] = useState(false);
  const [isTranscriptionCompleted, setIsTranscriptionCompleted] =
    useState(false);

  // Removed transcriptionStore usage - now using only WebSocket data or defaults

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
   * Listens for transcription activity events from WebSocket and updates activity data
   */
  useEffect(() => {
    if (!websocketIsConnected || !processId) return undefined;

    // Join the room for this process
    socket.emit('join_room', processId);

    // Listen for transcription activity events
    socket.on('transcription_activity', (data: string) => {
      try {
        const parseActivity = JSON.parse(data) as {
          process_status?: string;
          header_title?: string;
          status?: string;
          progress?: number;
          duration?: number;
        };

        setActivityData((prev) => ({
          ...prev,
          ...(parseActivity.header_title && {
            headerTitle: parseActivity.header_title,
          }),
          ...(parseActivity.progress !== undefined && {
            progress: parseActivity.progress,
          }),
          ...(parseActivity.duration !== undefined && {
            duration: parseActivity.duration,
          }),
          ...(parseActivity.status && {
            status: parseActivity.status,
          }),
        }));
      } catch (error) {
        // Handle parsing errors silently in production
        if (process.env.NODE_ENV === 'development') {
          // eslint-disable-next-line no-console
          console.error('Error parsing transcription activity data:', error);
        }
      }
    });

    // Cleanup function
    return () => {
      socket.off('transcription_activity');
    };
  }, [websocketIsConnected, processId, socket]);

  /**
   * Effect to handle transcription completion delay
   * Shows "Video Ready for Analysis" message for 2 seconds before showing transcription UI
   */
  useEffect(() => {
    const isCompleted = status === 'complete' || activityData.progress >= 100;

    // Debug logging in development
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.log('Completion check:', {
        status,
        progress: activityData.progress,
        isCompleted,
        isTranscriptionCompleted,
        showCompletionMessage,
      });
    }

    if (isCompleted && !isTranscriptionCompleted) {
      // First time reaching completion
      setShowCompletionMessage(true);

      // After 2 seconds, hide the completion message and show transcription UI
      const timer = setTimeout(() => {
        setShowCompletionMessage(false);
        setIsTranscriptionCompleted(true);
      }, 2000);

      return () => clearTimeout(timer);
    }

    return undefined;
  }, [status, activityData.progress, isTranscriptionCompleted]);

  /**
   * Effect to handle cases where transcription is already complete on mount
   * Only show content immediately if there's no process ID (viewing completed transcription)
   */
  useEffect(() => {
    // If there's no processId, this means we're viewing an already completed transcription
    // In this case, skip the completion message and show content immediately
    if (!processId && status === 'complete') {
      setIsTranscriptionCompleted(true);
    }

    // Also handle case where status is already complete on mount (even with processId)
    // This can happen when returning to a completed transcription
    if (
      status === 'complete' &&
      !isTranscriptionCompleted &&
      !showCompletionMessage
    ) {
      // Check if we have actual transcription data to show
      if (transcription && transcription.length > 0) {
        setIsTranscriptionCompleted(true);
      }
    }
  }, [
    processId,
    status,
    transcription,
    isTranscriptionCompleted,
    showCompletionMessage,
  ]);

  /**
   * Fallback effect to ensure content shows even if completion detection fails
   * If we've been showing the completion message for more than 3 seconds, force show content
   */
  useEffect(() => {
    if (showCompletionMessage && !isTranscriptionCompleted) {
      const fallbackTimer = setTimeout(() => {
        if (process.env.NODE_ENV === 'development') {
          // eslint-disable-next-line no-console
          console.log('Fallback: Forcing transcription content to show');
        }
        setShowCompletionMessage(false);
        setIsTranscriptionCompleted(true);
      }, 3000); // 3 seconds fallback

      return () => clearTimeout(fallbackTimer);
    }

    return undefined;
  }, [showCompletionMessage, isTranscriptionCompleted]);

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
    <EditingProvider>
      <div
        id="transcript-scrollable-outlet-parent"
        ref={transcriptRef}
        className={cn(
          'relative top-0 isolate h-[calc(100svh-1rem)] rounded-lg transition-all duration-500 ease-in-out', // add scrollbar if needed
          showTimeline && 'h-full',
          isInChapter && 'h-full overflow-hidden',
        )}
      >
        <TranscriptPanelHeader />

        {!isInMakeWithSalina && (
          <div>
            <div className="sticky top-0 z-10">
              {/* <VideoTranslatedTo /> */}
              <TranslationsHeader />
            </div>
            {!isTranscriptionCompleted && !translationTargetLanguage.label && (
              <div className="flex h-[calc(100vh-10rem)] items-center justify-center px-0">
                <div className="w-full max-w-2xl">
                  {showCompletionMessage ? (
                    <div className="flex w-full items-center justify-center gap-4 rounded-lg bg-transparent p-8 shadow-sm">
                      <div className="text-center">
                        <h2 className="text-[16px] font-semibold text-text-paragraph">
                          Video Ready for Analysis
                        </h2>
                      </div>
                      <CheckCircle
                        className="h-[28px] w-[28px] text-[#E05044]"
                        fillColor
                        checkColor="white"
                      />
                    </div>
                  ) : (
                    <ActivityCardProgress
                      status={
                        activityData.status || 'Processing your request...'
                      }
                      progress={activityData.progress || 0}
                      duration={activityData.duration || 0}
                      headerTitle={activityData.headerTitle}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Only render transcription content after completion message is done */}
        {isTranscriptionCompleted && <Outlet />}

        <div
          className={cn(
            'absolute top-0 -z-10 h-full w-full',
            translationTargetLanguage.label &&
              !hideTranslatedData &&
              'grid grid-cols-2',
            (isInChapter || isInMakeWithSalina) && 'hidden',
          )}
        >
          <div />
          <div className="bg-background-translated" />
        </div>

        <div
          className={cn(
            'absolute bottom-8 right-4',
            (isInChapter || isInMakeWithSalina) && 'hidden',
          )}
        >
          <HiglightPopoverGuide />
        </div>
      </div>
    </EditingProvider>
  );
};

export default VideoTranscriptionOutlet;

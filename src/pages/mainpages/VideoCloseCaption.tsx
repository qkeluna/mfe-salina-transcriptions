/* eslint-disable consistent-return */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/jsx-no-constructed-context-values */
/* eslint-disable react/no-unknown-property */
/* eslint-disable no-console */
/* eslint-disable no-plusplus */
/* eslint-disable react/prop-types */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
/* eslint-disable prefer-template */
/* eslint-disable radix */
/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import LearnComponentSkeleton from '@/components/customs/Skeletons/LearnComponentSkeleton';
import EditingToolbar from '@/components/customs/Transcription/NewWorkflow/EditingToolbar';
import VideoSingleTranslate from '@/components/customs/Translate/VideoTranslate';
import { Skeleton } from '@/components/ui/skeleton';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import batchUpdate from '@/dataServices/salina/new-workflow/batchUpdate';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { persistVideoTranscriptCloseCaptionIDB } from '@/lib/helpers/localforagehelper';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { PendingSegmentEdits } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn, getTranslationService } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { ContextType, useVideoStore } from '@/zustand/stores/videoStore';
import { AnimatePresence } from 'framer-motion';
import {
  createContext,
  memo,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useInView } from 'react-intersection-observer';
import {
  useLocation,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
import { TranslatedCloseCaption } from '@/lib/typings/salinaV2/ISalinaTranslated';
import useResetEdits from '@/hooks/useResetEdits';
import { useQueryClient } from 'react-query';
import useTranslate from '@/hooks/useTranslate';
import VideoCaptionContainer from './VideoCaptionContainer';

const ClosedCaptionContext: any = createContext(null);

/**
 * Provides the filtered close caption details to its children.
 *
 * @param {ReactNode} props.children - The child components that will have access to the context.
 */
const ClosedCaptionProvider = ({ children }: any) => {
  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);

  const filteredcloseCaptionDetails = useMemo(
    () => closeCaptionDetails,
    [closeCaptionDetails],
  );

  return (
    <ClosedCaptionContext.Provider value={{ filteredcloseCaptionDetails }}>
      {children}
    </ClosedCaptionContext.Provider>
  );
};

/**
 * Renders each closed caption and manages the scrolling behavior based on the active caption.
 *
 * @param {Object} props - The properties for the component.
 * @param {boolean} props.showTranslatedCloseCaption - Flag to show translated close captions.
 * @param {boolean} props.active - Indicates if the caption is currently active.
 * @param {string} props.theme - The theme to be applied to the captions.
 * @param {string} props.translationTargetLanguage - The target language for translation.
 * @param {boolean} props.hideTranslatedData - Flag to hide translated data.
 * @param {boolean} props.makewithsalinaroute - Flag indicating if the route is for "make with AI".
 * @param {boolean} props.isInChapter - Flag indicating if the video is in a chapter.
 * @param {any} props.outletContext - Context for the outlet.
 */
const ClosedCaptionList = ({
  showTranslatedCloseCaption,
  active,
  theme,
  translationTargetLanguage,
  hideTranslatedData,
  makewithsalinaroute,
  isInChapter,
  setIsTyping,
  isTyping,
}: any) => {
  const context: any = useContext(ClosedCaptionContext); // Access the context
  const { filteredcloseCaptionDetails } = context; // Destructure to get transcriptDetails

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);

  const { showTimeline } = useTimelineStore(['showTimeline']);
  const { isTranscriptEditing, isTranslationsEditing } = transcribeStore([
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);

  const prevWidth = useRef<number>(0);

  const dynamicSort = (array: any, sortBy: any) => {
    return array.sort((a: any, b: any) => {
      return sortBy.reduce((result: any, current: any) => {
        if (result !== 0) return result;

        const { property, order = 'asc' } = current;

        let comparison = 0;
        if (a[property] > b[property]) {
          comparison = 1;
        } else if (a[property] < b[property]) {
          comparison = -1;
        }

        if (order === 'desc') {
          comparison *= -1;
        }

        return comparison;
      }, 0);
    });
  };

  const transcript = useMemo(
    () =>
      dynamicSort(filteredcloseCaptionDetails, [
        { property: 'segment_idx', order: 'asc' },
      ]),
    [filteredcloseCaptionDetails],
  );

  const calculateIndex = (item: string) => {
    const indexFinder = transcript.findIndex((find: any) => {
      return find.timestamp_start === item;
    });

    return indexFinder;
  };

  const scrollToItem = (item: string) => {
    if (!listRef || !listRef.current) return;
    const index = calculateIndex(item); // figure out what index the item should have
    listRef.current.scrollToRow(index); // second parameter here could be 'auto', 'smart', 'center', 'end', 'start'
  };

  useEffect(() => {
    if (active) {
      const element = document.getElementById(active);

      if (element && listRef.current !== null) {
        scrollToItem(element.id);
      }
    }
  }, [active, listRef.current]);

  useEffect(() => {
    const handleResize = () => {
      resetReactVirtualized();
    };

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width !== prevWidth.current) {
          prevWidth.current = entry.contentRect.width;
          handleResize();
        }
      }
    });

    const transcriptElement = document.getElementById(
      'transcript-scrollable-outlet-parent', // id of transcriptRef in VideoTranscriptionOutlet
    );

    if (transcriptElement) {
      resizeObserver.observe(transcriptElement); //  observe width changes of transcriptElement and handle resize
    }

    window.addEventListener('resize', handleResize);

    return () => {
      if (transcriptElement) {
        resizeObserver.unobserve(transcriptElement);
      }
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const rowRenderer = ({ index, parent, key, style }: any) => {
    const idx = index;
    const item = transcript[index];

    // const translatedItem = showTranslatedCloseCaption.find(
    //   (_: any, translatedIdx: number) => translatedIdx === index,
    // ) as ITranslatedCloseCaption;
    const translatedItem = showTranslatedCloseCaption[
      index
    ] as TranslatedCloseCaption;

    const isActive = item.timestamp_start === active;

    return (
      <CellMeasurer
        cache={cache}
        columnIndex={0}
        key={key}
        parent={parent}
        rowIndex={index}
        style={style}
      >
        {({ measure }) => (
          <div
            className={cn(
              'grid border-b-[2px] border-stroke-card group min-w-0 w-full h-[10rem]',
              (theme !== 'light' || makewithsalinaroute) &&
                'border-b-[1px] border-stroke-card',
              translationTargetLanguage.label &&
                !hideTranslatedData &&
                !makewithsalinaroute &&
                !isInChapter &&
                'grid-cols-2 ',
              (isTranscriptEditing || isTranslationsEditing) &&
                index === filteredcloseCaptionDetails.length - 1 &&
                'pb-20',
            )}
            key={key}
            style={style}
            id={item.timestamp_start}
            onLoad={measure}
          >
            <div
              className={cn(
                'w-full flex min-w-0 pt-2',
                (makewithsalinaroute || isInChapter) &&
                  !hideTranslatedData &&
                  'hidden',
                index === 0 &&
                  isTranscriptEditing &&
                  !hideTranslatedData &&
                  `border-t ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-t-md`,
                index === filteredcloseCaptionDetails.length - 1 &&
                  isTranscriptEditing &&
                  !hideTranslatedData &&
                  `border-b ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-b-md`,
                isTranscriptEditing &&
                  !hideTranslatedData &&
                  `border-x ${isTyping ? 'border-accent-main' : 'border-icon-main'} z-[101] transcript-container-editable`,
              )}
            >
              <VideoCaptionContainer
                setIsTyping={setIsTyping}
                mapedIdx={idx}
                captionDetails={item}
                segment_index={item.segment_idx as number}
                active={isActive}
                TranslatedSegmentId={translatedItem?._id!}
              />
            </div>
            <div
              className={cn(
                'w-full min-w-0 bg-background-translated',
                (makewithsalinaroute || isInChapter) &&
                  'bg-input-and-foreground-main',
                index === 0 &&
                  isTranslationsEditing &&
                  `border-t ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-t-md`,
                index === filteredcloseCaptionDetails.length - 1 &&
                  isTranslationsEditing &&
                  `border-b ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-b-md`,
                isTranslationsEditing &&
                  `border-x ${isTyping ? 'border-accent-main' : 'border-icon-main'} z-[101] transcript-container-editable`,
              )}
            >
              {translationTargetLanguage.label && !hideTranslatedData && (
                <div className="h-full min-w-0">
                  {!translatedItem && (
                    <div className="space-y-2 mt-5 px-2">
                      <Skeleton className="h-[1rem] w-full" />
                      <Skeleton className="h-[1rem] w-full" />
                    </div>
                  )}

                  {translatedItem && (
                    <VideoSingleTranslate
                      segment_idx={index}
                      active={isActive}
                      data={translatedItem}
                      translatedData={showTranslatedCloseCaption}
                      makewithsalinaroute={makewithsalinaroute}
                      setIsTyping={setIsTyping}
                      isTyping={isTyping}
                      mapedIdx={idx}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </CellMeasurer>
    );
  };

  return (
    <AutoSizer disableHeight>
      {({ width }) => {
        return (
          <List
            ref={listRef}
            className="scrollbar"
            width={width} // Set the width of the list
            height={
              window.innerHeight -
              (showTimeline && !makewithsalinaroute ? 286 : 150) +
              21
            } // Set the height of the list
            rowCount={filteredcloseCaptionDetails.length} // Total number of rows
            rowHeight={cache.rowHeight} // Height of each row (adjust as necessary)
            rowRenderer={rowRenderer} // Function to render each row
            scrollToIndex={active && calculateIndex(active)}
            scrollToAlignment="center"
          />
        );
      }}
    </AutoSizer>
  );
};

/**
 * This component handles the display of closed captions for a video, including
 * the ability to show translated captions. It manages the state of the captions,
 * handles pagination for transcripts, and provides a context for closed caption details.
 */
const VideoCloseCaption = () => {
  const queryClient = useQueryClient();
  const transcriptRef = useRef<HTMLDivElement>(null);
  // const [searchParams] = useSearchParams();
  // const id = searchParams.get('processId');
  const outletContext = useOutletContext<ContextType>();

  const [isTranscriptPaginationCalled, setisTranscriptPaginationCalled] =
    useState<boolean>(false);

  const {
    processStatus,
    closeCaptionDetails,
    isTranscriptEditing,
    pendingEdits,
    isSavingEdits,
    setIsSavingEdits,
    setCloseCaptionDetails,
    setPendingEdits,
    setIsTranscriptEditing,
    isTranslationsEditing,
    setIsTranslationsEditing,
  } = transcribeStore([
    'processStatus',
    'closeCaptionDetails',
    'isTranscriptEditing',
    'pendingEdits',
    'isSavingEdits',
    'setIsSavingEdits',
    'setCloseCaptionDetails',
    'setPendingEdits',
    'setIsTranscriptEditing',
    'isTranslationsEditing',
    'setIsTranslationsEditing',
  ]);

  const {
    setSentencesDetails,
    setCallSentences,
    setTranslatedSentencesDetails,
  } = useIdiomsStore([
    'setSentencesDetails',
    'setCallSentences',
    'setTranslatedSentencesDetails',
  ]);

  const { resetEdits } = useResetEdits();

  const { batchUpdateSegment, batchUpdateTranslatedSegment } = batchUpdate();
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const {
    handleGetTranslationTranscript,
    showTranslatedSegments,
    showTranslatedSentences,
  } = useTranslate();

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const targetTranslationISOCode = searchParams.get('translationLanguage');

  const {
    translationTargetLanguage,
    hideTranslatedData,
    showTranslatedCloseCaption,
    isWordCountMatch,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'showTranslatedCloseCaption',
    'isWordCountMatch',
  ]);

  const { currentTranscriptPage, totalTranscriptPages, cachedTranscriptions } =
    useVideoStore([
      'currentTranscriptPage',
      'totalTranscriptPages',
      'setcurrentTranscriptPage',
      'settotalTranscriptPages',
      'setStatus',
      'cachedTranscriptions',
      'setcachedTranscriptions',
      'setTranscription',
    ]);

  const isSharedVideo = pathname.includes('/transcriptions/shared');
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInChapter = pathname.includes('chapter');
  const { theme } = useTheme();

  const [isTyping, setIsTyping] = useState<boolean>(false);

  const { ref: __, inView: bottomInview } = useInView({
    threshold: 0,
  });

  useEffect(() => {
    let timeout: any;
    if (bottomInview) {
      if (!isTranscriptPaginationCalled) {
        if (
          currentTranscriptPage !== totalTranscriptPages &&
          currentTranscriptPage >= 1 &&
          totalTranscriptPages !== 1
        ) {
          // timeout = setTimeout(() => {
          //   getInitialTranscriptProcess(currentTranscriptPage + 1);
          // }, 1500);
        }
      } else if (isTranscriptPaginationCalled) {
        setisTranscriptPaginationCalled(false);
      }
    } else if (isTranscriptPaginationCalled) {
      setisTranscriptPaginationCalled(false);
    }

    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [
    bottomInview,
    currentTranscriptPage,
    totalTranscriptPages,
    cachedTranscriptions,
    isTranscriptPaginationCalled,
  ]);

  if (processStatus?.statusInPercentage !== '') {
    return (
      <div className="w-[75%] mx-auto mt-10 space-y-[1.5rem] bg-red-500/0 h-[4rem]">
        {Array.from({ length: 10 }).map((_, idx) => {
          return (
            <LearnComponentSkeleton
              key={`learn-transcript-key-${Math.random() + idx}`}
              skeletonNumber={2}
              parentClassName="p-0 flex flex-col gap-4"
              skeletonClassName="mt-0 w-full"
            />
          );
        })}
      </div>
    );
  }

  const filteredcloseCaptionDetails = useMemo(
    () => closeCaptionDetails as ITranscriptTimestamps[],
    [closeCaptionDetails],
  );

  const active: any = useMemo(() => {
    const item: any = closeCaptionDetails?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item?.timestamp_start;
  }, [videoCurrentTime]);

  const ClosedCaptionMemo = useMemo(
    () =>
      filteredcloseCaptionDetails?.length === 0 ? (
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-2xl font-bold text-text-paragraph invisible">
            No Close Caption Found
          </div>
        </div>
      ) : (
        <ClosedCaptionProvider>
          <ClosedCaptionList
            showTranslatedCloseCaption={showTranslatedCloseCaption}
            active={active}
            theme={theme}
            translationTargetLanguage={translationTargetLanguage}
            hideTranslatedData={hideTranslatedData}
            makewithsalinaroute={makewithsalinaroute}
            isInChapter={isInChapter}
            outletContext={outletContext}
            setIsTyping={setIsTyping}
            isTyping={isTyping}
          />
        </ClosedCaptionProvider>
      ),
    [
      filteredcloseCaptionDetails,
      active,
      hideTranslatedData,
      showTranslatedCloseCaption,
      isTyping,
      setIsTyping,
    ],
  );

  const handleUpdateSegment = async () => {
    setIsSavingEdits(true);

    const latestEdits = Object.entries(pendingEdits).map(([, edits]) => {
      const latestEdit = edits[edits.length - 1];
      return {
        segment_id: latestEdit.segment_id,
        timestamp_text: latestEdit.timestamp_text,
        ...(latestEdit.timestamp_start && {
          timestamp_start: latestEdit.timestamp_start,
        }),
        ...(latestEdit.timestamp_end && {
          timestamp_end: latestEdit.timestamp_end,
        }),
      };
    });

    try {
      await batchUpdateSegment({
        process_id: processId || '',
        segment_updates: latestEdits as PendingSegmentEdits[],
      }).then((response) => {
        const responseData = response.data;

        if (responseData.success && responseData.data.segment_timestamps) {
          const updatedCloseCaption = [...closeCaptionDetails];

          responseData.data.segment_timestamps.forEach((segment) => {
            const segmentIndex = updatedCloseCaption.findIndex(
              (item) => item._id === segment.segment_id,
            );

            if (segmentIndex !== -1) {
              updatedCloseCaption[segmentIndex] = {
                ...updatedCloseCaption[segmentIndex],
                timestamp_text: segment.timestamp_text,
                timestamp_start: segment.timestamp_start,
                timestamp_end: segment.timestamp_end,
                words: segment.words.map((word) => ({
                  ...word,
                  word: word.word || '',
                  timestamp_text: word.word,
                  _id: word.word_id || '',
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                  speaker: word.speaker,
                  version: word.version,
                  confidence: word.confidence,
                })),
              };
            }
          });

          persistVideoTranscriptCloseCaptionIDB(
            processId || '',
            true,
            0,
            updatedCloseCaption,
          ).then(() => {
            queryClient.invalidateQueries({
              queryKey: ['version-history'],
            });

            document.dispatchEvent(new CustomEvent('refetch-paragraphs'));
            document.dispatchEvent(new CustomEvent('refetch-sentences'));
            setSentencesDetails([]);
            setCallSentences(true);

            setCloseCaptionDetails(updatedCloseCaption);
            resetReactVirtualized();

            setIsTranscriptEditing(false);
            setIsSavingEdits(false);
            setPendingEdits({});
          });
        }
      });
    } catch (error) {
      console.log('error', error);
      setIsSavingEdits(false);
    }
  };

  const handleUpdateTranslatedSegment = async () => {
    setIsSavingEdits(true);

    const latestEdits = Object.entries(pendingEdits).map(([, edits]) => {
      const latestEdit = edits[edits.length - 1];
      return {
        segment_id: latestEdit.segment_id,
        timestamp_text: latestEdit.timestamp_text,
        timestamp_start: latestEdit.timestamp_start,
        timestamp_end: latestEdit.timestamp_end,
      };
    });

    try {
      await batchUpdateTranslatedSegment({
        process_id: processId || '',
        model_used: getTranslationService(isWordCountMatch),
        target_translation_iso_code: targetTranslationISOCode || '',
        segments: latestEdits,
      }).then(async (response) => {
        if (response?.data && response.data.data) {
          await showTranslatedSegments({
            process_id: processId!,
            target_translation_iso_code: targetTranslationISOCode || '',
            model_used: getTranslationService(isWordCountMatch),
            skip: 1,
            fetchApi: true,
          });

          handleGetTranslationTranscript({
            language: translationTargetLanguage,
            isWordCountMatchPayload: isWordCountMatch,
          });

          setTranslatedSentencesDetails([]);
          showTranslatedSentences({
            target_translation_iso_code: targetTranslationISOCode!,
            isWordCountMatchPayload: isWordCountMatch,
            refetchApi: true,
          });

          queryClient.invalidateQueries({
            queryKey: ['version-history-translated'],
          });

          resetReactVirtualized();

          setIsSavingEdits(false);
          setIsTranslationsEditing(false);
          setIsTyping(false);

          resetEdits();

          // TODO: Uncomment this when the backend response is stable
          // const updatedTranslatedData = [...showTranslatedData];
          // const updatedTranslatedSegments = [...showTranslatedCloseCaption];

          // response.data.data.old_segments.forEach(
          //   (oldSegment: TranscribeSegment, index: number) => {
          //     const newSegment = response.data.data.new_segments[index];

          //     for (let i = 0; i < updatedTranslatedData.length; i++) {
          //       const transcriptData = updatedTranslatedData[i];

          //       const segmentIndex = transcriptData.segments.findIndex(
          //         (segment) => segment._id === oldSegment.segment_id,
          //       );

          //       if (segmentIndex !== -1) {
          //         const updatedSegments = [...transcriptData.segments];
          //         updatedSegments[segmentIndex] = {
          //           ...updatedSegments[segmentIndex],
          //           timestamp_text: newSegment.timestamp_text,
          //           timestamp_start: newSegment.timestamp_start,
          //           timestamp_end: newSegment.timestamp_end,
          //           words: newSegment.words.map((w: TranslatedWord) => ({
          //             ...w,
          //             __id: w.word_id,
          //             timestamp_text: w.timestamp_text,
          //           })),
          //         };

          //         updatedTranslatedData[i] = {
          //           ...transcriptData,
          //           segments: updatedSegments.map((segment) => ({
          //             ...segment,
          //             words: segment.words?.map((w: TranslatedWord) => ({
          //               ...w,
          //               __id: w._id,
          //               // timestamp_start: w.timestamp_start,
          //               // timestamp_end: w.timestamp_end,
          //               // speaker: w.speaker,
          //               // version: w.version,
          //               // confidence: w.confidence,
          //               timestamp_text: w.timestamp_text,
          //             })),
          //           })),
          //           timestamp_text: updatedSegments
          //             .map((segment) => segment.timestamp_text)
          //             .join(' '),
          //           timestamp_start: newSegment.timestamp_start,
          //           timestamp_end: newSegment.timestamp_end,
          //         };

          //         break;
          //       }
          //     }

          //     const closeCaptionIndex = updatedTranslatedSegments.findIndex(
          //       (caption) => caption._id === oldSegment.segment_id,
          //     );

          //     if (closeCaptionIndex !== -1) {
          //       updatedTranslatedSegments[closeCaptionIndex] = {
          //         ...updatedTranslatedSegments[closeCaptionIndex],
          //         timestamp_text: newSegment.timestamp_text,
          //         timestamp_start: newSegment.timestamp_start,
          //         timestamp_end: newSegment.timestamp_end,
          //         words: newSegment.words.map((w: TranslatedWord) => ({
          //           ...w,
          //           __id: w.word_id,
          //           timestamp_text: w.timestamp_text,
          //         })),
          //       };
          //     }
          //   },
          // );

          // persistVideoTranslationIDB(
          //   processId || '',
          //   `${translationService}-${getTranslationService(isWordCountMatch)}`,
          //   targetTranslationISOCode || '',
          //   updatedTranslatedSegments,
          //   'close_caption',
          // ).then(() => {
          //   persistVideoTranslationIDB(
          //     processId || '',
          //     `${translationService}-${getTranslationService(isWordCountMatch)}`,
          //     targetTranslationISOCode || '',
          //     updatedTranslatedData,
          //   );

          //   queryClient.invalidateQueries({
          //     queryKey: ['version-history-translated'],
          //   });

          //   setShowTranslatedCloseCaption(updatedTranslatedSegments);
          //   setShowTranslatedData(updatedTranslatedData);

          //   resetReactVirtualized();

          //   setIsSavingEdits(false);
          //   setIsTranslationsEditing(false);
          //   setIsTyping(false);

          //   resetEdits();
          // });
        }
      });
    } catch (error) {
      console.error('Error updating translated segments:', error);
      resetEdits();
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTranscriptEditing || isTranslationsEditing) {
        const isToolbarClick =
          !!(event.target as Element).closest(
            '[data-editing-toolbar="transcript"]',
          ) ||
          !!(event.target as Element).closest(
            '[data-editing-toolbar="translation"]',
          );

        const isVideoContainer = !!(event.target as Element).closest(
          '.video-container',
        );

        const isInactiveModal = !!(event.target as Element).closest(
          '.inactive-modal',
        );

        if (isVideoContainer) return true;
        if (isToolbarClick) return true;
        if (isInactiveModal) return true;

        const isTranscriptContainer = !!(event.target as Element).closest(
          '.transcript-container-editable',
        );

        if (isTranscriptContainer) return true;

        event.preventDefault();
        event.stopPropagation();

        toast({
          title: 'Exit Edit Mode',
          description:
            'Save your changes or close without saving to exit edit mode.',
          variant: 'destructive',
          duration: 3000,
        });

        return false;
      }
      return true;
    };

    if (isTranscriptEditing || isTranslationsEditing) {
      document.addEventListener('click', handleClickOutside, true);

      return () => {
        document.removeEventListener('click', handleClickOutside, true);
      };
    }
  }, [isTranscriptEditing, isTranslationsEditing]);

  return (
    <div
      className={cn(
        'bg-red-400/0 h-[78%]',
        (isSharedVideo || makewithsalinaroute || isInChapter) && 'h-full',
      )}
    >
      <div
        className={cn(
          ' h-full',
          (isSharedVideo || makewithsalinaroute || isInChapter) && 'scrollbar',
        )}
      >
        <div className="flex gap flex-1">
          <div
            ref={transcriptRef}
            className={cn(
              'flex-grow grid transcript-content',
              isTranscriptEditing &&
                !isSavingEdits &&
                hideTranslatedData &&
                `border ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-md transcript-container-editable`,
            )}
          >
            {ClosedCaptionMemo}

            <AnimatePresence>
              {isTranscriptEditing && (
                <EditingToolbar
                  isTranscriptEditing={isTranscriptEditing}
                  isTranslationsEditing={false}
                  onTranscriptEditingClose={handleUpdateSegment}
                  position={hideTranslatedData ? 'full' : 'left'}
                  isSavingEdit={isSavingEdits}
                  location="closeCaption"
                />
              )}

              {isTranslationsEditing && (
                <EditingToolbar
                  isTranscriptEditing={false}
                  isTranslationsEditing={isTranslationsEditing}
                  onTranslationsEditingClose={handleUpdateTranslatedSegment}
                  position="right"
                  isSavingEdit={isSavingEdits}
                  location="closeCaption"
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoCloseCaption);

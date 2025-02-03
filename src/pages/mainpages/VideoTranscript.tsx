/* eslint-disable consistent-return */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/no-unknown-property */
/* eslint-disable react/jsx-no-constructed-context-values */
/* eslint-disable react/no-string-refs */
/* eslint-disable no-lonely-if */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-underscore-dangle */
import LearnComponentSkeleton from '@/components/customs/Skeletons/LearnComponentSkeleton';
import VideoSingleTranslatedTranscript from '@/components/customs/Transcript/VideoSingleTranslatedTranscript';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { parseInitialTranscript } from '@/lib/helpers/parseTranscript';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import {
  TranscriptData,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { ContextType, useVideoStore } from '@/zustand/stores/videoStore';
import {
  createContext,
  memo,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useInView } from 'react-intersection-observer';

import VideoSingleTranscriptContainer from '@/components/customs/Transcript/VideoSingleTranscriptContainer';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import {
  useLocation,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
import 'react-virtualized/styles.css';
import { useInitialTranscriptProcess } from '@/hooks/useInitialTranscriptProcess';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';

interface Props {
  className?: string;
}

const TranscriptContext: any = createContext(null);

/**
 * Supplies transcript details to its child components via context.
 *
 * @param {ReactNode} props.children - The child components that will receive the transcript details.
 */
const TranscriptProvider = ({ children }: any) => {
  const { transcriptDetails: transcriptDetailsResponse } = transcribeStore([
    'transcriptDetails',
  ]);

  const transcriptDetails = useMemo(
    () => transcriptDetailsResponse,
    [transcriptDetailsResponse],
  );

  return (
    <TranscriptContext.Provider value={{ transcriptDetails }}>
      {children}
    </TranscriptContext.Provider>
  );
};

/**
 * Renders a virtualized list of transcript items.
 *
 * This component handles the translation of transcript items and supports dynamic scrolling.
 * It optimizes performance through virtualization, ensuring efficient rendering of each transcript item.
 *
 * @param {Object} props - The properties for the TranscriptList component.
 * @param {boolean} props.showTranslatedData - Flag to show translated data.
 * @param {string} props.translationTargetLanguage - The target language for translation.
 * @param {boolean} props.hideTranslatedData - Flag to hide translated data.
 * @param {boolean} props.makewithairoute - Flag for routing with Air.
 * @param {boolean} props.isInChapter - Indicates if the transcript is within a chapter.
 * @param {boolean} props.active - Indicates if the transcript is currently active.
 */
const TranscriptList = ({
  showTranslatedData,
  translationTargetLanguage,
  hideTranslatedData,
  makewithairoute,
  isInChapter,
  active,
}: {
  showTranslatedData: TranscriptData[];
  translationTargetLanguage: SelectedLanguage;
  hideTranslatedData: boolean;
  makewithairoute: boolean;
  isInChapter: boolean;
  active: string;
}) => {
  const context: any = useContext(TranscriptContext); // Access the context
  const { transcriptDetails } = context; // Destructure to get transcriptDetails
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { showTimeline } = useTimelineStore(['showTimeline']);
  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);
  const [isFirstRenderState, setIsFirstRenderState] = useState<boolean>(true);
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
      dynamicSort(transcriptDetails, [
        { property: 'segment_idx', order: 'asc' },
      ]),
    [transcriptDetails],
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
    if (isFirstRenderState) {
      setTimeout(() => {
        setIsFirstRenderState(false);
      }, 10);
    }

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
      resizeObserver.observe(transcriptElement); // observe width changes of transcriptElement and handle resize
    }

    window.addEventListener('resize', handleResize);

    return () => {
      if (transcriptElement) {
        resizeObserver.unobserve(transcriptElement);
      }
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [isFirstRenderState]);

  useEffect(() => {
    if (active) {
      const element = document.getElementById(active);

      if (element && listRef.current !== null) {
        scrollToItem(element.id);
      }
    }
  }, [active, listRef.current]);

  const rowRenderer = ({ index, parent, key, style }: any) => {
    const item = transcript[index];
    const translatedItem = showTranslatedData.find(
      (everyItem) => everyItem.segment_idx === item.segment_idx,
    );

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
            key={key}
            style={style}
            id={item.timestamp_start}
            onLoad={measure}
            className={cn(
              'grid',
              translationTargetLanguage.label &&
                !hideTranslatedData &&
                !makewithairoute &&
                !isInChapter &&
                'grid-cols-2',
              hideTranslatedData && 'flex justify-center',
            )}
          >
            {(makewithairoute || isInChapter) && !hideTranslatedData ? null : (
              <VideoSingleTranscriptContainer data={item} active={active} />
            )}

            {((!translatedItem && !hideTranslatedData) ||
              (translatedItem?.is_reprocess && !hideTranslatedData)) && (
              <div className=" h-full w-full overflow-hidden pt-6 px-5 bg-background-translated">
                <LearnComponentSkeleton
                  skeletonNumber={7}
                  parentClassName="p-0 flex flex-col gap-4"
                  skeletonClassName="mt-0 w-full"
                />
              </div>
            )}

            {translatedItem &&
              translationTargetLanguage.label &&
              !hideTranslatedData &&
              !translatedItem.is_reprocess && (
                <VideoSingleTranslatedTranscript
                  data={translatedItem}
                  translatedData={showTranslatedData}
                  originalTranscriptData={item}
                />
              )}
          </div>
        )}
      </CellMeasurer>
    );
  };

  if (isFirstRenderState) {
    return null;
  }

  return (
    <AutoSizer disableHeight>
      {({ width }) => {
        return (
          <List
            ref={listRef}
            className="scrollbar"
            width={width} // Set the width of the list
            height={window.innerHeight - (showTimeline ? 286 : 150)} // Set the height of the list
            rowCount={transcriptDetails.length} // Total number of rows
            rowHeight={cache.rowHeight} // Height of each row (adjust as necessary)
            rowRenderer={rowRenderer} // Function to render each row
            scrollToIndex={active && calculateIndex(active)}
            scrollToAlignment="start"
          />
        );
      }}
    </AutoSizer>
  );
};

/**
 * Manages and displays the video transcript, including handling translations,
 * pagination, and synchronization with video playback. It fetches transcript data,
 * manages caching, and renders the transcript using virtualization for performance.
 */
const VideoTranscript = ({ className = '' }: Props) => {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const { translationTargetLanguage, showTranslatedData, hideTranslatedData } =
    useTranslatedStore([
      'translationTargetLanguage',
      'showTranslatedData',
      'hideTranslatedData',
    ]);
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const isInChapter = pathname.includes('chapter');
  const [searchParams] = useSearchParams();
  const id = searchParams.get('processId');

  const outletContext = useOutletContext<ContextType>();
  const { processStatus } = transcribeStore([
    'transcriptDetails',
    'processStatus',
  ]);

  const [isTranscriptPaginationCalled, setisTranscriptPaginationCalled] =
    useState<boolean>(false);

  const { getInitialTranscriptProcess } = useInitialTranscriptProcess({
    id,
    setisTranscriptPaginationCalled,
  });

  const { currentTranscriptPage, totalTranscriptPages, cachedTranscriptions } =
    useVideoStore([
      'setStatus',
      'currentTranscriptPage',
      'totalTranscriptPages',
      'cachedTranscriptions',
      'setcachedTranscriptions',
      'setcurrentTranscriptPage',
      'settotalTranscriptPages',
      'setTranscription',
    ]);

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const parsedTranscription = useMemo(
    () =>
      outletContext && outletContext.transcription
        ? outletContext.transcription.map((item) => {
            return parseInitialTranscript(item.segments);
          })
        : [],
    [outletContext?.transcription],
  );

  const transcriptDetailsMemo = useMemo(() => {
    if (parsedTranscription.length > 0) {
      return parsedTranscription.flat(1).map((item, index) => {
        return {
          timestamp_text: item.text,
          segment_idx: index,
          timestamp_cpl: calculateCpl({ text: item.text }),
          timestamp_cpm: calculateCpm({
            text: item.text,
            endTimeInSec: timestampToSeconds(
              item.segments[item.segments.length - 1].timestamp_end,
            ),
            startTimeInSec: timestampToSeconds(
              item.segments[0].timestamp_start,
            ),
          }),
          timestamp_cps: calculateCps({
            text: item.text,
            endTimeInSec: timestampToSeconds(
              item.segments[item.segments.length - 1].timestamp_end,
            ),
            startTimeInSec: timestampToSeconds(
              item.segments[0].timestamp_start,
            ),
          }),
          timestamp_wpm: calculateWpm({
            text: item.text,
            endTimeInSec: timestampToSeconds(
              item.segments[item.segments.length - 1].timestamp_end,
            ),
            startTimeInSec: timestampToSeconds(
              item.segments[0].timestamp_start,
            ),
          }),
          timestamp_wps: calculateWps({
            text: item.text,
            endTimeInSec: timestampToSeconds(
              item.segments[item.segments.length - 1].timestamp_end,
            ),
            startTimeInSec: timestampToSeconds(
              item.segments[0].timestamp_start,
            ),
          }),
          timestamp_end: item.segments[item.segments.length - 1].timestamp_end,

          timestamp_start: item.segments[0].timestamp_start,

          transcription_segment: index,
          segments: item.segments,
        };
      });
    }
    return [];
  }, [parsedTranscription]);

  const active: any = useMemo(() => {
    const item: any = transcriptDetailsMemo?.find(
      ({ timestamp_end, timestamp_start }) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item?.timestamp_start;
  }, [videoCurrentTime]);

  useLayoutEffect(() => {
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

  if (processStatus?.statusInPercentage !== '') {
    return (
      <div className="w-[75%] mx-auto mt-10 space-y-[1.5rem] bg-red-500/0 h-[10rem]">
        {Array.from({ length: 3 }).map((_, idx) => {
          return (
            <LearnComponentSkeleton
              key={`learn-transcript-key-${Math.random() + idx}`}
              skeletonNumber={5}
              parentClassName="p-0 flex flex-col gap-4"
              skeletonClassName="mt-0 w-full"
            />
          );
        })}
      </div>
    );
  }

  const { ref: __, inView: bottomInview } = useInView({
    // bottomRef
    threshold: 0,
  });
  const { inView: topInview } = useInView({
    threshold: 0,
  });

  useEffect(() => {
    getInitialTranscriptProcess(1);
  }, []);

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
      } else {
        if (isTranscriptPaginationCalled) {
          setisTranscriptPaginationCalled(false);
        }
      }
    } else {
      if (isTranscriptPaginationCalled) {
        setisTranscriptPaginationCalled(false);
      }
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
  useEffect(() => {
    if (topInview) {
      if (currentTranscriptPage > 1) {
        getInitialTranscriptProcess(currentTranscriptPage - 1);
      }
    }
  }, [
    topInview,
    currentTranscriptPage,
    totalTranscriptPages,
    cachedTranscriptions,
  ]);

  return (
    <div
      className={cn(
        'bg-red-400/0 h-[75%]',
        makewithairoute && 'h-full',
        className,
      )}
    >
      <div className={cn('h-[100%] pb-10', makewithairoute && 'scrollbar')}>
        <div
          ref={transcriptRef}
          className={cn(
            'w-[100%] mx-auto bg-red-500/0 transcript-content', // w-[75%]
            translationTargetLanguage.label &&
              !hideTranslatedData &&
              'w-[100%] bg-red-500/0 mx-0',
            (makewithairoute || isInChapter) && 'w-[100%]',
          )}
        >
          <TranscriptProvider>
            <TranscriptList
              showTranslatedData={showTranslatedData}
              translationTargetLanguage={translationTargetLanguage}
              hideTranslatedData={hideTranslatedData}
              makewithairoute={makewithairoute}
              isInChapter={isInChapter}
              active={active}
            />
          </TranscriptProvider>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoTranscript);

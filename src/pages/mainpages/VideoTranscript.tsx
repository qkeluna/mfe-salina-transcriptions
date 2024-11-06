/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/no-unknown-property */
/* eslint-disable react/jsx-no-constructed-context-values */
/* eslint-disable react/no-string-refs */
/* eslint-disable no-lonely-if */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-underscore-dangle */
// import LazyLoader from '@/components/customs/LazyLoader/LazyLoader';
import LearnComponentSkeleton from '@/components/customs/Skeletons/LearnComponentSkeleton';
// import VideoSingleTranscript from '@/components/customs/Transcript/VideoSingleTranscript';
import VideoSingleTranslatedTranscript from '@/components/customs/Transcript/VideoSingleTranslatedTranscript';
// import { useTranslateQuery } from '@/dataServices/salina/getTranslateQuery';
// import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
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
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  ContextType,
  IProgressiveTranscription,
  ISegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useInView } from 'react-intersection-observer';

import VideoSingleTranscriptContainer from '@/components/customs/Transcript/VideoSingleTranscriptContainer';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import {
  getVideoSummaryIDB,
  getVideoTranscriptIDB,
  persistVideoSummaryIDB,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import {
  useLocation,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
import 'react-virtualized/styles.css';
// import { useSearchParams } from 'react-router-dom';

interface Props {
  className?: string;
}

const TranscriptContext: any = createContext(null);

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

const TranscriptList = ({
  showTranslatedData,
  translationTargetLanguage,
  hideTranslatedData,
  makewithairoute,
  isInChapter,
  active,
}: any) => {
  // Access the context
  const context: any = useContext(TranscriptContext);
  const { transcriptDetails } = context; // Destructure to get transcriptDetails
  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { showTimeline } = useTimelineStore(['showTimeline']);
  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);
  // const listRef = React.createRef<List>();
  const prevWidth = useRef<number>(0);

  // const cache = useRef(
  //   new CellMeasurerCache({
  //     fixedWidth: true,
  //     defaultHeight: 300, // Default height for rows
  //   }),
  // );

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
    if (active) {
      const element = document.getElementById(active);

      // console.log(element, active);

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

    // observe width changes of transcriptElement and handle resize
    if (transcriptElement) {
      resizeObserver.observe(transcriptElement);
    }

    // handle window resize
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
    const item = transcript[index];
    const translatedItem = showTranslatedData.find(
      (everyItem: any) => everyItem.segment_idx === item.segment_idx,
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
            // key={`transcript-key-${item.segment_idx}${item.timestamp_text}`}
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
              <VideoSingleTranscriptContainer
                data={item}
                active={active}
                // setTranscription={outletContext?.setTranscription}
                // transcription={outletContext?.transcription}
              />
            )}

            {!translatedItem && !hideTranslatedData && (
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
              !hideTranslatedData && (
                <VideoSingleTranslatedTranscript data={translatedItem} />
              )}
          </div>
        )}
      </CellMeasurer>
    );
  };

  // ... existing code ...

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

  // return transcriptDetails.map((item: any) => {
  //   const translatedItem = showTranslatedData.find(
  //     (everyItem: any) => everyItem.segment_idx === item.segment_idx,
  //   );

  //   return (
  //     <div
  //       key={`transcript-key-${item.segment_idx}${item.timestamp_text}`}
  //       id={item.timestamp_start}
  //       className={cn(
  //         'bg-red-500/0 grid',
  //         translationTargetLanguage.label &&
  //           !hideTranslatedData &&
  //           !makewithairoute &&
  //           !isInChapter &&
  //           'grid-cols-2',
  //       )}
  //     >
  //       {(makewithairoute || isInChapter) && !hideTranslatedData ? null : (
  //         <VideoSingleTranscriptContainer
  //           data={item}
  //           active={active}
  //           // setTranscription={outletContext?.setTranscription}
  //           // transcription={outletContext?.transcription}
  //         />
  //       )}

  //       {!translatedItem && !hideTranslatedData && (
  //         <div className=" h-full w-full overflow-hidden pt-6 px-5 bg-background-translated">
  //           <LearnComponentSkeleton
  //             skeletonNumber={7}
  //             parentClassName="p-0 flex flex-col gap-4"
  //             skeletonClassName="mt-0 w-full"
  //           />
  //         </div>
  //       )}

  //       {translatedItem &&
  //         translationTargetLanguage.label &&
  //         !hideTranslatedData && (
  //           <VideoSingleTranslatedTranscript data={translatedItem} />
  //         )}
  //     </div>
  //   );
  // });
};

const VideoTranscript = ({ className = '' }: Props) => {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const {
    translationTargetLanguage,
    showTranslatedData,
    // isTranslatingTranscript,
    hideTranslatedData,
  } = useTranslatedStore([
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

  // const transcriptDetails = useMemo(
  //   () => transcriptDetailsResponse,
  //   [transcriptDetailsResponse],
  // );

  const [isTranscriptPaginationCalled, setisTranscriptPaginationCalled] =
    useState<boolean>(false);

  const { getTranscript } = syncTranscript();

  const {
    // status,
    setStatus,
    // isTranscriptionComplete,
    currentTranscriptPage,
    totalTranscriptPages,
    cachedTranscriptions,
    setcachedTranscriptions,
    setcurrentTranscriptPage,
    settotalTranscriptPages,
    setTranscription,
  } = useVideoStore([
    // 'status',
    'setStatus',
    // 'isTranscriptionComplete',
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

  const getInitialTranscriptProcess = useCallback(
    async (page: number) => {
      const getInitialTranscript = (await getTranscript({
        process_id: id || '',
        include_fields: ['description', 'process_status'],
        page,
        timestamp_min_range: 2,
      })) as {
        transcribe_timestamps: ISegments[];
        description?: string;
        pagination: {
          page: number;
          timestamp_min_range: number;
          total_number_of_page: number;
        };
        process_status: string;
      };
      setisTranscriptPaginationCalled(true);
      // setcurrentTranscriptPage(getInitialTranscript.pagination.page);
      settotalTranscriptPages(
        getInitialTranscript.pagination.total_number_of_page,
      );

      if (
        page < getInitialTranscript.pagination.total_number_of_page ||
        page === getInitialTranscript.pagination.total_number_of_page
      ) {
        if (
          Object.keys(cachedTranscriptions).includes(
            getInitialTranscript.pagination.total_number_of_page.toString(),
          )
        ) {
          setcurrentTranscriptPage(
            getInitialTranscript.pagination.total_number_of_page,
          );
        } else {
          setcurrentTranscriptPage(getInitialTranscript.pagination.page);
        }
      }
      // setTranscriptionPagination({
      //   page: getInitialTranscript.pagination.page,
      //   timestamp_min_range: 2,
      //   total_number_of_page:
      //     getInitialTranscript.pagination.total_number_of_page,
      // });

      if (getInitialTranscript.process_status === 'done') {
        setStatus('complete');
      }
      if (getInitialTranscript.transcribe_timestamps.length > 0) {
        const parsedInitial = parseInitialTranscript(
          getInitialTranscript.transcribe_timestamps as ISegments[],
        );
        // if (transcription) {
        const currentTranscription = cachedTranscriptions;
        currentTranscription[page] = parsedInitial;
        getVideoTranscriptIDB(id || '').then((value) => {
          if (value && value?.isComplete) return;
          setcachedTranscriptions(currentTranscription);
          setTranscription(
            Object.values(
              currentTranscription,
            ).flat() as IProgressiveTranscription[],
          );
          setTimeout(() => {
            getInitialTranscriptProcess(
              getInitialTranscript.pagination.page + 1,
            );
          }, 1500);
        });

        if (
          getInitialTranscript.pagination.page ===
          getInitialTranscript.pagination.total_number_of_page
        ) {
          persistVideoTranscriptIDB(
            id || '',
            true,
            getInitialTranscript.pagination.page,
            Object.values(currentTranscription).flat() as any[],
          );
        }
        // }
      }

      if (getInitialTranscript.description) {
        getVideoSummaryIDB(id || '').then((value) => {
          if (!value || value === '') {
            if (getInitialTranscript.description) {
              // setBotResponse(getInitialTranscript.description);
              persistVideoSummaryIDB(
                id || '',
                getInitialTranscript.description,
              );
            }
          }
        });
      }
    },
    [cachedTranscriptions, currentTranscriptPage],
  );

  // const memoizedTranscriptDetails = useMemo(() => {
  //   return transcriptDetails.length === 0 && status === 'complete' ? (
  //     <div className="w-full h-full flex items-center justify-center">
  //       <div className="text-2xl font-bold text-text-paragraph invisible">
  //         No Transcript Found
  //       </div>
  //     </div>
  //   ) : (
  //     transcriptDetails.map((item: any) => {
  //       const translatedItem = showTranslatedData.find(
  //         (everyItem: any) => everyItem.segment_idx === item.segment_idx,
  //       );

  //       return (
  //         <div
  //           key={`transcript-key-${item.segment_idx}${item.timestamp_text}`}
  //           id={item.timestamp_start}
  //           className={cn(
  //             'bg-red-500/0 grid',
  //             translationTargetLanguage.label &&
  //               !hideTranslatedData &&
  //               !makewithairoute &&
  //               !isInChapter &&
  //               'grid-cols-2',
  //           )}
  //         >
  //           {(makewithairoute || isInChapter) && !hideTranslatedData ? null : (
  //             <VideoSingleTranscriptContainer
  //               data={item}
  //               active={active}
  //               // setTranscription={outletContext?.setTranscription}
  //               // transcription={outletContext?.transcription}
  //             />
  //           )}

  //           {!translatedItem && !hideTranslatedData && (
  //             <div className=" h-full w-full overflow-hidden pt-6 px-5 bg-background-translated">
  //               <LearnComponentSkeleton
  //                 skeletonNumber={7}
  //                 parentClassName="p-0 flex flex-col gap-4"
  //                 skeletonClassName="mt-0 w-full"
  //               />
  //             </div>
  //           )}

  //           {translatedItem &&
  //             translationTargetLanguage.label &&
  //             !hideTranslatedData && (
  //               <VideoSingleTranslatedTranscript data={translatedItem} />
  //             )}
  //         </div>
  //       );
  //     })
  //   );
  // }, [
  //   transcriptDetails,
  //   status,
  //   hideTranslatedData,
  //   showTranslatedData,
  //   active,
  // ]);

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

  // console.log('HELLo', transcriptDetails);

  return (
    <div
      className={cn(
        'bg-red-400/0 h-[75%]',
        makewithairoute && 'h-full',
        className,
      )}
    >
      <div className={cn('h-[100%] pb-10', makewithairoute && 'scrollbar')}>
        {/* // scrollbar transcripts */}
        <div
          ref={transcriptRef}
          className={cn(
            'w-[100%] mx-auto bg-red-500/0', // w-[75%]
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

          {/* {status === 'complete' &&
            !isTranscriptionComplete &&
            currentTranscriptPage < totalTranscriptPages && (
              <div className="w-full" ref={bottomRef}>
                <LazyLoader parentClassName="bg-transparent" />
              </div>
            )}
          {status !== 'complete' && !isTranscriptionComplete && (
            <LazyLoader parentClassName="bg-transparent" />
          )} */}
        </div>
      </div>
    </div>
  );
};

export default memo(VideoTranscript);

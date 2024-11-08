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
// import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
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

// import VideoCaption from '@/components/customs/CloseCaption/VideoCaption';
import VideoSingleTranslate from '@/components/customs/Translate/VideoTranslate';
import { Skeleton } from '@/components/ui/skeleton';
import {
  calculateWpm,
  calculateWps,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import {
  ContextType,
  IProgressiveTranscription,
  ISegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import {
  useLocation,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
// import LazyLoader from '@/components/customs/LazyLoader/LazyLoader';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import {
  getVideoSummaryIDB,
  getVideoTranscriptIDB,
  persistVideoSummaryIDB,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import { parseInitialTranscript } from '@/lib/helpers/parseTranscript';
import { useInView } from 'react-intersection-observer';
// import { filterTimestamps } from '@/lib/helpers/chunkTimestamps';
import { useTheme } from '@/components/ui/theme-provider';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
import VideoCaptionContainer from './VideoCaptionContainer';

const ClosedCaptionContext: any = createContext(null);

const ClosedCaptionProvider = ({ children }: any) => {
  const { closeCaptionDetails } = transcribeStore([
    'processStatus',
    'closeCaptionDetails',
  ]);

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

const ClosedCaptionList = ({
  showTranslatedCloseCaption,
  active,
  theme,
  translationTargetLanguage,
  hideTranslatedData,
  makewithairoute,
  isInChapter,
  outletContext,
}: any) => {
  // Access the context
  const context: any = useContext(ClosedCaptionContext);
  const { filteredcloseCaptionDetails } = context; // Destructure to get transcriptDetails

  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);

  const { showTimeline } = useTimelineStore(['showTimeline']);
  const prevWidth = useRef<number>(0);

  // const cache = useRef(
  //   new CellMeasurerCache({
  //     fixedWidth: true,
  //     defaultHeight: 200, // Default height for rows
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

      // console.log(element, active);

      if (element && listRef.current !== null) {
        scrollToItem(element.id);
      }
    }
  }, [active, listRef.current]);

  useEffect(() => {
    const handleResize = () => {
      cache.clearAll();
      if (listRef.current) {
        listRef.current.recomputeRowHeights();
      }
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
    const idx = index;
    const item = transcript[index];
    const translatedItem = showTranslatedCloseCaption.find(
      (everyItem: any) => everyItem.segment_idx === item.segment_idx,
    );

    // console.log('HELLO CC');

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
              'grid border-b-[2px] group min-w-0 w-full',
              theme !== 'light' && 'border-b-[1px] border-stroke-card',
              translationTargetLanguage.label &&
                !hideTranslatedData &&
                !makewithairoute &&
                !isInChapter &&
                'grid-cols-2 ',
            )}
            key={key}
            style={style}
            id={item.timestamp_start}
            onLoad={measure}
          >
            <div
              className={cn(
                'w-full flex items-center min-w-0 pt-2',
                (makewithairoute || isInChapter) &&
                  !hideTranslatedData &&
                  'hidden',
              )}
            >
              <VideoCaptionContainer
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
                (makewithairoute || isInChapter) &&
                  'bg-input-and-foreground-main',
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
                      key={`${translatedItem._id}`}
                      parsedCloseCaption={outletContext?.parsedCloseCaption}
                      setParsedCloseCaption={
                        outletContext?.setParsedCloseCaption
                      }
                      active={isActive}
                      data={{
                        ...translatedItem,
                        segment_idx: translatedItem.segment_idx as number,
                        timestamp_wps: calculateWps({
                          text: translatedItem.timestamp_text,
                          endTimeInSec: timestampToSeconds(
                            translatedItem.timestamp_end,
                          ),
                          startTimeInSec: timestampToSeconds(
                            translatedItem.timestamp_start,
                          ),
                        }),
                        timestamp_wpm: calculateWpm({
                          text: translatedItem.timestamp_text,
                          endTimeInSec: timestampToSeconds(
                            translatedItem.timestamp_end,
                          ),
                          startTimeInSec: timestampToSeconds(
                            translatedItem.timestamp_start,
                          ),
                        }),
                      }}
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
            height={window.innerHeight - (showTimeline ? 286 : 150)} // Set the height of the list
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

const VideoCloseCaption = () => {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();
  const id = searchParams.get('processId');
  const outletContext = useOutletContext<ContextType>();

  const [isTranscriptPaginationCalled, setisTranscriptPaginationCalled] =
    useState<boolean>(false);

  const {
    processStatus,
    // setCurrentCloseCaption,
    // chunkedCloseCaptionDetails,
    closeCaptionDetails,
  } = transcribeStore([
    'processStatus',
    // 'setCurrentCloseCaption',
    // 'chunkedCloseCaptionDetails',
    'closeCaptionDetails',
  ]);

  // console.log({ closeCaptionDetails });

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  // console.log({ showTranslatedCloseCaption });

  const { pathname } = useLocation();

  const { getTranscript } = syncTranscript();

  const {
    translationTargetLanguage,
    hideTranslatedData,
    showTranslatedCloseCaption,
    // isTranslatingTranscript,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'showTranslatedCloseCaption',
  ]);

  const {
    // isTranscriptionComplete,
    // status,
    currentTranscriptPage,
    totalTranscriptPages,
    setcurrentTranscriptPage,
    settotalTranscriptPages,
    setStatus,
    cachedTranscriptions,
    setcachedTranscriptions,
    setTranscription,
  } = useVideoStore([
    // 'isTranscriptionComplete',
    // 'status',
    'currentTranscriptPage',
    'totalTranscriptPages',
    'setcurrentTranscriptPage',
    'settotalTranscriptPages',
    'setStatus',
    'cachedTranscriptions',
    'setcachedTranscriptions',
    'setTranscription',
  ]);

  const isSharedVideo = pathname.includes('/video/shared');
  const makewithairoute = pathname.includes('makewithai');
  const isInChapter = pathname.includes('chapter');
  const { theme } = useTheme();

  // const active: any = useMemo(() => {
  //   const item = closeCaptionDetails?.find(
  //     ({ timestamp_end, timestamp_start }: any) =>
  //       isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
  //   );

  //   return item;
  // }, [videoCurrentTime]);

  const { ref: __, inView: bottomInview } = useInView({
    // bottomRef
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

      // console.log(getInitialTranscript.pagination.total_number_of_page);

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

  // useEffect(() => {
  //   if (active?.timestamp_start) {
  //     if (isSharedVideo) {
  //       setCurrentCloseCaption(active?.timestamp_text!);
  //     }
  //     const element = document.getElementById(active?.timestamp_start);

  //     if (element && transcriptRef.current !== null) {
  //       const overflowElement =
  //         transcriptRef.current.parentElement?.parentElement;
  //       const half = (overflowElement?.clientHeight || 0) / 2;
  //       overflowElement?.scrollTo({
  //         top: element.offsetTop - half + 180,
  //         behavior: 'smooth',
  //       });
  //     }
  //   }
  // }, [active?.timestamp_start, transcriptRef.current]);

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

  // const filteredcloseCaptionDetails = useMemo(
  //   () =>
  //     filterTimestamps(
  //       closeCaptionDetails || [],
  //       videoCurrentTime,
  //       120,
  //     ) as ITranscriptTimestamps[],
  //   [closeCaptionDetails, videoCurrentTime],
  // );

  const filteredcloseCaptionDetails = useMemo(
    () => closeCaptionDetails as ITranscriptTimestamps[],
    [closeCaptionDetails],
  );

  // console.log({ closeCaptionDetails });
  // console.log('HELLO');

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
            makewithairoute={makewithairoute}
            isInChapter={isInChapter}
            outletContext={outletContext}
          />
        </ClosedCaptionProvider>
        // filteredcloseCaptionDetails?.map(
        //   (item: ITranscriptTimestamps, idx: number) => {
        //     // const previousCaptionDetails =
        //     //   filteredcloseCaptionDetails[idx - 1];
        //     // const nextCaptionDetails = filteredcloseCaptionDetails[idx + 1];

        //     const translatedItem = showTranslatedCloseCaption.find(
        //       (everyItem) => everyItem.segment_idx === item.segment_idx,
        //     );

        //     // console.log('HELLO CC');

        //     const isActive = item.timestamp_start === active;

        //     return (
        //       <div
        //         className={cn(
        //           'grid border-b-[2px] group min-w-0 w-full bg-red-500/0',
        //           theme !== 'light' && 'border-b-[1px] border-stroke-card',
        //           translationTargetLanguage.label &&
        //             !hideTranslatedData &&
        //             !makewithairoute &&
        //             !isInChapter &&
        //             'grid-cols-2 ',
        //         )}
        //         key={idx}
        //         id={item.timestamp_start}
        //       >
        //         <div
        //           className={cn(
        //             'w-full flex items-center bg-blue-500/0 min-w-0 pt-2',
        //             (makewithairoute || isInChapter) &&
        //               !hideTranslatedData &&
        //               'hidden',
        //           )}
        //         >
        //           <VideoCaptionContainer
        //             mapedIdx={idx}
        //             captionDetails={item}
        //             segment_index={item.segment_idx as number}
        //             active={isActive}
        //             TranslatedSegmentId={translatedItem?._id!}
        //           />
        //         </div>
        //         <div
        //           className={cn(
        //             'w-full min-w-0 bg-background-translated',
        //             (makewithairoute || isInChapter) &&
        //               'bg-input-and-foreground-main',
        //           )}
        //         >
        //           {translationTargetLanguage.label && !hideTranslatedData && (
        //             <div className="h-full min-w-0">
        //               {!translatedItem && (
        //                 <div className="space-y-2 mt-5 px-2">
        //                   <Skeleton className="h-[1rem] w-full" />
        //                   <Skeleton className="h-[1rem] w-full" />
        //                 </div>
        //               )}

        //               {translatedItem && (
        //                 <VideoSingleTranslate
        //                   key={`${translatedItem._id}`}
        //                   parsedCloseCaption={outletContext?.parsedCloseCaption}
        //                   setParsedCloseCaption={
        //                     outletContext?.setParsedCloseCaption
        //                   }
        //                   active={isActive}
        //                   data={{
        //                     ...translatedItem,
        //                     segment_idx: translatedItem.segment_idx as number,
        //                     timestamp_wps: calculateWps({
        //                       text: translatedItem.timestamp_text,
        //                       endTimeInSec: timestampToSeconds(
        //                         translatedItem.timestamp_end,
        //                       ),
        //                       startTimeInSec: timestampToSeconds(
        //                         translatedItem.timestamp_start,
        //                       ),
        //                     }),
        //                     timestamp_wpm: calculateWpm({
        //                       text: translatedItem.timestamp_text,
        //                       endTimeInSec: timestampToSeconds(
        //                         translatedItem.timestamp_end,
        //                       ),
        //                       startTimeInSec: timestampToSeconds(
        //                         translatedItem.timestamp_start,
        //                       ),
        //                     }),
        //                   }}
        //                 />
        //               )}
        //             </div>
        //           )}
        //         </div>
        //       </div>
        //     );
        //   },
        // )
      ),
    [
      filteredcloseCaptionDetails,
      active,
      hideTranslatedData,
      showTranslatedCloseCaption,
    ],
  );

  return (
    <div
      className={cn(
        'bg-red-400/0 h-[78%]',
        (isSharedVideo || makewithairoute || isInChapter) && 'h-full',
      )}
    >
      <div
        className={cn(
          ' h-full',
          (isSharedVideo || makewithairoute || isInChapter) && 'scrollbar',
        )}
      >
        {/* overflow-x-auto scrollbar */}
        <div className="flex gap">
          <div ref={transcriptRef} className="flex-grow grid">
            {/** chunkedCloseCaptionDetails */}
            {ClosedCaptionMemo}

            {/* {status === 'complete' &&
              !isTranscriptionComplete &&
              currentTranscriptPage < totalTranscriptPages && (
                <div
                  className={cn(
                    'w-full',
                    translationTargetLanguage.label &&
                      !hideTranslatedData &&
                      'grid grid-cols-2',
                  )}
                >
                  <div className="w-full" ref={bottomRef}>
                    <LazyLoader parentClassName="bg-transparent" />
                  </div>
                  {translationTargetLanguage.label && !hideTranslatedData && (
                    <div className="w-full">
                      <LazyLoader parentClassName="bg-transparent" />
                    </div>
                  )}
                </div>
              )}

            {status !== 'complete' && !isTranscriptionComplete && (
              <div
                className={cn(
                  'w-full',
                  translationTargetLanguage.label &&
                    !hideTranslatedData &&
                    'grid grid-cols-2',
                )}
              >
                <div className="w-full">
                  <LazyLoader parentClassName="bg-transparent" />
                </div>
                {translationTargetLanguage.label && !hideTranslatedData && (
                  <div className="w-full">
                    <LazyLoader parentClassName="bg-transparent" />
                  </div>
                )}
              </div>
            )} */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoCloseCaption);

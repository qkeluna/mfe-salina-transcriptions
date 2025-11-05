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
import { SkeletonComponent } from '@/components/customs/Skeletons/SkeletonComponent';
import ExplainPopover from '@/components/customs/Transcript/ExplainPopover';
import VideoSingleTranslate from '@/components/customs/Translate/VideoTranslate';
import { useEditingContext } from '@/components/customs/Wrappers/EditingContext';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import batchUpdate from '@/dataServices/salina/new-workflow/batchUpdate';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useCaclulateAutoSizerHieght } from '@/hooks/useCaclulateAutoSizerHieght';
import { useExplainSalina } from '@/hooks/useExplainSalina';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useRefetchTranscriptById } from '@/hooks/useRefetchTranscriptById';
import useResetEdits from '@/hooks/useResetEdits';
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
import {
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import { getLanguageISOCode, populateWords } from '@/lib/helpers/stringHelpers';
import { SyncingStatus } from '@/lib/typings/ICommon';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { PendingSegmentEdits } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { TranslatedCloseCaption } from '@/lib/typings/salinaV2/ISalinaTranslated';
import { cn, getTranslationService } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { ContextType, useVideoStore } from '@/zustand/stores/videoStore';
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
import { useQueryClient } from 'react-query';
import {
  useLocation,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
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

  const { calculateAutoSizerHeight } = useCaclulateAutoSizerHieght();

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
              'group grid h-[10rem] w-full min-w-0 border-b-[2px] border-stroke-card',
              (theme !== 'light' || makewithsalinaroute) &&
                'border-b-[1px] border-stroke-card',
              translationTargetLanguage.label &&
                !hideTranslatedData &&
                !makewithsalinaroute &&
                !isInChapter &&
                'grid-cols-2',
              (isTranscriptEditing || isTranslationsEditing) &&
                index === filteredcloseCaptionDetails.length - 1 &&
                'pb-0',
            )}
            key={key}
            style={style}
            id={item.timestamp_start}
            onLoad={measure}
          >
            <div
              className={cn(
                'duration-250 flex w-full min-w-0 pt-2',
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
                  `border-x ${isTyping ? 'border-accent-main' : 'border-icon-main'} transcript-container-editable z-[101]`,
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
                hideTranslatedData && 'hidden',
              )}
            >
              {translationTargetLanguage.label && !hideTranslatedData && (
                <div className="h-full min-w-0">
                  {!translatedItem && (
                    <div className="mt-5 space-y-2 px-2">
                      <SkeletonComponent height={16} width="100%" count={2} />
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
            className={cn(
              'scrollbar',
              makewithsalinaroute && '!h-[calc(100vh-105px)]',
            )}
            width={width} // Set the width of the list
            height={calculateAutoSizerHeight({ customTimelineHeight: 285 })}
            // height={
            //   window.innerHeight -
            //   (showTimeline && !makewithsalinaroute ? 286 : 150) +
            //   21
            // } // Set the height of the list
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
    isTranslationsEditing,
    videoDetails,
    reprocessLanguage,
  } = transcribeStore([
    'processStatus',
    'closeCaptionDetails',
    'isTranscriptEditing',
    'pendingEdits',
    'isSavingEdits',
    'setIsSavingEdits',
    'setCloseCaptionDetails',
    'isTranslationsEditing',
    'videoDetails',
    'reprocessLanguage',
  ]);

  const { resetEdits } = useResetEdits();

  const { setEditingHandlers } = useEditingContext();

  // Text selection and explain functionality
  const {
    selectedText,
    selectionRect,
    selectionContainer,
    showExplainPopover,
    handleTextSelection,
    handleExplain,
    handleDirectQuery,
    handlePopoverClose,
    isChatVisible,
    isBotTyping,
    handleGetWordIds,
  } = useExplainSalina({
    containerSelector:
      '[id^="single-closecaption-container-"], [id^="single-translated-closecaption-container-"]',
    contentType: 'close caption',
  });

  const { batchUpdateSegment, batchUpdateTranslatedSegment } = batchUpdate();
  const { editMissingTranscriptMutation } = syncTranscript();
  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { mutate: editMissingSegmentMute } = editMissingTranscriptMutation();

  const {
    refetchAllTranslatedTranscripts,
    getOverlappingTranscripts,
    refetchAllOriginalTranscripts,
    refetchAllDataTypes,
    clearSyncingStatus,
  } = useRefetchTranscriptById();

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const targetTranslationISOCode = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');

  const {
    translationTargetLanguage,
    hideTranslatedData,
    showTranslatedCloseCaption,
    isWordCountMatch,
    setShowTranslatedCloseCaption,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'showTranslatedCloseCaption',
    'isWordCountMatch',
    'setShowTranslatedCloseCaption',
  ]);

  const originalHighlightSearch = useHighlightSearch('original');
  const translatedHighlightSearch = useHighlightSearch('translated');

  const { original, translated } = useHighlightSearchStore([
    'original',
    'translated',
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

  // Handle scanning for original close captions
  useEffect(() => {
    if (closeCaptionDetails?.length && original.query) {
      const transcript = closeCaptionDetails.map((item: any, idx: number) => ({
        ...item,
        _mapped_index: idx,
      }));
      originalHighlightSearch.scanParagraphsForHighlights(
        transcript,
        original.query,
      );
    }
  }, [
    closeCaptionDetails,
    original.query,
    originalHighlightSearch.isMatchCase,
  ]);

  // Handle scanning for translated close captions
  useEffect(() => {
    if (showTranslatedCloseCaption?.length && translated.query) {
      const transcript = showTranslatedCloseCaption.map(
        (item: any, idx: number) => ({
          ...item,
          _mapped_index: idx,
        }),
      );
      translatedHighlightSearch.scanTextForHighlights(
        transcript,
        translated.query,
        'segment_idx',
      );
    }
  }, [
    showTranslatedCloseCaption,
    translated.query,
    translatedHighlightSearch.isMatchCase,
  ]);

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
      <div className="mx-auto mt-10 h-[4rem] w-[75%] space-y-[1.5rem] bg-red-500/0">
        {Array.from({ length: 8 }).map((_, idx) => {
          return (
            <LearnComponentSkeleton
              key={`learn-transcript-key-${Math.random() + idx}`}
              skeletonNumber={2}
              parentClassName="p-0 flex flex-col gap-2"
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

  // Handle update for missing segment
  const handleMissingSegmentEdits = async (missingSegmentEdits: any[]) => {
    if (missingSegmentEdits.length > 0) {
      let completedCount = 0;

      await new Promise<void>((resolve, reject) => {
        missingSegmentEdits.forEach((edit) => {
          editMissingSegmentMute(
            {
              process_id: processId || '',
              language_code_iso:
                reprocessLanguage.value ||
                getLanguageISOCode(videoDetails?.transcribe_language),
              timestamp_text: edit.timestamp_text,
              timestamp_start: edit.timestamp_start,
              timestamp_end: edit.timestamp_end,
            },
            {
              onSuccess: () => {
                // update syncing status from 'edited' to 'synced' for this specific edit
                const updatedCloseCaption = closeCaptionDetails.map(
                  (segment) => {
                    if (segment._id === edit.segment_id) {
                      return {
                        ...segment,
                        syncing_status: 'synced' as const,
                      };
                    }
                    return segment;
                  },
                );

                setCloseCaptionDetails(updatedCloseCaption);

                persistVideoTranscriptCloseCaptionIDB(
                  processId || '',
                  true,
                  0,
                  updatedCloseCaption,
                );

                completedCount += 1;
                if (completedCount === missingSegmentEdits.length) {
                  resolve();
                }
              },
              onError: (error) => {
                reject(error);
              },
            },
          );
        });
      });
    }
  };

  const ClosedCaptionMemo = useMemo(
    () =>
      filteredcloseCaptionDetails?.length === 0 ? (
        <div className="flex h-full w-full items-center justify-center">
          <div className="invisible text-2xl font-bold text-text-paragraph">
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

    // separate missing segment edits from regular edits
    const missingSegmentEdits: typeof latestEdits = [];
    const regularEdits: typeof latestEdits = [];

    latestEdits.forEach((edit) => {
      const segment = closeCaptionDetails.find(
        (s) => s._id === edit.segment_id,
      );

      if (segment?.is_missing_transcript) {
        missingSegmentEdits.push(edit);
      } else {
        regularEdits.push(edit);
      }
    });

    try {
      const updatedCloseCaption = [...closeCaptionDetails];

      let updatedParagraphIds: string[] = [];
      let updatedSentenceIds: string[] = [];

      // handle all edits (both missing and regular) for local state updates
      latestEdits.forEach((edit) => {
        const index = updatedCloseCaption.findIndex(
          (item) => item._id === edit.segment_id,
        );

        if (index !== -1) {
          const segment = updatedCloseCaption[index];

          updatedCloseCaption[index] = {
            ...updatedCloseCaption[index],
            timestamp_text: edit.timestamp_text,
            timestamp_start: edit.timestamp_start,
            timestamp_end: edit.timestamp_end,
            words: populateWords(edit.timestamp_text),
            // for missing segments, mark as edited
            // for regular segments, mark as pending until API call completes
            syncing_status: segment.is_missing_transcript
              ? 'edited'
              : 'pending',
          };
        }

        if (
          !missingSegmentEdits.some(
            (missing) => missing.segment_id === edit.segment_id,
          )
        ) {
          // Check for any overlap between the time ranges of the captions and paragraph
          updatedParagraphIds = getOverlappingTranscripts({
            edit,
            type: 'paragraph',
          });

          // Check for any overlap between the time ranges of the sentences and captions
          updatedSentenceIds = getOverlappingTranscripts({
            edit,
            type: 'sentence',
          });
        }
      });

      setCloseCaptionDetails(updatedCloseCaption);

      persistVideoTranscriptCloseCaptionIDB(
        processId || '',
        true,
        0,
        updatedCloseCaption,
      ).then(() => {
        resetEdits();
        resetReactVirtualized();
      });

      await handleMissingSegmentEdits(missingSegmentEdits);

      await batchUpdateSegment({
        process_id: processId || '',
        segment_updates: regularEdits as PendingSegmentEdits[],
      }).then(async (response) => {
        const responseData = response.data;

        if (responseData.success && responseData.data.segment_timestamps) {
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
                syncing_status: 'synced',
              };
            }
          });

          setTimeout(() => {
            const closeCaptionStatus = updatedCloseCaption.map((item) => ({
              ...item,
              syncing_status:
                item.syncing_status === 'synced' ? '' : item.syncing_status,
            }));

            setCloseCaptionDetails(closeCaptionStatus);
            persistVideoTranscriptCloseCaptionIDB(
              processId || '',
              true,
              0,
              closeCaptionStatus,
            );
          }, 3000);

          await refetchAllOriginalTranscripts({
            processId: processId || '',
            paragraph_ids: updatedParagraphIds,
            sentence_ids: updatedSentenceIds,
          });

          queryClient.invalidateQueries({
            queryKey: ['version-history'],
          });

          if (missingSegmentEdits.length > 0) {
            await refetchAllDataTypes({ dataType: 'all' });
            await clearSyncingStatus();
            resetReactVirtualized();
          }
        }
      });
    } catch (error) {
      console.log('error', error);

      const failedTranscript = closeCaptionDetails.map((item) => ({
        ...item,
        syncing_status:
          item.syncing_status === 'pending' && !item.is_missing_transcript
            ? ('failed' as SyncingStatus)
            : item.syncing_status,
      }));

      setCloseCaptionDetails(failedTranscript);

      persistVideoTranscriptCloseCaptionIDB(
        processId || '',
        true,
        0,
        failedTranscript,
      );

      setIsSavingEdits(false);
    }
  };

  const handleUpdateTranslatedSegment = async () => {
    setIsSavingEdits(true);
    const modelUsed = getTranslationService(isWordCountMatch);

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
      const updatedTranslatedCaption = [...showTranslatedCloseCaption];

      let updatedParagraphIds: string[] = [];
      let updatedSentenceIds: string[] = [];

      latestEdits.forEach((edit) => {
        const index = updatedTranslatedCaption.findIndex(
          (item) => item._id === edit.segment_id,
        );

        if (index !== -1) {
          updatedTranslatedCaption[index] = {
            ...updatedTranslatedCaption[index],
            timestamp_text: edit.timestamp_text,
            timestamp_start: edit.timestamp_start,
            timestamp_end: edit.timestamp_end,
            words: populateWords(edit.timestamp_text),
            syncing_status: 'pending',
          };
        }

        // Check for any overlap between the time ranges of the captions and paragraph
        updatedParagraphIds = getOverlappingTranscripts({
          edit,
          type: 'paragraph',
          isTranslated: true,
        });

        // Check for any overlap between the time ranges of the sentences and captions
        updatedSentenceIds = getOverlappingTranscripts({
          edit,
          type: 'sentence',
          isTranslated: true,
        });
      });

      setShowTranslatedCloseCaption(updatedTranslatedCaption);

      persistVideoTranslationIDB(
        processId || '',
        `${translationService || 'gpt'}-${modelUsed}`,
        targetTranslationISOCode || '',
        updatedTranslatedCaption,
        'close_caption',
      ).then(() => {
        setIsTyping(false);
        resetEdits();
      });

      await batchUpdateTranslatedSegment({
        process_id: processId || '',
        model_used: getTranslationService(isWordCountMatch),
        target_translation_iso_code: targetTranslationISOCode || '',
        segments: latestEdits,
      }).then(async (response) => {
        if (response?.data && response.data.data) {
          setTimeout(async () => {
            await refetchAllTranslatedTranscripts({
              processId: processId || '',
              paragraph_ids: updatedParagraphIds,
              segment_ids: latestEdits.map((item) => item.segment_id),
              sentence_ids: updatedSentenceIds,
              translationTargetLanguage,
            });
          }, 2000);
        }
      });
    } catch (error) {
      console.error('Error updating translated segments:', error);

      const updatedTranslatedData = showTranslatedCloseCaption.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
        };
      });

      setShowTranslatedCloseCaption(updatedTranslatedData);
      persistVideoTranslationIDB(
        processId || '',
        `${translationService || 'gpt'}-${modelUsed}`,
        targetTranslationISOCode || '',
        updatedTranslatedData,
        'close_caption',
      );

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
        const isReprocessModal = !!(event.target as Element).closest(
          '.reprocess-modal',
        );
        const isTranscriptContainer = !!(event.target as Element).closest(
          '.transcript-container-editable',
        );

        if (isVideoContainer) return true;
        if (isToolbarClick) return true;
        if (isInactiveModal) return true;
        if (isReprocessModal) return true;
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

  useEffect(() => {
    setEditingHandlers({
      onTranscriptEditingClose: async () => {
        await handleUpdateSegment();
      },
      onTranslationsEditingClose: async () => {
        await handleUpdateTranslatedSegment();
      },
      isSavingEdit: isSavingEdits,
      location: 'closeCaption',
    });
  }, [setEditingHandlers, isSavingEdits, pendingEdits]);

  // Add event listener for text selection
  useEffect(() => {
    const handleMouseUp = () => {
      // Small delay to allow selection to complete
      setTimeout(() => {
        handleTextSelection();
      }, 10);
    };

    // Add event listener to detect text selection
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('selectionchange', handleTextSelection);

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('selectionchange', handleTextSelection);
    };
  }, [handleTextSelection]);

  return (
    <div
      className={cn(
        'h-[78%] bg-red-400/0',
        (isSharedVideo || makewithsalinaroute || isInChapter) && 'h-full',
      )}
    >
      <div
        className={cn('h-full', (isSharedVideo || isInChapter) && 'scrollbar')}
      >
        <div
          className={cn(
            'gap flex flex-1',
            isTranscriptEditing &&
              hideTranslatedData &&
              'duration-250 pt-2 transition-all ease-in-out',
          )}
        >
          <div
            ref={transcriptRef}
            className={cn(
              'transcript-content grid flex-grow',
              isTranscriptEditing &&
                !isSavingEdits &&
                hideTranslatedData &&
                `border ${isTyping ? 'border-accent-main' : 'border-icon-main'} transcript-container-editable rounded-md`,
            )}
          >
            {ClosedCaptionMemo}
          </div>
        </div>
      </div>

      {/* ExplainPopover component - only show after delay */}
      {showExplainPopover && (
        <ExplainPopover
          selectedText={selectedText}
          rect={selectionRect}
          containerElement={selectionContainer}
          onExplain={handleExplain}
          onClose={handlePopoverClose}
          isChatVisible={isChatVisible}
          onDirectQuery={handleDirectQuery}
          onAskSalina={(_text) => {
            // Placeholder for Ask Salina functionality
            // TODO: Implement Ask Salina functionality
          }}
          isLoading={isBotTyping}
          onGetWordIds={handleGetWordIds}
        />
      )}
    </div>
  );
};

export default memo(VideoCloseCaption);

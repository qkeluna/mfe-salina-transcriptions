/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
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
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import {
  TranscriptData,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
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

import VideoSingleTranscriptContainer from '@/components/customs/Transcript/VideoSingleTranscriptContainer';
import EditingToolbar from '@/components/customs/Transcription/NewWorkflow/EditingToolbar';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import {
  PendingParagraphEdits,
  TranscriptByParagraphs,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { AnimatePresence } from 'framer-motion';
import { useLocation, useSearchParams } from 'react-router-dom';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
import 'react-virtualized/styles.css';
import { persistVideoTranscriptParagraphsIDB } from '@/lib/helpers/localforagehelper';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';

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

  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const transcriptByParagraphsMemo = useMemo(() => {
    return transcriptByParagraphs;
  }, [transcriptByParagraphs]);

  const transcriptDetails = useMemo(
    () => transcriptDetailsResponse,
    [transcriptDetailsResponse],
  );

  return (
    <TranscriptContext.Provider
      value={{ transcriptDetails, transcriptByParagraphsMemo }}
    >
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
 * @param {boolean} props.makewithsalinaroute - Flag for routing with Air.
 * @param {boolean} props.isInChapter - Indicates if the transcript is within a chapter.
 * @param {boolean} props.active - Indicates if the transcript is currently active.
 */
const TranscriptList = ({
  showTranslatedData,
  translationTargetLanguage,
  hideTranslatedData,
  makewithsalinaroute,
  isInChapter,
  active,
  isTranscriptEditing,
}: {
  showTranslatedData: TranscriptData[];
  translationTargetLanguage: SelectedLanguage;
  hideTranslatedData: boolean;
  makewithsalinaroute: boolean;
  isInChapter: boolean;
  active: string;
  isTranscriptEditing: boolean;
}) => {
  const context: any = useContext(TranscriptContext); // Access the context
  const { transcriptByParagraphsMemo } = context; // Destructure to get transcriptDetails
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { showTimeline } = useTimelineStore(['showTimeline']);

  const { addPendingEdit } = transcribeStore(['addPendingEdit']);

  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);
  const [isFirstRenderState, setIsFirstRenderState] = useState<boolean>(true);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const prevWidth = useRef<number>(0);

  const [draggedItem, setDraggedItem] = useState<TranscriptByParagraphs | null>(
    null,
  );

  const [targetItem, setTargetItem] = useState<TranscriptByParagraphs | null>(
    null,
  );

  const [draggedHtmlContent, setDraggedHtmlContent] = useState<string>('');
  const [targetHtmlContent, setTargetHtmlContent] = useState<string>('');

  const [targetStringContent, setTargetStringContent] = useState<string>('');

  const targetMergeIndex = useRef<number>(0);

  const [dragDirection, setDragDirection] = useState<
    'left' | 'right' | 'top' | 'bottom' | null
  >(null);

  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const calculateIndex = (item: string) => {
    const indexFinder = transcriptByParagraphsMemo.findIndex((find: any) => {
      return find.timestamp_start === item;
    });

    return indexFinder;
  };

  const getDragDirection = (
    // e: React.DragEvent<HTMLDivElement>,
    targetId: string,
  ): 'left' | 'right' | 'top' | 'bottom' | null => {
    const targetElement = itemRefs.current.get(targetId);

    if (!targetElement || !targetId) return null;

    // * uncomment this to get the drag direction
    // const rect = targetElement.getBoundingClientRect();
    // const x = e.clientX - rect.left;
    // const y = e.clientY - rect.top;
    // const { width, height } = rect;

    // // Calculate relative position within the element
    // const relativeX = x / width;
    // const relativeY = y / height;

    // // Determine direction based on position
    // if (relativeX < 0.3) return 'left';
    // if (relativeX > 0.7) return 'right';
    // if (relativeY < 0.5) return 'top';
    // return 'bottom';

    return 'left';
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, item: any) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';

    document.dispatchEvent(new CustomEvent('is-dragging', { detail: true }));

    // Set the drag image to be the element itself (follows cursor)
    // const draggedElement = itemRefs.current.get(item.timestamp_start);

    // const target = document.getElementById(
    //   `draggable-transcript-word-container-${item.timestamp_start}`,
    // );

    // console.log(target);

    const targetElement = document.getElementById(item.timestamp_start)
      ?.childNodes[0].childNodes[0].childNodes[0].childNodes[0].childNodes[0]
      .childNodes[0].childNodes[0] as HTMLElement;

    const element = targetElement?.innerHTML;
    const targetContent = targetElement.innerText;

    setDraggedHtmlContent(element);

    setTargetStringContent(targetContent.split('\n').join(' '));

    // if (draggedElement) {
    //   console.log(draggedElement);
    //   // This offset centers the element under the cursor
    //   const rect = draggedElement.getBoundingClientRect();
    //   const offsetX = e.clientX - rect.left;
    //   const offsetY = e.clientY - rect.top;
    //   e.dataTransfer.setDragImage(draggedElement, offsetX, offsetY);
    // }
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    targetId: string,
  ) => {
    e.preventDefault();
    setDragDirection(null);
    targetMergeIndex.current = 0;
    if (!draggedItem || draggedItem._id === targetId) return;

    const transcriptByParagraphs: TranscriptByParagraphs[] =
      transcriptByParagraphsMemo;

    const targetCurrentIndex = transcriptByParagraphs.findIndex(
      (item) => item._id === draggedItem._id,
    );

    const targetNextIndex = transcriptByParagraphs.findIndex(
      (item) => item._id === targetId,
    );

    targetMergeIndex.current = targetCurrentIndex - targetNextIndex;

    if (Math.abs(targetCurrentIndex - targetNextIndex) !== 1) return;

    const direction = getDragDirection(targetId);
    // const direction = getDragDirection(e, targetId);
    setDragDirection(direction);
    setTargetItem(transcriptByParagraphs[targetNextIndex]);

    const targetNode =
      itemRefs.current.get(targetId)?.childNodes[0].childNodes[0].childNodes[0]
        .childNodes[0].childNodes[0].childNodes[0];

    const targetHtmlContent = (targetNode as HTMLElement)?.innerHTML;

    setTargetHtmlContent(targetHtmlContent);
  };

  // Get indicator class based on drag direction
  const getIndicatorClass = (itemId: string) => {
    if (itemId !== targetItem?._id) return '';

    switch (dragDirection) {
      case 'left':
        return 'border-l-[1px] border-primary';
      case 'right':
        return 'border-r-[1px] border-primary';
      case 'top':
        return 'border-t-[0px] border-primary';
      case 'bottom':
        return 'border-b-[0px] border-primary';
      default:
        return '';
    }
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

  // Force recalculation of list when edit mode changes
  useEffect(() => {
    if (listRef.current) {
      if (transcriptByParagraphsMemo.length > 0) {
        cache.clear(transcriptByParagraphsMemo.length - 1, 0);
      }

      listRef.current.recomputeRowHeights();

      resetReactVirtualized();

      setTimeout(() => {
        if (listRef.current) {
          listRef.current.recomputeRowHeights();
        }
      }, 50);
    }
  }, [isTranscriptEditing]);

  const rowRenderer = ({ index, parent, key, style }: any) => {
    // const item = transcript[index];
    const paragraphsData = transcriptByParagraphsMemo[
      index
    ] as TranscriptByParagraphs;

    const translatedItem = showTranslatedData.find((_, idx) => index === idx);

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
            id={paragraphsData.timestamp_start}
            onLoad={measure}
            className={cn(
              'grid',
              translationTargetLanguage.label &&
                !hideTranslatedData &&
                !makewithsalinaroute &&
                !isInChapter &&
                'grid-cols-2',
              hideTranslatedData && 'flex justify-center',
              isTranscriptEditing &&
                index === transcriptByParagraphsMemo.length - 1 &&
                'pb-20',
            )}
          >
            {(makewithsalinaroute || isInChapter) &&
            !hideTranslatedData ? null : (
              <div
                ref={(el) => {
                  if (el) itemRefs.current.set(paragraphsData._id, el);
                  else itemRefs.current.delete(paragraphsData._id);
                }}
                onDragStart={(e) => handleDragStart(e, paragraphsData)}
                onDragOver={(e) => handleDragOver(e, paragraphsData._id)}
                onDragEnd={() => {
                  console.log('drag end');

                  if (targetMergeIndex.current === -1) {
                    const timestampStartElement = document.getElementById(
                      `${draggedItem?._id}-timestamp-start`,
                    )?.innerText;

                    const timestampEndElement = document.getElementById(
                      `${targetItem?._id}-timestamp-end`,
                    )?.innerText;

                    addPendingEdit(draggedItem?._id || '', {
                      type: 'merge',
                      paragraph_id: draggedItem?._id || '',
                      paragraph_text: ``,
                      paragraph_start: draggedItem?.timestamp_start || '',
                      paragraph_end: draggedItem?.timestamp_end || '',
                      htmlContent: ``,
                    });

                    addPendingEdit(targetItem?._id || '', {
                      type: 'merge',
                      paragraph_id: targetItem?._id || '',
                      paragraph_text: targetStringContent || '',
                      paragraph_start: timestampStartElement || '', // draggedItem?.timestamp_start
                      paragraph_end: timestampEndElement || '',
                      htmlContent: `${draggedHtmlContent} ${targetHtmlContent}`,
                    });
                  }

                  if (targetMergeIndex.current === 1) {
                    const timestampEndElement = document.getElementById(
                      `${draggedItem?._id}-timestamp-end`,
                    )?.innerText;

                    const timestampStartElement = document.getElementById(
                      `${targetItem?._id}-timestamp-start`,
                    )?.innerText;

                    addPendingEdit(draggedItem?._id || '', {
                      type: 'merge',
                      paragraph_id: draggedItem?._id || '',
                      paragraph_text: '',
                      paragraph_start: draggedItem?.timestamp_start || '',
                      paragraph_end: draggedItem?.timestamp_end || '',
                      htmlContent: ``,
                    });

                    addPendingEdit(targetItem?._id || '', {
                      type: 'merge',
                      paragraph_id: targetItem?._id || '',
                      paragraph_text: targetItem?.timestamp_text || '',
                      paragraph_start: timestampStartElement || '',
                      paragraph_end: timestampEndElement || '', // draggedItem?.timestamp_end
                      htmlContent: `${targetHtmlContent} ${draggedHtmlContent}`,
                    });
                  }

                  setDragDirection(null);

                  resetReactVirtualized();
                }}
                draggable={isTranscriptEditing}
                // className={`w-[75%] ${paragraphsData.timestamp_end}`}
                // className={`w-[75%] ${paragraphsData.timestamp_end}`}
                className={cn(
                  'w-[75%] relative',
                  !hideTranslatedData && 'w-full',
                  // getIndicatorClass(paragraphsData._id),
                  // 'shadow-[inset_0_-4px_0_blue]',
                  // 'border-2 border-red-500',
                )}
              >
                <>
                  <VideoSingleTranscriptContainer
                    active={active}
                    isTyping={isTyping}
                    setIsTyping={setIsTyping}
                    paragraphsData={paragraphsData}
                    isTranscriptEditing={isTranscriptEditing}
                    index={index}
                    length={transcriptByParagraphsMemo.length}
                  />
                  <div
                    draggable
                    className={cn(
                      'absolute top-0 left-[5%] w-[1px] h-full',
                      getIndicatorClass(paragraphsData._id),
                    )}
                  />
                </>
              </div>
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
                  originalTranscriptData={paragraphsData}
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
            className={cn('scrollbar', isTranscriptEditing && 'z-[1000]')}
            width={width} // Set the width of the list
            height={
              window.innerHeight -
              (showTimeline && !makewithsalinaroute ? 286 : 150)
            } // Set the height of the list
            rowCount={transcriptByParagraphsMemo.length} // Total number of rows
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
  const {
    isTranscriptEditing,
    isTranslationsEditing,
    setIsTranscriptEditing,
    setIsTranslationsEditing,
    pendingEdits,
    processStatus,
    isSavingEdits,
    setIsSavingEdits,
    setPendingEdits,
  } = transcribeStore([
    'isTranscriptEditing',
    'isTranslationsEditing',
    'setIsTranscriptEditing',
    'setIsTranslationsEditing',
    'pendingEdits',
    'processStatus',
    'setIsSavingEdits',
    'isSavingEdits',
    'setPendingEdits',
  ]);
  const { setSentencesDetails, setCallSentences } = useIdiomsStore([
    'setSentencesDetails',
    'setCallSentences',
  ]);
  const { batchUpdateParagraphMutation } = syncTranscript();

  const {
    mutate: batchUpdateParagraphMute,
    isLoading: isBatchUpdateParagraphLoading,
  } = batchUpdateParagraphMutation();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { translationTargetLanguage, hideTranslatedData, showTranslatedData } =
    useTranslatedStore([
      'translationTargetLanguage',
      'hideTranslatedData',
      'translatedParagraphs',
      'showTranslatedData',
    ]);
  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInChapter = pathname.includes('chapter');

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const { transcriptByParagraphs, setTranscriptByParagraphs } =
    transcriptionStore(['transcriptByParagraphs', 'setTranscriptByParagraphs']);

  const transcriptDetailsMemo = useMemo(() => {
    return transcriptByParagraphs || [];
  }, [transcriptByParagraphs]);

  const active: any = useMemo(() => {
    const item: any = transcriptDetailsMemo?.find(
      ({ timestamp_end, timestamp_start }) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item?.timestamp_start;
  }, [videoCurrentTime]);

  const handleUpdateParagraph = async () => {
    setIsSavingEdits(true);
    const paragraphIds = Object.keys(pendingEdits);

    const latestEdits = paragraphIds.map((paragraphId) => {
      const editsForParagraph = pendingEdits[paragraphId];
      const latestEdit = editsForParagraph[editsForParagraph.length - 1];

      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = latestEdit.htmlContent;

      // Extract text content
      const extractedText = tempDiv.textContent || tempDiv.innerText || '';

      return {
        type: latestEdit.type || 'edit',
        paragraph_id: latestEdit.paragraph_id,
        paragraph_text: extractedText,
        ...(latestEdit.paragraph_start && {
          paragraph_start: latestEdit.paragraph_start,
        }),
        ...(latestEdit.paragraph_end && {
          paragraph_end: latestEdit.paragraph_end,
        }),
      };
    });

    const filteredPayload = latestEdits.filter(
      (p) => !(p.type === 'merge' && p.paragraph_text.trim() === ''),
    );

    // replace by mutation since it has loading state built in
    batchUpdateParagraphMute(
      {
        process_id: processId || '',
        paragraph_updates: filteredPayload as PendingParagraphEdits[],
      },
      {
        onSuccess: async (response) => {
          console.log('response', response);

          const responseData = response.data;

          if (responseData && responseData.paragraph_timestamps) {
            const clonedTranscript = transcriptByParagraphs;

            const transformedResponse = responseData.paragraph_timestamps.map(
              (item) => {
                return {
                  ...item,
                  timestamp_text: item.paragraph_text,
                  words: item.words.map((word) => {
                    return {
                      ...word,
                      timestamp_text: word.word || word.timestamp_text,
                    };
                  }),
                };
              },
            );

            const updatedTranscript = clonedTranscript.map(
              (clonedParagraph) => {
                const matchedParagraph = transformedResponse.find(
                  (apiParagraph) =>
                    apiParagraph.paragraph_id === clonedParagraph._id,
                );

                const matchOldParagraph = transformedResponse.find(
                  (apiParagraph) =>
                    apiParagraph.paragraph_old_id === clonedParagraph._id,
                );

                // add condition if merge since merge will be diffrent or new id, the old id should be in response, to check where to replace the new merged paragraph

                // (if apiParagraph.old_id === clonedParagraph._id) replace the old object with the new object

                if (matchOldParagraph) {
                  return {
                    ...clonedParagraph,
                    _id: matchOldParagraph.paragraph_id,
                    timestamp_start: matchOldParagraph.words[0].timestamp_start,
                    timestamp_end:
                      matchOldParagraph.words.at(-1)?.timestamp_end || '',
                    timestamp_text: matchOldParagraph.paragraph_text,
                    words: matchOldParagraph.words,
                  };
                }

                if (matchedParagraph) {
                  return {
                    ...clonedParagraph,
                    timestamp_text: matchedParagraph.paragraph_text,
                    words: matchedParagraph.words.map((word) => {
                      return {
                        //* make sure to transform the word key with timestamp_text
                        ...word,
                        timestamp_text: word.word || word.timestamp_text,
                      };
                    }),
                  };
                }

                return clonedParagraph;
              },
            );

            latestEdits.forEach((edit) => {
              if (edit.type === 'merge' && edit.paragraph_text === '') {
                const paragraphIndex = updatedTranscript.findIndex(
                  (p) => p._id === edit.paragraph_id,
                );

                if (paragraphIndex !== -1) {
                  updatedTranscript[paragraphIndex] = {
                    ...updatedTranscript[paragraphIndex],
                    timestamp_text: '',
                    words: [],
                  };
                }
              }
            });

            const filteredMergeParagraphs = updatedTranscript.filter(
              (paragraph) => paragraph.timestamp_text !== '',
            );

            persistVideoTranscriptParagraphsIDB(
              processId || '',
              true,
              0,
              filteredMergeParagraphs,
            ).then(() => {
              document.dispatchEvent(new CustomEvent('refetch-segments'));
              document.dispatchEvent(new CustomEvent('refetch-sentences'));
              setSentencesDetails([]);
              setCallSentences(true);

              setTranscriptByParagraphs(filteredMergeParagraphs);

              setIsTranscriptEditing(false);
              setIsSavingEdits(false);
              setPendingEdits({});

              resetReactVirtualized();
            });
          }
        },

        onError: (error) => {
          console.log('error', error);
          setIsSavingEdits(false);
        },
      },
    );

    // try {
    //   await batchUpdateParagraph({
    //     process_id: processId || '',
    //     paragraph_updates: filteredPayload as PendingParagraphEdits[],
    //   })
    //     .then((response) => {
    //       const responseData = response.data;

    //       if (responseData.success && responseData.data.paragraph_timestamps) {
    //         const clonedTranscript = transcriptByParagraphs;

    //         const apiResponseResult = responseData.data.paragraph_timestamps;

    //         const updatedTranscript = clonedTranscript.map((paragraph) => {
    //           const matchedParagraph = apiResponseResult.find(
    //             (apiParagraph) => apiParagraph.paragraph_id === paragraph._id,
    //           );

    //           // add condition if merge since merge will be diffrent or new id, the old id should be in response, to check where to replace the new merged paragraph

    //           if (matchedParagraph) {
    //             return {
    //               ...paragraph,
    //               timestamp_text: matchedParagraph.paragraph_text,
    //               words: matchedParagraph.words.map((word) => {
    //                 return {
    //                   ...word,
    //                   timestamp_text: word.word || word.timestamp_text,
    //                 };
    //               }),
    //             };
    //           }

    //           return paragraph;
    //         });

    //         latestEdits.forEach((edit) => {
    //           if (edit.type === 'merge' && edit.paragraph_text === '') {
    //             const paragraphIndex = updatedTranscript.findIndex(
    //               (p) => p._id === edit.paragraph_id,
    //             );

    //             if (paragraphIndex !== -1) {
    //               updatedTranscript[paragraphIndex] = {
    //                 ...updatedTranscript[paragraphIndex],
    //                 timestamp_text: '',
    //                 words: [],
    //               };
    //             }
    //           }
    //         });

    //         resetReactVirtualized();

    //         persistVideoTranscriptParagraphsIDB(
    //           processId || '',
    //           true,
    //           0,
    //           updatedTranscript,
    //         ).then(() => {
    //           document.dispatchEvent(new CustomEvent('refetch-segments'));
    //           document.dispatchEvent(new CustomEvent('refetch-sentences'));
    //           setSentencesDetails([]);
    //           setCallSentences(true);

    //           setTranscriptByParagraphs(updatedTranscript);
    //           resetReactVirtualized();

    //           setIsTranscriptEditing(false);
    //           setIsSavingEdits(false);
    //           setPendingEdits({});

    //           toast({
    //             variant: 'success',
    //             title: 'Transcript updated successfully',
    //             // description: 'Transcript updated successfully',
    //           });
    //         });
    //       }
    //     })
    //     .catch((error) => {
    //       console.log('error', error);
    //       setIsSavingEdits(false);
    //     });
    // } catch (error) {
    //   console.log('error', error);
    //   setIsSavingEdits(false);
    // }
  };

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

  return (
    <div
      className={cn(
        'bg-red-400/0 h-[75%]',
        makewithsalinaroute && 'h-full',
        className,
      )}
    >
      <div className="h-[100%] pb-10">
        <div
          ref={transcriptRef}
          className={cn(
            'w-[100%] mx-auto bg-red-500/0 transcript-content relative', // w-[75%]
            translationTargetLanguage.label &&
              !hideTranslatedData &&
              'w-[100%] bg-red-500/0 mx-0',
            (makewithsalinaroute || isInChapter) && 'w-[100%]',
            isBatchUpdateParagraphLoading && 'opacity-80 pointer-events-none',
          )}
        >
          <TranscriptProvider>
            <TranscriptList
              showTranslatedData={showTranslatedData}
              translationTargetLanguage={translationTargetLanguage}
              hideTranslatedData={hideTranslatedData}
              makewithsalinaroute={makewithsalinaroute}
              isInChapter={isInChapter}
              active={active}
              isTranscriptEditing={isTranscriptEditing}
            />
          </TranscriptProvider>

          <AnimatePresence>
            {isTranscriptEditing && (
              <EditingToolbar
                isTranscriptEditing={isTranscriptEditing}
                isTranslationsEditing={false}
                onTranscriptEditingClose={handleUpdateParagraph}
                position={hideTranslatedData ? 'full' : 'left'}
                isSavingEdit={isSavingEdits}
                location="transcript"
              />
            )}

            {isTranslationsEditing && !hideTranslatedData && (
              <EditingToolbar
                isTranscriptEditing={false}
                isTranslationsEditing={isTranslationsEditing}
                onTranslationsEditingClose={() => {
                  setIsTranslationsEditing(false);
                }}
                position="right"
                isSavingEdit={isSavingEdits}
                location="closeCaption"
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoTranscript);

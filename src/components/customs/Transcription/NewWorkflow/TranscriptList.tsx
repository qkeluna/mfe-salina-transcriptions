/* eslint-disable react/no-unknown-property */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-underscore-dangle */
import LearnComponentSkeleton from '@/components/customs/Skeletons/LearnComponentSkeleton';
import VideoSingleTranscriptContainer from '@/components/customs/Transcript/VideoSingleTranscriptContainer';
import VideoSingleTranslatedTranscript from '@/components/customs/Transcript/VideoSingleTranslatedTranscript';
import { useCaclulateAutoSizerHieght } from '@/hooks/useCaclulateAutoSizerHieght';
import { useExplainSalina } from '@/hooks/useExplainSalina';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { TranscriptByParagraphs } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
import 'react-virtualized/styles.css';
import ExplainPopover from '../../Transcript/ExplainPopover';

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
  // showTranslatedData,
  translationTargetLanguage,
  hideTranslatedData,
  makewithsalinaroute,
  isInChapter,
  active,
  isTranscriptEditing,
}: {
  // showTranslatedData: TranscriptData[];
  translationTargetLanguage: SelectedLanguage;
  hideTranslatedData: boolean;
  makewithsalinaroute: boolean;
  isInChapter: boolean;
  active: string;
  isTranscriptEditing: boolean;
}) => {
  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const { showTranslatedData } = useTranslatedStore(['showTranslatedData']);
  const { calculateAutoSizerHeight } = useCaclulateAutoSizerHieght();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { addPendingEdit } = transcribeStore(['addPendingEdit']);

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
    handleGetWordIds,
    isChatVisible,
    isBotTyping,
  } = useExplainSalina({
    containerSelector:
      '[id^="single-paragraph-container-"], [id^="single-translated-paragraph-container-"]',
    contentType: 'transcript',
  });

  const originalHighlightSearch = useHighlightSearch('original');
  const translatedHighlightSearch = useHighlightSearch('translated');

  const { original, translated } = useHighlightSearchStore([
    'original',
    'translated',
  ]);

  const transcriptByParagraphsMemo = useMemo(() => {
    // filter the merge array

    // const emptyTextIds = Object.entries(pendingEdits)
    //   .filter(([_, edits]) => edits.some((edit) => edit.paragraph_text === ''))
    //   .map(([id]) => id);

    // const filteredParagraphs = transcriptByParagraphs.filter(
    //   (p) => !emptyTextIds.includes(p._id),
    // );

    return transcriptByParagraphs;
  }, [transcriptByParagraphs]);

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

  const dragImageRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, item: any) => {
    const originalRect = e.currentTarget.getBoundingClientRect();
    if (e.dataTransfer && e.currentTarget) {
      // Create a clone of the element for the drag image
      const clone = e.currentTarget.cloneNode(true) as HTMLDivElement;
      clone.style.position = 'absolute';
      clone.style.top = '-1000px';
      clone.style.opacity = '1';
      // clone.style.backgroundColor = 'red';
      clone.style.pointerEvents = 'none';
      clone.style.transform = 'none';
      clone.style.filter = 'none';
      clone.style.boxShadow = 'none';

      clone.style.width = `${originalRect.width}px`;

      document.body.appendChild(clone);

      // Set the drag image to the clone
      e.dataTransfer.setDragImage(clone, 10, 10);

      // Remove the clone after a short delay
      setTimeout(() => {
        document.body.removeChild(clone);
      }, 0);
    }

    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';

    document.dispatchEvent(new CustomEvent('is-dragging', { detail: true }));

    // Set the drag image to be the element itself (follows cursor)
    // const draggedElement = itemRefs.current.get(item.timestamp_start);

    // const target = document.getElementById(
    //   `draggable-transcript-word-container-${item.timestamp_start}`,
    // );

    // console.log(target);

    const targetElement = document.getElementById(
      `single-paragraph-container-${item._id}`,
    ) as HTMLElement;

    // console.log({
    //   targetElements,
    //   innerHTML: targetElements?.innerHTML,
    // });

    // const targetElement = document.getElementById(item.timestamp_start)
    //   ?.childNodes[0].childNodes[0].childNodes[0].childNodes[0].childNodes[0]
    //   .childNodes[0].childNodes[0] as HTMLElement;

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

    // const transcriptByParagraphs: TranscriptByParagraphs[] =
    //   transcriptByParagraphsMemo;

    const parentChildren = document.getElementById('transcript-list-parent')
      ?.children[0] as HTMLElement;

    const { childNodes } = parentChildren;

    const currentList = [];

    for (const child of childNodes) {
      const a =
        child.childNodes[0].childNodes[0].childNodes[0].childNodes[0]
          .childNodes[0].childNodes[0].childNodes[0];

      const targetInnerHtmlContent = (a as HTMLElement)?.innerHTML;

      if (
        child instanceof HTMLElement &&
        targetInnerHtmlContent !== undefined
      ) {
        // ensure it's an Element node
        currentList.push(child.dataset.id as string); // will be an empty string if no id is set
      }
    }

    // const currentListparagraphs = transcriptByParagraphsMemo.map(
    //   (item) => item._id,
    // );

    const targetCurrentIndex = currentList.findIndex(
      (item) => item === draggedItem._id,
    );

    const targetNextIndex = currentList.findIndex((item) => item === targetId);

    targetMergeIndex.current = targetCurrentIndex - targetNextIndex;

    if (Math.abs(targetCurrentIndex - targetNextIndex) !== 1) return;

    const direction = getDragDirection(targetId);

    setDragDirection(direction);
    const listItem = currentList[targetNextIndex];

    const listItemParagraph = transcriptByParagraphsMemo.find(
      (item) => item._id === listItem,
    );

    setTargetItem(listItemParagraph!);

    const targetElement = document.getElementById(
      `single-paragraph-container-${targetId}`,
    ) as HTMLElement;

    // const targetNode =
    //   itemRefs.current.get(targetId)?.childNodes[0].childNodes[0].childNodes[0]
    //     .childNodes[0].childNodes[0].childNodes[0];

    // console.log({ targetElement, targetNode });

    const targetInnerHtmlContent = targetElement?.innerHTML;

    setTargetHtmlContent(targetInnerHtmlContent);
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
    if (active) {
      resetReactVirtualized();
    }
  }, [active]);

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

  // Handle scanning for original transcript
  useEffect(() => {
    if (transcriptByParagraphs?.length && original.query) {
      const transcript = transcriptByParagraphs.map(
        (item: any, idx: number) => ({
          ...item,
          _mapped_index: idx,
        }),
      );
      originalHighlightSearch.scanParagraphsForHighlights(
        transcript,
        original.query,
      );
    }
  }, [
    transcriptByParagraphs,
    original.query,
    originalHighlightSearch.isMatchCase,
  ]);

  // Handle scanning for translated transcript
  useEffect(() => {
    if (showTranslatedData?.length && translated.query) {
      const transcript = showTranslatedData.map((item: any, idx: number) => ({
        ...item,
        _mapped_index: idx,
      }));
      translatedHighlightSearch.scanTextForHighlights(
        transcript,
        translated.query,
        'segment_idx',
      );
    }
  }, [
    showTranslatedData,
    translated.query,
    translatedHighlightSearch.isMatchCase,
  ]);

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

  const rowRenderer = ({ index, parent, key, style }: any) => {
    // const item = transcript[index];

    const paragraphsData = transcriptByParagraphsMemo[
      index
    ] as TranscriptByParagraphs;

    const translatedItem = showTranslatedData.find(
      (item) => item.paragraph_id === paragraphsData._id,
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
            id={paragraphsData.timestamp_start}
            data-id={paragraphsData._id}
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
                'pb-2',
            )}
          >
            {(makewithsalinaroute || isInChapter) &&
            !hideTranslatedData ? null : (
              <>
                <div
                  ref={(el) => {
                    if (el) itemRefs.current.set(paragraphsData._id, el);
                    else itemRefs.current.delete(paragraphsData._id);
                  }}
                  onDragStart={(e) => handleDragStart(e, paragraphsData)}
                  onDragOver={(e) => handleDragOver(e, paragraphsData._id)}
                  onDragEnd={() => {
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

                    // const updatedTranscript = transcriptByParagraphsMemo.filter(
                    //   (item) => {
                    //     return item._id !== draggedItem?._id;
                    //   },
                    // );

                    // console.log({ updatedTranscript });

                    // setTranscriptByParagraphs(updatedTranscript);

                    setDragDirection(null);

                    resetReactVirtualized();
                  }}
                  draggable={isTranscriptEditing}
                  // className={`w-[75%] ${paragraphsData.timestamp_end}`}
                  // className={`w-[75%] ${paragraphsData.timestamp_end}`}
                  className={cn(
                    'relative w-[75%]',
                    !hideTranslatedData && 'w-full',
                    index === 0 &&
                      isTranscriptEditing &&
                      `border-t ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-t-md`,
                    index === transcriptByParagraphsMemo.length - 1 &&
                      isTranscriptEditing &&
                      `border-b ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-b-md`,
                    isTranscriptEditing &&
                      `border-x ${isTyping ? 'border-accent-main' : 'border-icon-main'} transcript-container-editable z-[101]`,
                    getIndicatorClass(paragraphsData._id),
                  )}
                >
                  <VideoSingleTranscriptContainer
                    active={active}
                    isTyping={isTyping}
                    setIsTyping={setIsTyping}
                    paragraphsData={paragraphsData}
                    isTranscriptEditing={isTranscriptEditing}
                    index={index}
                    virtualizedIndex={index}
                  />
                  <div
                    draggable
                    className={cn(
                      'absolute left-[5%] top-0 h-full w-[1px]',
                      getIndicatorClass(paragraphsData._id),
                    )}
                  />
                </div>
                <div
                  ref={dragImageRef}
                  className="rounded-lg bg-purple-800 p-4 font-bold text-white shadow-lg"
                  style={{
                    position: 'absolute',
                    top: '-1000px',
                    left: '-1000px',
                    opacity: 1,
                    pointerEvents: 'none',
                    zIndex: 9999,
                    display: 'block',
                    padding: '1rem',
                    backgroundColor: '#6b46c1',
                    color: 'white',
                    borderRadius: '0.5rem',
                    fontWeight: 'bold',
                    boxShadow: '0 0 10px rgba(0,0,0,0.5)',
                  }}
                >
                  🎯 Custom Drag Preview!
                </div>
              </>
            )}

            {((!translatedItem && !hideTranslatedData) ||
              (translatedItem?.is_reprocess && !hideTranslatedData)) && (
              <div className="h-full w-full overflow-hidden bg-background-translated px-5 pt-6">
                <LearnComponentSkeleton
                  skeletonNumber={7}
                  parentClassName="p-0 flex flex-col gap-2"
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
                  setIsTyping={setIsTyping}
                  isTyping={isTyping}
                  virtualizedIndex={index}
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
    <>
      <AutoSizer disableHeight>
        {({ width }) => {
          return (
            <List
              ref={listRef}
              width={width} // Set the width of the list
              // height={
              //   window.innerHeight -
              //   (showTimeline && !makewithsalinaroute ? 286 : 150) +
              //   +21
              // } // Set the height of the list
              className="scrollbar"
              height={calculateAutoSizerHeight({
                customDefaultHeight: 95,
                customTimelineHeight: 285,
              })} // 95 works for transcript
              rowCount={transcriptByParagraphsMemo.length} // Total number of rows
              rowHeight={cache.rowHeight} // Height of each row (adjust as necessary)
              rowRenderer={rowRenderer} // Function to render each row
              scrollToIndex={active ? calculateIndex(active) : undefined}
              scrollToAlignment="start"
            />
          );
        }}
      </AutoSizer>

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
          onGetWordIds={handleGetWordIds}
          isLoading={isBotTyping}
        />
      )}
    </>
  );
};

export default memo(TranscriptList);

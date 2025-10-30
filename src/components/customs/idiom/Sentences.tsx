/* eslint-disable consistent-return */
/* eslint-disable no-restricted-syntax */
/* eslint-disable react/no-unknown-property */
import { toast } from '@/components/ui/use-toast';
import { useCaclulateAutoSizerHieght } from '@/hooks/useCaclulateAutoSizerHieght';
import { useExplainSalina } from '@/hooks/useExplainSalina';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { removeDuplicateObjectBaseOnTimestamp } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import ExplainPopover from '../Transcript/ExplainPopover';
import { useSentenceProvider } from '../Wrappers/SentenceProvider';
import SingleSentence from './SingleSentence';
// import { TranscribeSentence } from '@/lib/typings/salinaV2/ISalinaTranscribe';

type SentencesProps = {
  active: any;
};

/**
 * Render sentences based on the provided context and active state.
 *
 * @param {Object} outletContext - The context for the outlet.
 * @param {any} active - The active state for the component.
 */
const Sentences = ({ active }: SentencesProps) => {
  const { sentencesDetails, language } = useSentenceProvider() as any;
  // const { language } = useSentenceProvider() as any;

  const { calculateAutoSizerHeight } = useCaclulateAutoSizerHieght();

  const { setTranscription, transcription } = useVideoStore([
    'setTranscription',
    'transcription',
  ]);

  const { isVideoPlaying } = videoPlayerStore(['isVideoPlaying']);

  const { hideTranslatedData, translationTargetLanguage } = useTranslatedStore([
    'hideTranslatedData',
    'translationTargetLanguage',
  ]);

  const { isTranscriptEditing, isTranslationsEditing } = transcribeStore([
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);

  const { translatedSentencesDetails, isRefetchComplete } = useIdiomsStore([
    'translatedSentencesDetails',
    'isRefetchComplete',
  ]);

  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const prevWidth = useRef<number>(0);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const originalHighlightSearch = useHighlightSearch('original');
  const translatedHighlightSearch = useHighlightSearch('translated');

  const { original, translated } = useHighlightSearchStore([
    'original',
    'translated',
  ]);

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
    containerSelector: '[id*="00:"]', // Sentence containers have timestamp IDs
    contentType: 'transcript',
  });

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

  const sortedSentences = useMemo(
    () =>
      dynamicSort(sentencesDetails, [
        { property: 'sentence_idx', order: 'asc' },
      ]),
    [sentencesDetails],
  );

  const calculateIndex = (item: string) => {
    const indexFinder = sortedSentences.findIndex((find: any) => {
      return find.timestamp_start === item;
    });

    return indexFinder;
  };

  const scrollToItem = (item: string) => {
    if (!listRef || !listRef.current) return;
    const index = calculateIndex(item); // figure out what index the item should have
    listRef.current.scrollToRow(index); // second parameter here could be 'auto', 'smart', 'center', 'end', 'start'
  };

  const rowRenderer = ({ index, parent, key, style }: any) => {
    const item = sortedSentences[index];

    const removeDuplicateWords = removeDuplicateObjectBaseOnTimestamp(
      translatedSentencesDetails,
    );

    const mappedIndex = removeDuplicateWords.map((everyItem, idx) => {
      return {
        ...everyItem,
        sentence_idx: idx,
      };
    });

    // const translatedItem = {
    //   sentence_idx: 31,
    //   timestamp_start: '00:03:04.363',
    //   timestamp_end: '00:03:07.083',
    //   chapter: 5,
    //   sentence: "ang sinasabi ng iba, umuulan ng pusa't aso?",
    //   segments: [
    //     {
    //       _id: '67e4ae2717936248e1566ab2',
    //       timestamp_text: "ang sinasabi ng iba, umuulan ng pusa't aso? ",
    //       timestamp_start: '00:03:04.363',
    //       timestamp_end: '00:03:07.083',
    //     },
    //   ],
    //   idioms: [
    //     {
    //       translated_sentence: "it's raining cats and dogs",
    //       translated_fos: "umuulan ng pusa't aso",
    //       suggested_correction: 'Ang sinasabi ng iba, umuulan nang malakas?',
    //       translated_source: "ang sinasabi ng iba, umuulan ng pusa't aso?",
    //       reference: 0,
    //       translated_start_index: 21,
    //       translated_end_index: 41,
    //       replace_start: 0,
    //       replace_end: 42,
    //     },
    //   ],
    // };

    const translatedItem = mappedIndex.find(
      (everyItem) => index === everyItem.sentence_idx,
    );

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
            key={key}
            style={style}
            id={item.timestamp_start}
            className={cn(
              '',
              translationTargetLanguage.label &&
                !hideTranslatedData &&
                'grid grid-cols-2',
            )}
            onLoad={measure}
            onMouseUp={handleTextSelection}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTextSelection();
              }
            }}
          >
            <div
              className={cn(
                'px-[1rem] pb-[2rem] pt-[1rem]',
                index === 0 &&
                  isTranscriptEditing &&
                  !hideTranslatedData &&
                  `border-t ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-t-md`,
                index === sentencesDetails.length - 1 &&
                  isTranscriptEditing &&
                  !hideTranslatedData &&
                  `border-b ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-b-md`,
                isTranscriptEditing &&
                  !hideTranslatedData &&
                  `border-x ${isTyping ? 'border-accent-main' : 'border-icon-main'} transcript-container-editable z-[101]`,
              )}
            >
              <SingleSentence
                mappedIndex={index}
                isActive={isActive}
                sentenceLanguage={language}
                {...item}
                setTranscription={setTranscription}
                transcription={transcription}
                sortedSentences={sortedSentences}
                setIsTyping={setIsTyping}
                sentenceAdded={translatedItem}
                translatedSentencesDetails={translatedSentencesDetails}
              />
            </div>

            {translationTargetLanguage.label && !hideTranslatedData && (
              <div
                className={cn(
                  'bg-background-translated px-[1rem] pt-[1rem]',
                  index === 0 &&
                    isTranslationsEditing &&
                    `border-t ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-t-md`,
                  index === sentencesDetails.length - 1 &&
                    isTranslationsEditing &&
                    `border-b ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-b-md`,
                  isTranslationsEditing &&
                    `border-x ${isTyping ? 'border-accent-main' : 'border-icon-main'} transcript-container-editable z-[101]`,
                )}
              >
                {translatedItem && !translatedItem.refetching ? (
                  <SingleSentence
                    sentenceLanguage={language}
                    isTranslated
                    {...translatedItem}
                    translatedSentencesDetails={translatedSentencesDetails}
                    setIsTyping={setIsTyping}
                    mappedIndex={index}
                    sentenceAdded={item}
                  />
                ) : (
                  <div
                    className={cn(
                      'h-[100%] space-y-[1rem] bg-background-translated',
                    )}
                  >
                    {Array.from({ length: 1 }).map((_, idx) => {
                      return (
                        <SkeletonComponent
                          key={`learn-skeleton-key-${Math.random() + idx}`}
                          className={cn('h-[100%]')}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </CellMeasurer>
    );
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
      resizeObserver.observe(transcriptElement); // observe width changes of transcriptElement and handle resize
    }

    window.addEventListener('resize', handleResize); // handle window resize

    return () => {
      if (transcriptElement) {
        resizeObserver.unobserve(transcriptElement);
      }
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Handle scanning for original sentences
  useEffect(() => {
    if (sortedSentences?.length && original.query) {
      const transcript = sortedSentences.map((item: any, idx: number) => ({
        ...item,
        _mapped_index: idx,
      }));
      originalHighlightSearch.scanParagraphsForHighlights(
        transcript,
        original.query,
      );
    }
  }, [sortedSentences, original.query, originalHighlightSearch.isMatchCase]);

  // Handle scanning for translated sentences
  useEffect(() => {
    if (translatedSentencesDetails?.length && translated.query) {
      const transcript = translatedSentencesDetails.map(
        (item: any, idx: number) => ({
          ...item,
          _mapped_index: idx,
        }),
      );
      translatedHighlightSearch.scanParagraphsForHighlights(
        transcript,
        translated.query,
      );
    }
  }, [
    translatedSentencesDetails,
    translated.query,
    translatedHighlightSearch.isMatchCase,
  ]);

  useEffect(() => {
    if (listRef.current) {
      if (sentencesDetails.length > 0) {
        cache.clear(sentencesDetails.length - 1, 0);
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

  return (
    <>
      <AutoSizer disableHeight>
        {({ width }) => {
          return (
            <List
              ref={listRef}
              className="scrollbar"
              width={width} // Set the width of the list
              // height={window.innerHeight - (showTimeline ? 286 : 150) + 21} // Set the height of the list
              height={calculateAutoSizerHeight({})}
              rowCount={sentencesDetails.length} // Total number of rows
              rowHeight={cache.rowHeight} // Height of each row (adjust as necessary)
              scrollToIndex={
                !isVideoPlaying && active ? calculateIndex(active) : undefined
              }
              rowRenderer={rowRenderer} // Function to render each row
              scrollToAlignment="start" // Ensures the active item is centered
              // scrollingResetTimeInterval={150} // Smooth scroll effect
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
          isLoading={isBotTyping}
          onGetWordIds={handleGetWordIds}
          isRefetchComplete={isRefetchComplete}
        />
      )}
    </>
  );
};

export default memo(Sentences);

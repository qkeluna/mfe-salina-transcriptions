/* eslint-disable consistent-return */
/* eslint-disable no-restricted-syntax */
/* eslint-disable react/no-unknown-property */
import { Skeleton } from '@/components/ui/skeleton';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { ITranscribedSentence } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore, videoPlayerStore } from '@/zustand/stores';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
import { toast } from '@/components/ui/use-toast';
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

  const { showTimeline } = useTimelineStore(['showTimeline']);

  const { setTranscription, transcription } = useVideoStore([
    'setTranscription',
    'transcription',
  ]);

  const { isVideoPlaying } = videoPlayerStore(['isVideoPlaying']);

  const { hideTranslatedData, translationTargetLanguage } = useTranslatedStore([
    'hideTranslatedData',
    'translationTargetLanguage',
  ]);

  const { isTranscriptEditing, isSavingEdits } = transcribeStore([
    'isTranscriptEditing',
    'isSavingEdits',
  ]);

  const { translatedSentencesDetails } = useIdiomsStore([
    'translatedSentencesDetails',
  ]);

  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const prevWidth = useRef<number>(0);
  const [isTyping, setIsTyping] = useState<boolean>(false);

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

    const translate = translatedSentencesDetails.find(
      (everyItem: ITranscribedSentence) =>
        everyItem.sentence_idx === item.sentence_idx,
    );

    const translatedItem = {
      _id: 'id',
      idioms: translate?.idioms || [],
      timestamp_start: translate?.timestamp_start || '',
      timestamp_end: translate?.timestamp_end || '',
      version: 1,
      timestamp_text: translate?.sentence || '',
      sentence: translate?.sentence || '',
      sentence_idx: translate?.sentence_idx || 0,
      segments:
        translate?.segments.map((segment) => {
          return {
            // eslint-disable-next-line no-underscore-dangle
            _id: segment._id,
            timestamp_start: segment.timestamp_start,
            timestamp_end: segment.timestamp_end,
            speaker: segment.speaker,
            version: segment.version,
            words: segment.words,
            timestamp_text: segment.timestamp_text,
            proofread: segment.proofread || false,
            segment_idx: segment.segment_idx,
          };
        }) || [],
    } as any;

    const isActive = item.timestamp_start === active;

    return (
      <CellMeasurer
        cache={cache}
        columnIndex={0}
        // key={key}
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
          >
            <div className="pb-[2rem] pt-[1rem] px-[1rem]">
              <SingleSentence
                isActive={isActive}
                sentenceLanguage={language}
                {...item}
                setTranscription={setTranscription}
                transcription={transcription}
                sortedSentences={sortedSentences}
                isTyping={isTyping}
                setIsTyping={setIsTyping}
              />
            </div>

            {translationTargetLanguage.label && !hideTranslatedData && (
              <div className="bg-background-translated pt-[1rem] px-[1rem]">
                {translatedItem ? (
                  <SingleSentence
                    sentenceLanguage={language}
                    isTranslated
                    {...translatedItem}
                    translatedSentencesDetails={translatedSentencesDetails}
                    isTyping={isTyping}
                    setIsTyping={setIsTyping}
                  />
                ) : (
                  <div
                    className={cn(
                      'h-[100%] space-y-[1rem] bg-background-translated',
                    )}
                  >
                    {Array.from({ length: 1 }).map((_, idx) => {
                      return (
                        <Skeleton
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTranscriptEditing) {
        const isToolbarClick = !!(event.target as Element).closest(
          '[data-editing-toolbar="transcript"]',
        );

        const isVideoContainer = !!(event.target as Element).closest(
          '.video-container',
        );

        if (isVideoContainer) return true;

        if (isToolbarClick) return true;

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

    if (isTranscriptEditing) {
      document.addEventListener('click', handleClickOutside, true);

      return () => {
        document.removeEventListener('click', handleClickOutside, true);
      };
    }
  }, [isTranscriptEditing]);

  return (
    <AutoSizer disableHeight>
      {({ width }) => {
        return (
          <List
            ref={listRef}
            className={cn(
              'scrollbar',
              isTranscriptEditing &&
                !isSavingEdits &&
                `border ${isTyping ? 'border-accent-main' : 'border-icon-main'} z-[101] transcript-container-editable rounded-md`,
            )}
            width={width} // Set the width of the list
            height={window.innerHeight - (showTimeline ? 286 : 150)} // Set the height of the list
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

    // <div className="h-[10rem] scrollbar">
    //   {sortedSentences.map((item) => {
    //     return <p>div</p>;
    //   })}
    // </div>
  );
};

export default memo(Sentences);

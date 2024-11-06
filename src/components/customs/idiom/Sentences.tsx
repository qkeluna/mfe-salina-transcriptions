/* eslint-disable no-restricted-syntax */
/* eslint-disable react/no-unknown-property */
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useEffect, useMemo, useRef } from 'react';
import { AutoSizer, CellMeasurer, List } from 'react-virtualized';
// import { useOutletContext } from 'react-router-dom';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { ContextType } from '@/zustand/stores/videoStore';
import { useSentenceProvider } from '../Wrappers/SentenceProvider';
import SingleSentence from './SingleSentence';

type SentencesProps = {
  outletContext: ContextType;
  active: any;
};

const Sentences = ({ outletContext, active }: SentencesProps) => {
  const { sentencesMemo, language } = useSentenceProvider() as any;

  //   const outletContext = useOutletContext<ContextType>();
  const { showTimeline } = useTimelineStore(['showTimeline']);

  const { hideTranslatedData, translationTargetLanguage } = useTranslatedStore([
    'hideTranslatedData',
    'translationTargetLanguage',
  ]);

  const { translatedSentencesDetails } = useIdiomsStore([
    'translatedSentencesDetails',
  ]);

  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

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

  const sortedSentences = useMemo(
    () =>
      dynamicSort(sentencesMemo, [{ property: 'sentence_idx', order: 'asc' }]),
    [sentencesMemo],
  );

  console.log('sentence sorted', sortedSentences);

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

    const translatedItem = translatedSentencesDetails.find(
      (everyItem) => everyItem.sentence_idx === item.sentence_idx,
    );
    // console.log('HELLO CC');

    const isActive = item.timestamp_start === active;

    // console.log('isActive', isActive);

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
          >
            <div className="pb-[2rem] pt-[1rem] px-[1rem]">
              <SingleSentence
                isActive={isActive}
                sentenceLanguage={language}
                {...item}
                // sentence={item.sentence}
                // sentence_idx={item.sentence_idx}
                // idioms={item.idioms}
                // status={item.status}
                // timestamp_start={item.timestamp_start}
                // timestamp_end={item.timestamp_end}
                // chapter={item.chapter}
                // segments={item.segments}
                // sentenceAdded={translatedItem}
                setTranscription={outletContext?.setTranscription}
                transcription={outletContext?.transcription}
              />
            </div>

            {translationTargetLanguage.label && !hideTranslatedData && (
              <div className="bg-background-translated pt-[1rem] px-[1rem]">
                {translatedItem ? (
                  <SingleSentence
                    sentenceLanguage={language}
                    isTranslated
                    {...translatedItem}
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

  return (
    <AutoSizer disableHeight>
      {({ width }) => {
        return (
          <List
            ref={listRef}
            className="scrollbar"
            width={width} // Set the width of the list
            height={window.innerHeight - (showTimeline ? 286 : 150)} // Set the height of the list
            rowCount={sentencesMemo.length} // Total number of rows
            rowHeight={cache.rowHeight} // Height of each row (adjust as necessary)
            scrollToIndex={active && calculateIndex(active)}
            rowRenderer={rowRenderer} // Function to render each row
            scrollToAlignment="start" // Ensures the active item is centered
            scrollingResetTimeInterval={150} // Smooth scroll effect
          />
        );
      }}
    </AutoSizer>
  );
};

export default Sentences;

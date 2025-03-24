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
import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
// import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useMemo, useRef } from 'react';
import SingleTranslate from '@/components/customs/Translate/Translate';
import { useLocation } from 'react-router-dom';
import Caption from '@/components/customs/CloseCaption/Caption';
import { Skeleton } from '@/components/ui/skeleton';
import { useTheme } from '@/components/ui/theme-provider';

/**
 * This component handles the display of closed captions for a video, including translated captions.
 * It manages the active caption based on the current video playback time and ensures the active caption is scrolled into view.
 */
const CloseCaption = () => {
  const transcriptRef = useRef<HTMLDivElement>(null);

  const { closeCaptionDetails, processStatus, setCurrentCloseCaption } =
    transcribeStore([
      'closeCaptionDetails',
      'processStatus',
      'setCurrentCloseCaption',
    ]);

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const { pathname } = useLocation();

  const { theme } = useTheme();

  const {
    translationTargetLanguage,
    hideTranslatedData,
    showTranslatedCloseCaption,
    isTranslatingTranscript,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'showTranslatedCloseCaption',
    'isTranslatingTranscript',
  ]);

  const isSharedVideo = pathname.includes('/transcriptions/shared');
  const makewithairoute = pathname.includes('makewithai');
  const isInChapter = pathname.includes('chapter');

  const active: any = useMemo(() => {
    const item = closeCaptionDetails?.find(
      ({ timestamp_end, timestamp_start }: any) =>
        isInBetweenCurrent(timestamp_start, timestamp_end, videoCurrentTime),
    );

    return item;
  }, [videoCurrentTime]);

  useEffect(() => {
    if (active?.timestamp_start) {
      if (isSharedVideo) {
        setCurrentCloseCaption(active?.timestamp_text!);
      }
      const element = document.getElementById(active?.timestamp_start);

      if (element && transcriptRef.current !== null) {
        const overflowElement =
          transcriptRef.current.parentElement?.parentElement;
        const half = (overflowElement?.clientHeight || 0) / 2;
        overflowElement?.scrollTo({
          top: element.offsetTop - half + 180,
          behavior: 'smooth',
        });
      }
    }
  }, [active?.timestamp_start, transcriptRef.current]);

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
        <div className="flex gap">
          <div ref={transcriptRef} className="flex-grow grid">
            {closeCaptionDetails?.map(
              // ITranscriptTimestamps instead of any
              (item: any, idx: number) => {
                const previousCaptionDetails = closeCaptionDetails[idx - 1];
                const nextCaptionDetails = closeCaptionDetails[idx + 1];

                const translatedItem = showTranslatedCloseCaption.find(
                  (everyItem) => everyItem.segment_idx === item.segment_idx,
                );

                return (
                  <div
                    className={cn(
                      'grid border-b-[2px] group min-w-0 w-full bg-red-500/0',
                      theme !== 'light' && 'border-b-[1px] border-stroke-card',
                      translationTargetLanguage.label &&
                        !hideTranslatedData &&
                        !makewithairoute &&
                        !isInChapter &&
                        'grid-cols-2 ',
                    )}
                    key={`${item.timestamp_start}${item.timestamp_text}`}
                    id={item.timestamp_start}
                  >
                    <div
                      className={cn(
                        'w-full flex items-center bg-blue-500/0 min-w-0 ',
                        (makewithairoute || isInChapter) &&
                          !hideTranslatedData &&
                          'hidden',
                      )}
                    >
                      <Caption
                        key={`${idx}`}
                        captionDetails={{
                          ...item,
                          segment_idx: item.segment_idx as number,
                        }}
                        previousCaptionDetails={{
                          ...previousCaptionDetails,
                          segment_idx: item.segment_idx as number,
                        }}
                        nextCaptionDetails={{
                          ...nextCaptionDetails,
                          segment_idx: item.segment_idx as number,
                        }}
                        active={active?.timestamp_start}
                        TranslatedSegmentId={translatedItem?._id!}
                      />
                    </div>
                    <div
                      className={cn(
                        'w-full min-w-0 bg-background-500',
                        (makewithairoute || isInChapter) && 'bg-background-100',
                      )}
                    >
                      {translationTargetLanguage.label &&
                        !hideTranslatedData && (
                          <div className="h-full min-w-0">
                            {isTranslatingTranscript && (
                              <div className="space-y-2 mt-5 px-2">
                                <Skeleton className="h-[1rem] w-full" />
                                <Skeleton className="h-[1rem] w-full" />
                              </div>
                            )}

                            {translatedItem && (
                              <SingleTranslate
                                active={active?.timestamp_start}
                                key={`${item.timestamp_start}${item.timestamp_text}`}
                                data={{
                                  ...translatedItem,
                                  segment_idx:
                                    translatedItem?.segment_idx as number,
                                }}
                              />
                            )}
                          </div>
                        )}
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloseCaption;

/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import Icon from '@/assets/icons/Icon';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { cn } from '@/lib/utils';
import '@/styles/TimelineCardStyles.css';
import { ChapterItemType } from '@/zustand/stores/chapterStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  index: number;
  chapters: ChapterItemType;
  endTime: string;
  splitTimestamps?: (totalSeconds: number) => number;
}

const CIRCLE_MIN_WIDTH = 44;

export const TimelineCardChapter = ({
  index,
  chapters,
  endTime,
  splitTimestamps,
}: Props) => {
  const [isInCurrentChapter, setIsInCurrentChapter] = useState(false);
  const {
    setIsVideoPlaying,
    isVideoPlaying,
    playerRef,
    videoCurrentTime,
    setVideoCurrentTime,
  } = videoPlayerStore([
    'setIsVideoPlaying',
    'isVideoPlaying',
    'playerRef',
    'videoCurrentTime',
    'setVideoCurrentTime',
  ]);

  const totalDurationInSeconds = timestampToSeconds(endTime);

  const interval = splitTimestamps
    ? splitTimestamps(totalDurationInSeconds)
    : 20;

  const maxTime = Math.ceil(totalDurationInSeconds / interval) * interval;

  const startPercentage = Math.max(
    0,
    (timestampToSeconds(chapters.timestamp_start) / maxTime) * 95,
  );
  const endPercentage = Math.min(
    100,
    (timestampToSeconds(chapters.timestamp_end) / maxTime) * 95,
  );

  let cardWidth = Math.max(0, endPercentage - startPercentage);

  // calculate timeline width in px to convert percentage to actual px
  const timelinePixelWidth =
    typeof window !== 'undefined' ? window.innerWidth : 1200;
  const cardPixelWidth = (cardWidth / 100) * timelinePixelWidth;

  // if card width is smaller than circle, use min width
  if (cardPixelWidth < CIRCLE_MIN_WIDTH) {
    cardWidth = (CIRCLE_MIN_WIDTH / timelinePixelWidth) * 100;
  }

  const checkIfInCurrentChapter = (): boolean => {
    const activeChapterStart = timestampToSeconds(chapters.timestamp_start);
    const activeChapterEnd = timestampToSeconds(chapters.timestamp_end);

    return (
      videoCurrentTime >= activeChapterStart &&
      videoCurrentTime <= activeChapterEnd
    );
  };

  const moveCurrentTime = (timestamp: string) => {
    const time = timestampToSeconds(timestamp) + 0.01;
    let fixedTime = Number(time.toFixed(2));

    if (fixedTime < 1) {
      fixedTime = 1;
    }

    playerRef.current?.seekTo(fixedTime);
    setVideoCurrentTime(fixedTime);
    setIsVideoPlaying(isVideoPlaying);
  };

  useEffect(() => {
    setIsInCurrentChapter(checkIfInCurrentChapter());
  }, [videoCurrentTime]);

  return (
    <div
      key={
        index +
        timestampToWidth(chapters.timestamp_start!, chapters.timestamp_end!)
      }
      className="absolute z-10 flex cursor-pointer rounded-[4px] px-[0.75px] py-1"
      style={{
        left: `${startPercentage}%`,
        width: `${cardWidth}%`,
        minWidth: `${CIRCLE_MIN_WIDTH}px`,
      }}
      title={chapters.title.replace(/#/g, '')}
      onClick={() => {
        moveCurrentTime(chapters.timestamp_start);
      }}
    >
      {/* Transcript Card */}
      <div className="relative w-full rounded-[4px] py-1">
        <div
          className={cn(
            'card-container active-container flex h-[60px] w-full select-none items-center rounded-[4px] bg-timeline-card text-xs leading-[14.52px] text-text-paragraph hover:bg-timeline-card/80',
            isInCurrentChapter && 'bg-primary-500 hover:bg-[#FE5E5D]',
          )}
        >
          {/* Caption */}
          <div className="flex w-full items-center justify-between overflow-hidden px-2">
            <div className="flex w-full items-center gap-4">
              <p
                className={cn(
                  'rounded-full bg-neutral-100 px-2 py-1 text-[0.938rem] font-semibold text-primary-500',
                  isInCurrentChapter && 'bg-white',
                )}
              >
                {chapters.id + 1}
              </p>

              <ReactMarkdown
                children={chapters.title}
                remarkPlugins={[remarkGfm]}
                components={{
                  h3: ({ children, ...props }) => (
                    <h3
                      className={cn(
                        'line-clamp-2 whitespace-break-spaces break-words text-left text-xs font-semibold text-neutral-300',
                        isInCurrentChapter && 'text-white',
                      )}
                      {...props}
                    >
                      {children}
                    </h3>
                  ),
                  p: ({ children, ...props }) => (
                    <p
                      className={cn(
                        'line-clamp-2 whitespace-break-spaces break-words text-left text-xs font-semibold text-neutral-300',
                        isInCurrentChapter && 'text-white',
                      )}
                      {...props}
                    >
                      {children}
                    </p>
                  ),
                }}
              />
            </div>

            {isInCurrentChapter ? (
              <Icon.Audio4 className="ml-3 w-5 flex-shrink-0 text-white" />
            ) : (
              <Icon.PlayIcon className="ml-3 w-5 flex-shrink-0 text-neutral-300" />
            )}

            {!chapters.title?.length && (
              <div className="align-center flex h-full w-full">
                <div className="w-full border-b-[1px] border-[#8a8a8a] hover:border-[#171719]" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

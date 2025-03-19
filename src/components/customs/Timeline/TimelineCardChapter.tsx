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

  const cardWidth = Math.max(0, endPercentage - startPercentage);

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
    // setVideoPlayer({
    //   ...videoPlayer,
    //   // videoCurrentTime: fixedTime,
    //   videoIsPlaying: videoPlayer.videoIsPlaying,
    // });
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
      className="absolute flex rounded-[4px] py-1 cursor-pointer z-10 px-[0.75px]"
      style={{
        left: `${startPercentage}%`,
        width: `${cardWidth}%`,
      }}
      title={chapters.title.replace(/#/g, '')}
      onClick={() => {
        moveCurrentTime(chapters.timestamp_start);
      }}
    >
      {/* Transcript Card */}
      <div className="w-full relative rounded-[4px] py-1">
        <div
          className={cn(
            'card-container select-none flex h-[60px] w-full items-center rounded-[4px] bg-background-main hover:bg-hover-main text-xs text-text-paragraph leading-[14.52px] active-container',
            isInCurrentChapter && 'bg-primary-500 hover:bg-[#FE5E5D]',
          )}
        >
          {/* Caption */}
          <div className="w-full flex items-center justify-between px-2 overflow-hidden">
            <div className="flex items-center gap-4 w-full">
              <p
                className={cn(
                  'font-semibold text-[0.938rem] text-primary-500 bg-neutral-100 px-2 py-1 rounded-full',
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
                        'text-xs text-neutral-300 font-semibold whitespace-break-spaces break-words text-left line-clamp-2',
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
                        'text-xs text-neutral-300 font-semibold whitespace-break-spaces break-words text-left line-clamp-2',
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
              <Icon.Audio4 className="w-5 ml-3 flex-shrink-0 text-white" />
            ) : (
              <Icon.PlayIcon className="w-5 ml-3 flex-shrink-0 text-neutral-300" />
            )}

            {!chapters.title?.length && (
              <div className="align-center flex h-full w-full">
                <div
                  className={` w-full border-b-[1px] border-[#8a8a8a] hover:border-[#171719]`}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-array-index-key */
import { cn } from '@/lib/utils';
import { ChapterItemType } from '@/zustand/stores/chapterStore';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { Audio4, PlayIcon } from '@/assets/icons';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useMoveTime from '@/hooks/useMoveTime';
import TimeStamps from '../CloseCaption/TimeStamps';

type SingleChapterProps = {
  processId: string;
  chapterNumber: number;
  title: string;
  summary: string[];
  timestamp_start: string;
  timestamp_end: string;
  nextTimeStart: string;
  previousTimeEnd: string;
  active: ChapterItemType | null;
};

const SingleChapter = ({
  processId,
  title,
  summary,
  timestamp_start,
  timestamp_end,
  nextTimeStart,
  previousTimeEnd,
  chapterNumber,
  active,
}: SingleChapterProps) => {
  // const { playerRef, setVideoCurrentTime, setIsVideoPlaying, isVideoPlaying } =
  //   videoPlayerStore([
  //     'setVideoPlayer',
  //     'isVideoPlaying',
  //     'playerRef',
  //     'setVideoCurrentTime',
  //     'setIsVideoPlaying',
  //   ]);

  const { jumpTime } = useMoveTime();

  const strokeColors = ['#F5756A', '#FC2E1B', '#F12917', '#DF4F44'];

  // const moveCurrentTime = (timestamp: string) => {
  //   const time = timestampToSeconds(timestamp) + 0.01;
  //   let fixedTime = Number(time.toFixed(2));

  //   if (fixedTime < 1) {
  //     fixedTime = 1;
  //   }

  //   playerRef.current?.seekTo(fixedTime);
  //   setVideoCurrentTime(fixedTime);
  //   setIsVideoPlaying(isVideoPlaying);
  //   // setVideoPlayer({
  //   //   ...videoPlayer,
  //   //   // videoCurrentTime: fixedTime,
  //   //   videoIsPlaying: videoPlayer.videoIsPlaying,
  //   // });
  // };

  const handleJumpTime = () => {
    jumpTime({ time: timestampToSeconds(timestamp_start), playVideo: true });
  };

  return (
    <div className="grid gap-4 group min-w-0 w-full">
      <div className="flex items-start gap-4 w-full">
        <p
          className={cn(
            'font-semibold text-[0.938rem] text-text-paragraph bg-home-card px-2 h-fit rounded-full flex items-center justify-center cursor-pointer',
            active?.title === title && 'bg-primary-500 text-white',
          )}
          onClick={() => {
            handleJumpTime();
          }}
        >
          {chapterNumber}
        </p>

        <div className="space-y-3 w-full">
          <div className="flex justify-between items-start">
            <ReactMarkdown
              children={title}
              remarkPlugins={[remarkGfm]}
              components={{
                h3: ({ children, ...props }) => (
                  <h3
                    className={cn(
                      'font-semibold text-[0.938rem] text-text-paragraph cursor-pointer',
                      active?.title === title && 'text-primary-500',
                    )}
                    onClick={() => {
                      handleJumpTime();
                    }}
                    {...props}
                  >
                    {children}
                  </h3>
                ),
                p: ({ children, ...props }) => (
                  <p
                    className={cn(
                      'font-semibold text-[0.938rem] text-text-paragraph cursor-pointer',
                      active?.title === title && 'text-primary-500',
                    )}
                    onClick={() => {
                      handleJumpTime();
                    }}
                    {...props}
                  >
                    {children}
                  </p>
                ),
              }}
            />

            <div
              className="cursor-pointer"
              onClick={() => {
                handleJumpTime();
              }}
            >
              {active?.title === title ? (
                <Audio4
                  className="w-5 ml-3 flex-shrink-0"
                  strokeColors={strokeColors}
                />
              ) : (
                <PlayIcon className="w-5 ml-3 flex-shrink-0 text-icon-main" />
              )}
            </div>
          </div>

          {summary.map((paragraph, index) => (
            <ReactMarkdown
              key={`chap-${chapterNumber}-summary-paragraph-${index}`}
              children={paragraph}
              remarkPlugins={[remarkGfm]}
              components={{
                h3: ({ children, ...props }) => (
                  <h3
                    key={`chap-${chapterNumber}-heading-${index}`}
                    className="font-semibold text-[0.938rem] text-text-paragraph"
                    {...props}
                  >
                    {children}
                  </h3>
                ),
                p: ({ children, ...props }) => (
                  <p
                    key={`chap-${chapterNumber}-paragraph-${index}`}
                    className="font-normal text-[0.938rem] leading-[1.75rem] w-full break-words pr-6 mb-6 text-text-paragraph"
                    {...props}
                  >
                    {children}
                  </p>
                ),
              }}
            />
          ))}

          <TimeStamps
            nextStart={nextTimeStart}
            prevEnd={previousTimeEnd}
            payload={{ process_id: processId, timestamp_end, timestamp_start }}
            // onClick={moveCurrentTime}
            start={timestamp_start}
            end={timestamp_end}
          />
        </div>
      </div>
    </div>
  );
};

export default SingleChapter;

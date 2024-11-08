/* eslint-disable no-nested-ternary */
/* eslint-disable import/extensions */
import { Button } from '@/components/ui';
import { addNumberPadding } from '@/lib/helpers/addNumberPadding';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { formatDistanceStrict, intervalToDuration } from 'date-fns';
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import AudioWaveformSkeleton from './AudioWaveformSkeleton';
import GeneratedTimeline from './GeneratedTimeline';
import { TimelineControls } from './TimelineControls';
import TimelineIndicator from './TimelineIndicator';
import TimelineStick from './TimelineStick';
import TimelineTimestamps from './TimelineTimestamps';

interface Props {
  endTime: string;
  onChange: (seekDuration: number) => void;
  duration: number;
  excessTimestampWidth: number;
  onGrab?: () => void;
  onRelease?: () => void;
  showTimeline: boolean;
  // setShowTimeline: React.Dispatch<React.SetStateAction<boolean>>;
  // waveformProgress: number;
  zoomSize: number;
  setZoomSize: React.Dispatch<React.SetStateAction<number>>;
  isWaveformReady: boolean;
  timelineWidth: number;
}

const Timeline = forwardRef(
  (
    {
      timelineWidth,
      zoomSize,
      setZoomSize,
      showTimeline,
      // setShowTimeline,
      endTime,
      onChange,
      duration,
      excessTimestampWidth,
      onGrab,
      onRelease,
      // waveformProgress,
      isWaveformReady,
    }: Props,
    ref: React.ForwardedRef<any>,
  ) => {
    const timelineRef = useRef<HTMLDivElement>(null);
    const timelineCardSectionRef = useRef<HTMLDivElement>(null);
    const timelineTimeStampsRef = useRef<HTMLDivElement>(null);
    const timelineIndicatorRef = useRef<HTMLDivElement>(null);
    const { videoPlayer, videoCurrentTime, setIsVideoPlaying } =
      videoPlayerStore([
        'videoPlayer',
        'videoCurrentTime',
        'setIsVideoPlaying',
      ]);
    const { user } = useAuthStore();
    const { setShowTimeline: setShowTimelineInStore } = useTimelineStore([
      'setShowTimeline',
    ]);
    const { pathname } = useLocation();
    const makewithaiRoute = pathname.includes('makewithai');
    const isInChapter = pathname.includes('chapter');

    const [scroll, setScroll] = useState(true);
    // const { showTimeline, setShowTimeline } = useTimelineStore();

    const handleOnZoom = (type: 'in' | 'out' | 'reset') => {
      setIsVideoPlaying(false);
      // setVideoPlayer({
      //   ...videoPlayer,
      //   videoIsPlaying: false,
      // });
      switch (type) {
        case 'in':
          setZoomSize((prev) => {
            if (prev <= 110) {
              return prev + 10;
            }
            return prev;
          });

          break;
        case 'out':
          setZoomSize((prev) => {
            if (prev >= 70) {
              return prev - 10;
            }
            return prev;
          });

          break;
        case 'reset':
          setZoomSize(85);
          break;
        default:
          break;
      }
    };

    const widthToDuration = (width: number) => {
      return width / zoomSize;
    };

    const handleOnTimelineDrag = (x: number) => {
      let d = widthToDuration(x);

      if (x < 0) d = 0;
      if (x > timelineWidth) d = timelineWidth;

      if (onChange) onChange(d);
    };

    const handleTimeStampClick = (event: { clientX: number }) => {
      if (timelineTimeStampsRef.current) {
        const divBounds = timelineTimeStampsRef.current.getBoundingClientRect();
        const clickX = event.clientX - divBounds.left - zoomSize / 2;

        const divWidth = divBounds.width - zoomSize;
        const positionPercentage = (clickX / divWidth) * 100;

        if (positionPercentage >= 0 && positionPercentage <= 100) {
          // Calculate the corresponding timestamp based on the duration and the position percentage
          const timestamp = (duration * positionPercentage) / 100;

          onChange(timestamp);
        }
      }
    };

    // split timestamps for fixed width in chapter
    const splitTimestamps = (totalSeconds: number): number => {
      if (totalSeconds <= 300) {
        return 5;
      }
      if (totalSeconds <= 900) {
        return 10;
      }
      if (totalSeconds <= 1800) {
        return 15;
      }
      return 20;
    };

    const timestamps = useMemo(() => {
      const [endHours, endMinutes, endSeconds] = endTime
        .split(':')
        .map((i) => +i);

      const [totalClipSeconds] = formatDistanceStrict(
        new Date(2000, 0, 1, 0, 0, 0),
        new Date(2000, 0, 1, endHours, endMinutes, endSeconds),
        {
          unit: 'second',
        },
      ).split(' ');

      let interval;

      if (isInChapter) {
        const numberOfTimestamps = splitTimestamps(+totalClipSeconds);
        interval = Math.max(
          1,
          Math.floor(+totalClipSeconds / numberOfTimestamps),
        );
      } else {
        interval = 1;
      }

      const timeArr: string[] = [];

      for (let i = 0; i <= +totalClipSeconds; i += interval) {
        const { hours, minutes, seconds } = intervalToDuration({
          start: 0,
          end: i * 1000,
        });
        timeArr.push(
          [
            addNumberPadding(hours || 0, 2),
            addNumberPadding(minutes || 0, 2),
            addNumberPadding(seconds || 0, 2),
          ].join(':'),
        );
      }

      const endTimeFormat = [
        addNumberPadding(endHours || 0, 2),
        addNumberPadding(endMinutes || 0, 2),
        addNumberPadding(endSeconds || 0, 2),
      ].join(':');

      if (!timeArr.includes(endTimeFormat)) {
        timeArr.push(endTimeFormat);
      }

      return timeArr;
    }, [endTime, isInChapter]);

    const durationToPixel = useCallback(
      (d: number) => {
        if (isInChapter) {
          //  determine the interval between timestamps and calculate max time to adjust the video duration
          const totalSeconds = timestampToSeconds(endTime);
          const width = timelineRef.current?.offsetWidth || 0;
          const interval = splitTimestamps(totalSeconds);
          const maxTime = Math.ceil(totalSeconds / interval) * interval;

          return (d / maxTime) * width;
        }

        return d * zoomSize;
      },
      [isInChapter, zoomSize],
    );

    useEffect(() => {
      // 'current !== undefined' because if 'current' is equals to '0' then it means current = false
      if (timelineRef.current && videoCurrentTime !== undefined && scroll) {
        timelineRef.current.scrollLeft = durationToPixel(videoCurrentTime);
      }
    }, [videoCurrentTime, scroll]);

    useEffect(() => {
      // update the position of the TimelineIndicator component when video current time changes
      if (timelineIndicatorRef.current && videoCurrentTime !== undefined) {
        const indicatorLeft = durationToPixel(videoCurrentTime);
        timelineIndicatorRef.current.style.left = `${indicatorLeft}px`;
      }
    }, [videoCurrentTime, isInChapter]);

    useEffect(() => {
      if (isInChapter) {
        if (timelineRef.current) {
          timelineRef.current.scrollLeft = 0;
        }
      }
      setScroll(!isInChapter);
    }, [isInChapter]);

    useEffect(() => {
      // @ts-ignore
      if (ref && ref.current && ref.current.options) {
        // @ts-ignore
        // eslint-disable-next-line no-param-reassign
        ref.current.options.minPxPerSec =
          videoPlayer.videoDuration > 600
            ? timelineWidth / videoPlayer.videoDuration + 0.1
            : timelineWidth / videoPlayer.videoDuration;
      }
    }, [zoomSize]);

    const viewportWidth = window.innerWidth;
    const pixelValue = viewportWidth - 62;

    return (
      <div
        className={`bg-background-main text-text-paragraph w-full relative ${makewithaiRoute && 'hidden'}`}
      >
        {/* rounded-md drop-shadow-[0_35px_35px_rgba(0,0,0,0.25)] */}
        <div className="flex items-center justify-start w-full border-t-2 border-b-2 border-solid border-hover-dropdown">
          <Button
            id="show-timeline-button"
            variant="ghost"
            onClick={() => {
              // setShowTimeline(!showTimeline);
              setShowTimelineInStore(!showTimeline);
            }}
            className="underline text-xs font-medium h-6 ml-4 hover:bg-hover-icon hover:text-text-paragraph"
            size="sm"
          >
            {showTimeline ? 'Hide' : 'Show'} Timeline
          </Button>
          {showTimeline && !isInChapter && (
            <TimelineControls
              className="flex items-center justify-end "
              onZoomIn={() => handleOnZoom('in')}
              onZoomOut={() => handleOnZoom('out')}
              //   onReset={() => handleOnZoom('reset')}
            />
          )}
        </div>
        {/* {showTimeline && ( */}
        <motion.div
          // className={`group relative flex flex-col ${
          //   user.token === '' ? 'w-screen' : 'w-[calc(100vw-80px)]'
          // } overflow-hidden`}
          className={cn(
            'group relative flex flex-col overflow-hidden w-[calc(100vw-80px)]',
            user.token === '' && 'w-screen',
            isInChapter && `w-[${pixelValue}]`,
          )}
          initial={{ height: 0 }}
          animate={{
            height: showTimeline ? '126px' : 0,
          }}
          transition={{ duration: 0.5 }}
          ref={timelineRef}
        >
          <div className="flex bg-background-main">
            {isInChapter ? (
              <section
                className="grid h-full shrink-0 grid-cols-1 border-0 border-b border-solid border-gray-500"
                style={{
                  width: pixelValue,
                }}
              >
                <div
                  className="absolute top-0 h-full w-full"
                  ref={timelineIndicatorRef}
                >
                  <TimelineIndicator />
                </div>
                <div className="flex h-full w-full shrink flex-col justify-end bg-background-main ">
                  <TimelineTimestamps
                    timestamps={timestamps}
                    zoomSize={zoomSize}
                    handleTimeStampClick={handleTimeStampClick}
                    timelineTimeStampsRef={timelineTimeStampsRef}
                    isWaveformReady={isWaveformReady}
                  />
                </div>
                <div className="relative w-full bg-input-and-foreground-main h-[54px]">
                  <div
                    className={` absolute left-0 right-[-100px] z-0 ${
                      videoPlayer.videoDuration === 0 && 'hidden'
                    }`}
                  >
                    <GeneratedTimeline
                      endTime={endTime}
                      onChange={onChange}
                      zoomSize={zoomSize}
                      isWaveformReady={isWaveformReady}
                      timelineWholeWidth={pixelValue}
                      splitTimestamps={splitTimestamps}
                    />
                  </div>
                </div>

                <div className="relative">
                  <div
                    className="bg-input-and-foreground-main h-[54px] pl-4 pr-[26px]"
                    ref={ref as React.MutableRefObject<null>}
                    id="waveform"
                  />
                  {!isWaveformReady ? (
                    <div
                      className="absolute top-1/2 left-4 transform -translate-y-1/2 text-xs text-[#b3b3b3]"
                      style={{ width: pixelValue }}
                    >
                      <AudioWaveformSkeleton
                        height={54}
                        width={1000}
                        timelineWidth={pixelValue}
                      />
                    </div>
                  ) : null}
                </div>

                {isWaveformReady && (
                  <TimelineStick
                    timelineWidth={pixelValue}
                    // timelineWidth={timelineWidth + excessTimestampWidth}
                    timelineRef={timelineRef}
                    onDrag={handleOnTimelineDrag}
                    className="absolute bottom-0 z-[11] h-14 rounded-lg bg-transparent"
                    isInChapter
                  />
                )}
              </section>
            ) : (
              <>
                <section className="min-w-[48%] bg-input-custom-textarea" />
                <section
                  ref={timelineCardSectionRef}
                  className=" grid h-full shrink-0 grid-cols-1 border-0 border-b border-solid border-gray-500"
                  style={{
                    width: timelineWidth,
                  }}
                >
                  <TimelineIndicator />
                  <div className=" flex h-full w-full shrink flex-col justify-end bg-background-main">
                    <TimelineTimestamps
                      timestamps={timestamps}
                      zoomSize={zoomSize}
                      handleTimeStampClick={handleTimeStampClick}
                      timelineTimeStampsRef={timelineTimeStampsRef}
                      isWaveformReady={isWaveformReady}
                    />
                  </div>
                  <div className=" relative w-full justify-items-stretch bg-input-custom-textarea h-[54px]">
                    <div
                      className={` absolute left-0 right-[-100px] z-0 ${
                        videoPlayer.videoDuration === 0 && 'hidden'
                      }`}
                    >
                      <GeneratedTimeline
                        endTime={endTime}
                        onChange={onChange}
                        zoomSize={zoomSize}
                        isWaveformReady={isWaveformReady}
                        timelineWholeWidth={timelineWidth}
                        // excessTimestampWidth={excessTimestampWidth}
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <div
                      className="bg-input-and-foreground-main h-[54px] pl-4 pr-[26px]"
                      ref={ref as React.MutableRefObject<null>}
                      id="waveform"
                    />
                    {!isWaveformReady ? (
                      <div
                        className="absolute top-1/2 left-4 transform -translate-y-1/2 text-xs text-[#b3b3b3]"
                        style={{ width: timelineWidth }}
                      >
                        <AudioWaveformSkeleton
                          height={54}
                          width={1000}
                          timelineWidth={timelineWidth}
                        />
                      </div>
                    ) : null}
                  </div>

                  {isWaveformReady && (
                    <TimelineStick
                      timelineWidth={timelineWidth + excessTimestampWidth}
                      timelineRef={timelineRef}
                      onRelease={onRelease}
                      onDrag={handleOnTimelineDrag}
                      onGrab={onGrab}
                      className="active:cursor-grabbing absolute bottom-0 z-[11] h-14  cursor-grabbing rounded-lg bg-transparent hover:cursor-grab"
                    />
                  )}
                </section>
                <section className="min-w-[48%] bg-input-custom-textarea" />
              </>
            )}
          </div>
        </motion.div>
        {/* )} */}
      </div>
    );
  },
);

export default Timeline;

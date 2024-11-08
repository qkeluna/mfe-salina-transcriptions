/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { useTheme } from '@/components/ui/theme-provider';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

interface Props {
  zoomSize: number;
  timestamps: string[];
  // timelineTimeStampsRef: React.RefObject<HTMLDivElement>;
  // handleTimeStampClick: (event: { clientX: number }) => void;
  // isWaveformReady: boolean;
}

const VideoTimelineTimestamps = memo(
  ({
    timestamps,
    zoomSize,
    // handleTimeStampClick,
    // timelineTimeStampsRef,
    // isWaveformReady,
  }: Props) => {
    const { pathname } = useLocation();
    const isInChapter = pathname.includes('chapter');
    const { theme } = useTheme();

    const memoizedTimestamps = useMemo(() => timestamps, [timestamps]);

    const { playerRef } = videoPlayerStore(['playerRef']);

    const handleOnTimelineChange = (seekDuration: number) => {
      if (playerRef && playerRef.current) {
        playerRef.current.seekTo(seekDuration);
      }
    };

    // console.log('HELLO VTT');

    return (
      <div
        className={cn(
          'highlight-none overflow flex pb-1 text-xs text-gray-700',
          isInChapter && 'overflow-hidden w-full flex justify-between',
          theme !== 'light' && 'text-text-paragraph',
        )}
        style={{ paddingLeft: -zoomSize / 2 }}
        // ref={timelineTimeStampsRef}
        // onClick={handleTimeStampClick}
      >
        {memoizedTimestamps.map((time) => (
          <div
            className={cn(
              'grid shrink-0 cursor-pointer place-content-center',
              theme !== 'light' && 'text-text-paragraph',
            )}
            style={{ width: zoomSize }}
            key={time}
            onClick={() => {
              handleOnTimelineChange(
                timestampToSeconds(time.includes('.') ? time : `${time}.000`),
              );
            }}
          >
            {time}
          </div>
        ))}
      </div>
    );
  },
);

export default VideoTimelineTimestamps;

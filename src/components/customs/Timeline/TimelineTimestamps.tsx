/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { useTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';
import React from 'react';
import { useLocation } from 'react-router-dom';

interface Props {
  zoomSize: number;
  timestamps: string[];
  timelineTimeStampsRef: React.RefObject<HTMLDivElement>;
  handleTimeStampClick: (event: { clientX: number }) => void;
  isWaveformReady: boolean;
}

const TimelineTimestamps = ({
  timestamps,
  zoomSize,
  handleTimeStampClick,
  timelineTimeStampsRef,
  isWaveformReady,
}: Props) => {
  const { pathname } = useLocation();
  const isInChapter = pathname.includes('chapter');

  const { theme } = useTheme();

  return (
    <div
      className={cn(
        'highlight-none overflow flex pb-1 text-xs text-gray-700',
        isInChapter && 'overflow-hidden w-full flex justify-between',
      )}
      style={{ paddingLeft: -zoomSize / 2 }}
      ref={timelineTimeStampsRef}
      onClick={isWaveformReady ? handleTimeStampClick : undefined}
    >
      {timestamps.map((time) => (
        <div
          className={cn(
            'grid shrink-0 cursor-pointer place-content-center text-[#171717]',
            theme !== 'light' && 'text-text-paragraph',
          )}
          style={{ width: zoomSize }}
          key={time}
        >
          {time}
        </div>
      ))}
    </div>
  );
};

export default TimelineTimestamps;

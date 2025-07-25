import TimelineIndicatorSVG from '@/assets/timeline_indicator.svg';
import { cn } from '@/lib/utils';
import { useTimelineStore } from '@/zustand/stores/timelineStore';

const TimelineIndicator = () => {
  const { showTimeline } = useTimelineStore(['showTimeline']);

  return (
    <div className={cn(!showTimeline && 'hidden')}>
      <img
        src={TimelineIndicatorSVG}
        alt="indicator"
        width={10}
        height={10}
        className="fixed   z-10 -mr-[6.5px]"
      />
      <div className="fixed ml-[4.6px] z-[9] -mr-0.5 h-[126px] w-[1.5px] bg-text-paragraph/40" />
    </div>
  );
};

export default TimelineIndicator;

import TimelineIndicatorSVG from '@/assets/timeline_indicator.svg';

const TimelineIndicator = () => {
  return (
    <div>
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

// ml - 2;
// ml-[12.4px]
export default TimelineIndicator;

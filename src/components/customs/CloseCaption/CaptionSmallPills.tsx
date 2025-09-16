import { cn } from '@/lib/utils';

interface CaptionPillProps {
  cpl: number | undefined;
  wps?: number;
  wpm?: number;
}

/**
 * Render small caption pills displaying CPL, WPS, and WPM values.
 *
 * @param {number | undefined} cpl - The characters per line value.
 * @param {number} [wpm] - The words per minute value.
 * @param {number} [wps] - The words per second value.
 */
const CaptionSmallPills = ({ cpl, wpm, wps }: CaptionPillProps) => {
  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          'flex-shrink-0 rounded-[6px] !text-xxs font-medium text-placeholder-main outline-none',
          Math.floor(cpl || 0) > 40 && 'text-red-500',
        )}
      >
        {Math.floor(cpl || 0)} CPL
      </div>
      <div className="flex-shrink-0 rounded-[6px] text-xxs font-medium text-placeholder-main outline-none">
        {Math.floor(wps || 0)} WPS
      </div>
      <div className="flex-shrink-0 rounded-[6px] text-xxs font-medium text-placeholder-main outline-none">
        {Math.floor(wpm || 0)} WPM
      </div>
    </div>
  );
};

export default CaptionSmallPills;

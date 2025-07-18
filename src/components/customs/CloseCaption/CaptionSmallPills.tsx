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
    <div className="flex gap-3 items-center">
      <div
        className={cn(
          'outline-none rounded-[6px] font-medium !text-xxs text-placeholder-main flex-shrink-0',
          Math.floor(cpl || 0) > 40 && 'text-red-500',
        )}
      >
        {Math.floor(cpl || 0)} CPL
      </div>
      <div className="outline-none rounded-[6px] font-medium text-xxs text-placeholder-main flex-shrink-0">
        {Math.floor(wps || 0)} WPS
      </div>
      <div className="outline-none rounded-[6px] font-medium text-xxs text-placeholder-main flex-shrink-0">
        {Math.floor(wpm || 0)} WPM
      </div>
    </div>
  );
};

export default CaptionSmallPills;

import { useTheme } from '@/components/ui/theme-provider';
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
  const { theme } = useTheme();

  return (
    <div className="flex gap-[.5rem] items-center">
      <div
        className={cn(
          'bg-[#f8fafc]/0 outline-none rounded-[6px] font-[400] text-[10px] text-[#64748b] flex-shrink-0',
          theme !== 'light' && 'text-placeholder-main',
          Math.floor(cpl || 0) > 40 && 'text-red-500',
        )}
      >
        {Math.floor(cpl || 0)} CPL
      </div>
      <div
        className={cn(
          'bg-[#f8fafc]/0 outline-none rounded-[6px] font-[400] text-[10px] text-[#64748b] flex-shrink-0',
          theme !== 'light' && 'text-placeholder-main',
        )}
      >
        {Math.floor(wps || 0)} WPS
      </div>
      <div
        className={cn(
          'bg-[#f8fafc]/0 outline-none rounded-[6px] font-[400] text-[10px] text-[#64748b] flex-shrink-0',
          theme !== 'light' && 'text-placeholder-main',
        )}
      >
        {Math.floor(wpm || 0)} WPM
      </div>
    </div>
  );
};

export default CaptionSmallPills;

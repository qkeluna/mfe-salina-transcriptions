import highlightPopoverGuideGif from '@/assets/gif/highlight_popover.gif';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { RiQuestionMark } from 'react-icons/ri';

const HighlightPopoverGuide = () => {
  return (
    <TooltipProvider delayDuration={1}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="rounded-full bg-header-card p-2 shadow-highlightPopover">
            <RiQuestionMark className="size-4 text-icon-main" />
          </div>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          align="end"
          showArrow
          className="h-auto w-[438px] rounded bg-[#333333] p-3"
          arrowClassName="fill-[#333333]"
        >
          <div className="flex h-full w-full flex-col gap-3">
            <div className="flex h-[167px] w-[414px] items-center justify-center rounded border-2 border-dashed border-gray-300 bg-gray-200 p-3">
              <img
                src={highlightPopoverGuideGif}
                alt="Highlight Popover Guide GIF"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="space-y-2 text-xs leading-[1.6] text-white">
              <p className="font-medium">
                For each transcript chunk, you can perform the following
                actions:
              </p>
              <div className="space-y-1">
                <p>
                  <span className="font-bold">1. Explain</span> - Get a detailed
                  explanation or summary of the selected transcript section.
                </p>
                <p>
                  <span className="font-bold">2. Ask Salina</span> - Ask
                  specific questions or request clarifications about the
                  highlighted transcript.
                </p>
                <p>
                  <span className="font-bold">3. Reprocess</span> - Reprocess
                  the highlighted transcript to correct or change its detected
                  language for improved accuracy.
                </p>
              </div>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default HighlightPopoverGuide;

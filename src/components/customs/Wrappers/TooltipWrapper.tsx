import {
  Tooltip,
  TooltipContent,
  TooltipContentProps,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { PropsWithChildren } from 'react';

type Props = {
  content: string;
  contentClassname?: string;
  side?: 'left' | 'right' | 'top' | 'bottom';
  hidden?: boolean;
  tooltipContentProps?: TooltipContentProps;
  hasTooltip?: boolean;
  sideOffset?: number;
} & PropsWithChildren;

const TooltipWrapper = ({
  content,
  children,
  contentClassname,
  side,
  hidden,
  tooltipContentProps,
}: Props) => {
  return (
    <TooltipProvider delayDuration={1}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>

        <TooltipContent
          side={side}
          {...tooltipContentProps}
          className={cn(
            'max-w-[250px] border-none text-text-paragraph',
            hidden && 'hidden',
          )}
        >
          <p className={cn('', contentClassname)}>{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default TooltipWrapper;

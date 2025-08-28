import { cn } from '@/lib/utils';
import * as React from 'react';

type CommandProps = React.HTMLAttributes<HTMLDivElement> & {
  className?: string;
};
type CommandInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  className?: string;
  onValueChange?: (value: string) => void;
};

const Command = React.forwardRef<HTMLDivElement, CommandProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-md bg-background-main',
        className,
      )}
      {...props}
    />
  ),
);
Command.displayName = 'Command';

const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(
  ({ className, onValueChange, ...props }, ref) => (
    <div className="flex items-center border-b border-stroke-card px-3">
      <input
        ref={ref}
        className={cn(
          'flex h-10 w-full rounded-md bg-transparent py-3 text-sm text-text-paragraph outline-none placeholder:text-placeholder-main disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        onChange={(e) => onValueChange?.(e.target.value)}
        {...props}
      />
    </div>
  ),
);
CommandInput.displayName = 'CommandInput';

const CommandList = React.forwardRef<HTMLDivElement, CommandProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'max-h-[300px] overflow-y-auto overflow-x-hidden',
        className,
      )}
      {...props}
    />
  ),
);
CommandList.displayName = 'CommandList';

const CommandEmpty = React.forwardRef<HTMLDivElement, CommandProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('py-6 text-center text-sm text-gray-600', className)}
      {...props}
    />
  ),
);
CommandEmpty.displayName = 'CommandEmpty';

const CommandGroup = React.forwardRef<HTMLDivElement, CommandProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'overflow-hidden p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-gray-600',
        className,
      )}
      {...props}
    />
  ),
);
CommandGroup.displayName = 'CommandGroup';

type CommandItemProps = CommandProps & {
  value?: string;
  onSelect?: () => void;
  disabled?: boolean;
};

const CommandItem = React.forwardRef<HTMLDivElement, CommandItemProps>(
  ({ className, value, onSelect, disabled, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm text-text-paragraph outline-none hover:bg-hover-icon',
        className,
        disabled && 'pointer-events-none opacity-50',
      )}
      role="option"
      aria-selected={false}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onSelect?.();
        }
      }}
      tabIndex={0}
      {...props}
    />
  ),
);
CommandItem.displayName = 'CommandItem';

export {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
};

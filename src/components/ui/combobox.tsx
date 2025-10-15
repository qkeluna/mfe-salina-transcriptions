import Button from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import React, { useMemo, useState } from 'react';

// Generic option type
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

// Props interface
export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  contentClassName?: string;
  disabled?: boolean;
  clearable?: boolean;
  defaultValue?: string;
}

export const Combobox: React.FC<ComboboxProps> = ({
  options,
  value: controlledValue,
  onValueChange,
  placeholder = 'Select option...',
  searchPlaceholder = 'Search...',
  emptyMessage = 'No option found.',
  className,
  contentClassName,
  disabled = false,
  clearable = false,
  defaultValue = '',
}) => {
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [searchValue, setSearchValue] = useState('');

  // Use controlled value if provided, otherwise use internal state
  const currentValue =
    controlledValue !== undefined ? controlledValue : internalValue;

  const handleValueChange = (newValue: string) => {
    const finalValue = newValue === currentValue && clearable ? '' : newValue;

    if (controlledValue === undefined) {
      setInternalValue(finalValue);
    }

    onValueChange?.(finalValue);
    setOpen(false);
    setSearchValue(''); // Clear search when selection is made
  };

  const selectedOption = options.find(
    (option) => option.value === currentValue,
  );

  // Filter options based on search value
  const filteredOptions = useMemo(() => {
    if (!searchValue) return options;

    return options.filter((option) =>
      option.label.toLowerCase().includes(searchValue.toLowerCase()),
    );
  }, [options, searchValue]);

  return (
    <Popover
      modal
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) {
          setSearchValue(''); // Clear search when closing
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-full justify-between border-none bg-card-button text-text-paragraph shadow-inputFocused hover:bg-hover-collection-card hover:text-text-paragraph',
            disabled && 'cursor-not-allowed opacity-50',
            className,
          )}
          disabled={disabled}
          childClass="flex-row-reverse justify-between"
          icon={<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0" />}
        >
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'w-full min-w-[var(--radix-popover-trigger-width)] border-none bg-card-button p-0 shadow-inputFocused',
          contentClassName,
        )}
        align="start"
      >
        <Command className="border-none bg-card-button p-0 shadow-inputFocused">
          <CommandInput
            placeholder={searchPlaceholder}
            className="h-9"
            value={searchValue}
            onValueChange={setSearchValue}
          />
          <CommandList>
            {filteredOptions.length === 0 && (
              <CommandEmpty>{emptyMessage}</CommandEmpty>
            )}
            <div className="scrollbar -mx-1 h-auto max-h-[250px] overflow-y-auto">
              <CommandGroup>
                {filteredOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    onSelect={() => handleValueChange(option.value)}
                    className={cn(
                      '',
                      currentValue === option.value &&
                        'pointer-events-none bg-hover-icon opacity-50',
                      option.disabled && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    <span className="flex-1 truncate">{option.label}</span>
                    <Check
                      className={cn(
                        'ml-2 h-4 w-4',
                        currentValue === option.value
                          ? 'opacity-100'
                          : 'opacity-0',
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </div>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

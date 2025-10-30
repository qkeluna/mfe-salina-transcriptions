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
import { Check, ChevronsUpDown, SearchIcon } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { FaStar } from 'react-icons/fa';
import { Separator } from './separator';

// Generic option type
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

// Grouped options type
export interface GroupedComboboxOptions {
  recommended: ComboboxOption[];
  others: ComboboxOption[];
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
  grouped?: boolean;
  groupedOptions?: GroupedComboboxOptions;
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
  grouped = false,
  groupedOptions,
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

  // all options for finding selected option
  const allOptions = useMemo(() => {
    if (grouped && groupedOptions) {
      return [...groupedOptions.recommended, ...groupedOptions.others];
    }
    return options;
  }, [grouped, groupedOptions, options]);

  const selectedOption = allOptions.find(
    (option) => option.value === currentValue,
  );

  // Filter options based on search value
  const filteredOptions = useMemo(() => {
    if (!searchValue) return options;

    return options.filter((option) =>
      option.label.toLowerCase().includes(searchValue.toLowerCase()),
    );
  }, [options, searchValue]);

  // grouped options based on search value
  const filteredGroupedOptions = useMemo(() => {
    if (!grouped || !groupedOptions || !searchValue) return groupedOptions;

    return {
      recommended: groupedOptions.recommended.filter((option) =>
        option.label.toLowerCase().includes(searchValue.toLowerCase()),
      ),
      others: groupedOptions.others.filter((option) =>
        option.label.toLowerCase().includes(searchValue.toLowerCase()),
      ),
    };
  }, [grouped, groupedOptions, searchValue]);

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
      <PopoverTrigger className="reprocess-modal" asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'reprocess-modal w-full justify-between border-none bg-card-button text-text-paragraph shadow-inputFocused hover:bg-hover-collection-card hover:text-text-paragraph',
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
          'reprocess-modal w-full min-w-[var(--radix-popover-trigger-width)] border-none bg-background-main p-0 shadow-inputFocused',
          contentClassName,
        )}
        align="start"
      >
        <Command className="reprocess-modal border-none bg-background-main p-0 shadow-inputFocused">
          <CommandInput
            placeholder={searchPlaceholder}
            className="reprocess-modal h-9 bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
            value={searchValue}
            onValueChange={setSearchValue}
            icon={
              <SearchIcon
                size={16}
                className="aspect-square text-placeholder-main"
              />
            }
            searchTextOffset="pl-8"
          />
          <CommandList>
            {!grouped && filteredOptions.length === 0 && (
              <CommandEmpty>{emptyMessage}</CommandEmpty>
            )}
            {grouped &&
              filteredGroupedOptions &&
              filteredGroupedOptions.recommended.length === 0 &&
              filteredGroupedOptions.others.length === 0 && (
                <CommandEmpty>{emptyMessage}</CommandEmpty>
              )}
            <div className="scrollbar -mx-1 h-auto max-h-[250px] overflow-y-auto">
              {!grouped ? (
                <CommandGroup>
                  {filteredOptions.map((option) => (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      disabled={option.disabled}
                      onSelect={() => handleValueChange(option.value)}
                      className={cn(
                        'reprocess-modal',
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
              ) : (
                <>
                  {filteredGroupedOptions &&
                    filteredGroupedOptions.recommended.length > 0 && (
                      <CommandGroup>
                        <div className="flex items-center gap-2 px-[14px] py-1.5 text-sm font-semibold text-text-paragraph">
                          <FaStar className="size-4 text-[#FFCC00]" />
                          <span>Recommended</span>
                        </div>
                        {filteredGroupedOptions.recommended.map((option) => (
                          <CommandItem
                            key={option.value}
                            value={option.value}
                            disabled={option.disabled}
                            onSelect={() => handleValueChange(option.value)}
                            className={cn(
                              'reprocess-modal',
                              currentValue === option.value &&
                                'pointer-events-none bg-hover-icon opacity-50',
                              option.disabled &&
                                'cursor-not-allowed opacity-50',
                            )}
                          >
                            <span className="flex-1 truncate">
                              {option.label}
                            </span>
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
                    )}
                  <Separator className="bg-stroke-card" />
                  {filteredGroupedOptions &&
                    filteredGroupedOptions.others.length > 0 && (
                      <CommandGroup>
                        <div className="px-[14px] py-1.5 text-sm font-semibold text-text-paragraph">
                          Other Languages
                        </div>
                        {filteredGroupedOptions.others.map((option) => (
                          <CommandItem
                            key={option.value}
                            value={option.value}
                            disabled={option.disabled}
                            onSelect={() => handleValueChange(option.value)}
                            className={cn(
                              'reprocess-modal',
                              currentValue === option.value &&
                                'pointer-events-none bg-hover-icon opacity-50',
                              option.disabled &&
                                'cursor-not-allowed opacity-50',
                            )}
                          >
                            <span className="flex-1 truncate">
                              {option.label}
                            </span>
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
                    )}
                </>
              )}
            </div>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

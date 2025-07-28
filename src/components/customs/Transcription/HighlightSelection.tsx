/* eslint-disable import/no-cycle */
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';

const highlightOptions = [
  {
    value: 'off',
    name: 'Off',
  },
  {
    value: 'option1',
    name: 'Highlight 1',
  },
  {
    value: 'option2',
    name: 'Highlight 2',
  },
  {
    value: 'option3',
    name: 'Highlight 3',
  },
] as const;

export type HighlightOptionValue = (typeof highlightOptions)[number]['value'];

/**
 * Render a selection dropdown for highlight options.
 * Allows users to choose a highlight setting from predefined options.
 */
const HighlightSelection = () => {
  const {
    selectedHighlightOption,
    setSelectedHighlightOption,
    isTranscriptEditing,
    isTranslationsEditing,
  } = transcribeStore([
    'selectedHighlightOption',
    'setSelectedHighlightOption',
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);

  return (
    <Select
      value={selectedHighlightOption}
      onValueChange={setSelectedHighlightOption}
    >
      <SelectTrigger
        className={cn(
          'w-[125px] bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph text-text-paragraph select-none',
          (isTranscriptEditing || isTranslationsEditing) &&
            'pointer-events-none',
        )}
      >
        <SelectValue placeholder="Highlight" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {highlightOptions.map((option) => (
            <SelectItem
              key={`${option.value}-${option.name}-highlight-selection`}
              className="cursor-pointer capitalize"
              value={option.value}
            >
              {option.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default HighlightSelection;

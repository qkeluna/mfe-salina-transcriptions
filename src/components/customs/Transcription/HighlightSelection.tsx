/* eslint-disable import/no-cycle */
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useVideoStore } from '@/zustand/stores/videoStore';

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
  const { status } = useVideoStore(['status']);

  const { theme } = useTheme();

  return (
    <Select
      value={selectedHighlightOption}
      onValueChange={setSelectedHighlightOption}
    >
      <SelectTrigger
        className={cn(
          'w-[125px] select-none border-none bg-card-button text-xs text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph',
          (isTranscriptEditing || isTranslationsEditing) &&
            'pointer-events-none',
          status !== 'complete' && 'pointer-events-none opacity-50',
          theme === 'light' && 'bg-background-main hover:bg-background-main/65',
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

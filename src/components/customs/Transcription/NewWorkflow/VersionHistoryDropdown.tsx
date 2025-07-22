import Icon from '@/assets/icons/Icon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';
import VersionHistoryContent from './VersionHistoryContent';

interface VersionHistoryProps {
  processId: string;
  isTranscribing: boolean;
  state: 'original' | 'translated';
  isTranslatingTranscript?: boolean;
  isTranscriptEditing?: boolean;
  isTranslationsEditing?: boolean;
  hidden?: boolean;
}

const VersionHistoryDropdown = ({
  isTranscribing,
  processId,
  state,
  isTranslatingTranscript,
  isTranscriptEditing,
  isTranslationsEditing,
  hidden,
}: VersionHistoryProps) => {
  return (
    <DropdownMenu>
      <TooltipWrapper side="bottom" content="History">
        <DropdownMenuTrigger
          id="version-history-original-button"
          className={cn(
            'cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 p-2 flex items-center',
            hidden && 'hidden',
            // (isTranscribing || state === 'translated') &&
            (isTranscribing ||
              (state === 'original' && isTranscriptEditing) ||
              (state === 'translated' && isTranslationsEditing) ||
              (isTranslatingTranscript && state === 'translated')) &&
              'pointer-events-none opacity-50',
          )}
        >
          <Icon.History className="text-icon-main w-5 h-5" />
        </DropdownMenuTrigger>
      </TooltipWrapper>

      <DropdownMenuContent side="right" align="start" alignOffset={-6}>
        <VersionHistoryContent processId={processId} state={state} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default VersionHistoryDropdown;

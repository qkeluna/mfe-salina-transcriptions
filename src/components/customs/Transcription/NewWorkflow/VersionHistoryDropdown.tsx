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
  disabled?: boolean;
  isInPanelHeader?: boolean;
}

const VersionHistoryDropdown = ({
  isTranscribing,
  processId,
  state,
  isTranslatingTranscript,
  isTranscriptEditing,
  isTranslationsEditing,
  hidden,
  disabled,
  isInPanelHeader,
}: VersionHistoryProps) => {
  return (
    <DropdownMenu>
      <TooltipWrapper side="bottom" content="History">
        <DropdownMenuTrigger
          id="version-history-original-button"
          className={cn(
            'flex cursor-pointer items-center rounded-md p-2 duration-300 hover:bg-hover-dropdown',
            hidden && 'hidden',
            // (isTranscribing || state === 'translated') &&
            (isTranscribing ||
              (state === 'original' && isTranscriptEditing) ||
              (state === 'translated' && isTranslationsEditing) ||
              (isTranslatingTranscript && state === 'translated')) &&
              'pointer-events-none opacity-50',
            disabled && 'pointer-events-none opacity-50',
          )}
        >
          <Icon.History
            className={cn(
              'h-5 w-5 text-icon-main',
              isInPanelHeader && 'text-[#C4C4C4]',
            )}
          />
        </DropdownMenuTrigger>
      </TooltipWrapper>

      <DropdownMenuContent
        side="right"
        align="start"
        className="scrollbar max-h-[350px] overflow-y-auto p-2"
        alignOffset={-6}
      >
        <VersionHistoryContent processId={processId} state={state} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default VersionHistoryDropdown;

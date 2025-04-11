/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { cn, formatDateAndTimeWithDateFns } from '@/lib/utils';
import { VersionHistory } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import Icon from '@/assets/icons/Icon';
import Button from '@/components/ui/button';
import { useQueryClient } from 'react-query';
import { useMainStore } from '@/zustand/stores/mainStore';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import RestoreVersionModal from './RestoreVersionModal';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';

interface VersionHistoryProps {
  data: VersionHistory[];
  isTranscribing: boolean;
}

const VersionHistoryDropdown = ({
  data,
  isTranscribing,
}: VersionHistoryProps) => {
  const queryClient = useQueryClient();
  const { setModalConfig } = useMainStore(['setModalConfig']);

  const handleRestore = (item: VersionHistory) => {
    queryClient.invalidateQueries({
      queryKey: ['version-history-paragraphs'],
    });
    queryClient.invalidateQueries({
      queryKey: ['version-history-sentences'],
    });

    setTimeout(() => {
      setModalConfig({
        modalOpen: true,
        modalChildren: (
          <RestoreVersionModal
            key={`restore-version-${item.version}-${Date.now()}`}
            version={item.version}
          />
        ),
        modalClass: 'w-[30rem] pt-4 px-6 pb-8',
      });
    }, 50);
  };

  return (
    <DropdownMenu>
      <TooltipWrapper side="bottom" content="History">
        <DropdownMenuTrigger
          id="version-history-original-button"
          className={cn(
            'cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 p-2 flex items-center',
            (data.length === 0 || isTranscribing) &&
              'pointer-events-none opacity-50',
          )}
        >
          <Icon.History className="text-icon-main w-5 h-5" />
        </DropdownMenuTrigger>
      </TooltipWrapper>

      {data && (
        <DropdownMenuContent side="right" align="start" alignOffset={-6}>
          {data.map((item) => {
            const dateString = formatDateAndTimeWithDateFns(item.date_created);

            return (
              <DropdownMenuItem
                className={cn(
                  'flex flex-col',
                  data.length !== 1 &&
                    'first:border-b last:border-t border-stroke-card',
                )}
              >
                <div
                  id={`restore-version-${item.version}-button`}
                  className="grid grid-cols-2 items-start w-full cursor-pointer"
                  onClick={() => handleRestore(item)}
                >
                  <div className="flex items-start flex-col">
                    <p className="text-text-paragraph text-xs font-semibold">
                      {item.version === 0
                        ? 'Revert to Original'
                        : dateString.date}
                    </p>
                    <p className="text-placeholder-main text-[10px]">
                      {dateString.time}
                    </p>
                  </div>
                  <Button
                    id={`restore-version-button-${item.version}`}
                    variant="ghost"
                    className="p-0 text-text-paragraph text-xs cursor-pointer bg-transparent hover:bg-transparent w-fit ml-auto h-fit"
                  >
                    Restore
                  </Button>
                </div>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
};

export default VersionHistoryDropdown;

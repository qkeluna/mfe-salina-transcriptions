/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Button } from '@/components/ui';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import versionHistory from '@/dataServices/salina/new-workflow/versionHistory';
import { TRANSLATION_SERVICE } from '@/lib/constants';
import { VersionHistory } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn, formatDateAndTimeWithDateFns } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../../AnimatedLoader/AnimatedLoader';
import RestoreVersionModal from './RestoreVersionModal';

const VersionHistoryContent = ({
  processId,
  state,
}: {
  processId: string;
  state: 'original' | 'translated';
}) => {
  const queryClient = useQueryClient();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { isWordCountMatch } = useTranslatedStore(['isWordCountMatch']);
  const { getVersionHistoryQuery, getVersionHistoryTranslatedQuery } =
    versionHistory();

  const [searchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');

  const { data: originalData, isLoading: originalIsLoading } =
    getVersionHistoryQuery({
      payload: { process_id: processId },
      enabled: state === 'original',
    });

  const { data: translatedData, isLoading: translatedIsLoading } =
    getVersionHistoryTranslatedQuery({
      payload: {
        process_id: processId,
        model_used: isWordCountMatch
          ? TRANSLATION_SERVICE.O1MINI
          : TRANSLATION_SERVICE.GPT4O,
        language: translationLanguage || '',
      },
      enabled: state === 'translated',
    });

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
            state={state}
          />
        ),
        modalClass: 'w-[30rem] pt-4 px-6 pb-8',
      });
    }, 50);
  };

  const data = state === 'original' ? originalData : translatedData;
  const isLoading =
    state === 'original' ? originalIsLoading : translatedIsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <AnimatedLoader className="text-text-paragraph" />
      </div>
    );
  }

  if (!data || data.length <= 1) {
    return (
      <div className="flex items-center justify-center h-full p-2">
        <p className="text-text-paragraph text-sm">No version history found</p>
      </div>
    );
  }

  return (
    <div>
      {data.map((item: VersionHistory) => {
        const dateString = formatDateAndTimeWithDateFns(item.date_created);

        return (
          <DropdownMenuItem
            className={cn(
              'flex flex-col',
              item.version > 0 && 'border-b border-stroke-card',
              data.length > 1 &&
                item.version === 0 &&
                'border-t-[3px] border-stroke-card',
            )}
          >
            <div
              id={`restore-version-${item.version}-button`}
              className="grid grid-cols-2 items-start w-full cursor-pointer"
              onClick={() => handleRestore(item)}
            >
              <div className="flex items-start flex-col">
                <p className="text-text-paragraph text-xs font-semibold">
                  {item.version === 0 ? 'Revert to Original' : dateString.date}
                </p>
                <p className="text-placeholder-main text-[10px]">
                  {dateString.time}
                </p>
              </div>
              <Button
                id={`restore-version-button-${item.version}`}
                variant="ghost"
                className="p-0 text-text-paragraph text-xs cursor-pointer bg-transparent hover:bg-transparent hover:text-none w-fit ml-auto h-fit"
              >
                Restore
              </Button>
            </div>
          </DropdownMenuItem>
        );
      })}
    </div>
  );
};

export default VersionHistoryContent;

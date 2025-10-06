/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Button } from '@/components/ui';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import versionHistory from '@/dataServices/salina/new-workflow/versionHistory';
import { VersionHistory } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import {
  cn,
  formatDateAndTimeWithDateFns,
  getTranslationService,
} from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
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
        model_used: getTranslationService(isWordCountMatch),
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
      <div className="flex h-full items-center justify-center">
        <AnimatedLoader className="text-text-paragraph" />
      </div>
    );
  }

  if (!data || data.length <= 1) {
    return (
      <div className="flex h-full items-center justify-center p-2">
        <p className="text-sm text-text-paragraph">No version history found</p>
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
              item.version > 0 && 'rounded-b-none border-b border-stroke-card',
              data.length > 1 &&
                item.version === 0 &&
                'rounded-t-none border-t-[1px] border-stroke-card',
            )}
          >
            <div
              id={`restore-version-${item.version}-button`}
              className="grid w-full cursor-pointer grid-cols-2 items-start"
              onClick={() => handleRestore(item)}
            >
              <div className="flex flex-col items-start">
                <p className="text-xs font-medium text-text-paragraph">
                  {item.version === 0 ? 'Revert to Original' : dateString.date}
                </p>
                <p className="text-xxs text-placeholder-dark">
                  {dateString.time}
                </p>
              </div>
              <Button
                id={`restore-version-button-${item.version}`}
                variant="ghost"
                className="hover:text-none ml-auto h-fit w-fit cursor-pointer bg-transparent p-0 text-xs text-text-paragraph hover:bg-transparent"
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

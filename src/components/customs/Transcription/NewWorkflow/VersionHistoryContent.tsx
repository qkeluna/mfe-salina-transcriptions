/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Button from '@/components/ui/button';
import { formatDateAndTimeWithDateFns } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useQueryClient } from 'react-query';
import RestoreVersionModal from './RestoreVersionModal';

const VersionHistoryContent = ({ item }: { item: any }) => {
  const queryClient = useQueryClient();
  const dateString = formatDateAndTimeWithDateFns(item.date_created);
  const { setModalConfig } = useMainStore(['setModalConfig']);

  const handleRestore = () => {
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
    <div
      id={`restore-version-${item.version}-button`}
      className="grid grid-cols-2 items-start w-full cursor-pointer"
      onClick={handleRestore}
    >
      <div className="flex items-start flex-col">
        <p className="text-text-paragraph text-xs font-semibold">
          {item.version === 0 ? 'Revert to Original' : dateString.date}
        </p>
        <p className="text-placeholder-main text-[10px]">{dateString.time}</p>
      </div>
      <Button
        id={`restore-version-button-${item.version}`}
        variant="ghost"
        className="p-0 text-text-paragraph text-xs cursor-pointer bg-transparent hover:bg-transparent w-fit ml-auto h-fit"
      >
        Restore
      </Button>
    </div>
  );
};

export default VersionHistoryContent;

import Button from '@/components/ui/button';
import { formatDateAndTimeWithDateFns } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import RestoreVersionModal from './RestoreVersionModal';

const VersionHistoryContent = ({ item }: { item: any }) => {
  const dateString = formatDateAndTimeWithDateFns(item.date_created);
  const { setModalConfig } = useMainStore(['setModalConfig']);

  return (
    <div className="grid grid-cols-2 items-start">
      <div className="flex items-start flex-col">
        <p className="text-text-paragraph text-xs font-semibold">
          {dateString.date}
        </p>
        <p className="text-placeholder-main text-[10px]">{dateString.time}</p>
      </div>
      <Button
        id={`restore-version-button-${item.version}`}
        variant="ghost"
        className="p-0 text-text-paragraph text-xs cursor-pointer bg-transparent hover:bg-transparent w-fit ml-auto h-fit"
        onClick={() => {
          setModalConfig({
            modalOpen: true,
            modalChildren: <RestoreVersionModal version={item.version} />,
            modalClass: 'w-[30rem] pt-4 px-6 pb-8',
          });
        }}
      >
        Restore
      </Button>
    </div>
  );
};

export default VersionHistoryContent;

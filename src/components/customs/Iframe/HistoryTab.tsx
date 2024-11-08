import { cn } from '@/lib/utils';

type Props = {
  isEmbeded?: boolean;
};

const HistoryTab = ({ isEmbeded }: Props) => {
  return (
    <div
      className={cn(
        'scrollbar bg-background-100/0 h-[calc(100svh-16.5rem)]',
        isEmbeded && ' h-[calc(100svh-4.5rem)]',
      )}
    >
      <div className="flex justify-center items-center h-[10rem]">
        <p>No History Available</p>
      </div>
    </div>
  );
};

export default HistoryTab;

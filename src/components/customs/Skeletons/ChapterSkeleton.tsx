import { Skeleton } from '@/components/ui/skeleton';

const ChapterSkeleton = () => {
  return (
    <div className="w-auto relative cursor-pointer flex items-start justify-start gap-3 mx-4">
      <Skeleton progressAnimate className="h-5 w-5 rounded-full" />
      <div className="flex flex-col items-start justify-start w-full gap-4">
        <Skeleton progressAnimate className="h-4 w-[90%]" />
        <div className="flex flex-col items-start justify-start w-full gap-2">
          <Skeleton progressAnimate className="h-4 w-[80%]" />
          <Skeleton progressAnimate className="h-4 w-[80%]" />
          <Skeleton progressAnimate className="h-4 w-[80%]" />
          <Skeleton progressAnimate className="h-4 w-[80%]" />
        </div>
        <div className="flex items-start justify-start gap-5 w-full">
          <Skeleton progressAnimate className="h-4 w-[20%]" />
          <Skeleton progressAnimate className="h-4 w-[20%]" />
        </div>
      </div>
    </div>
  );
};

export default ChapterSkeleton;

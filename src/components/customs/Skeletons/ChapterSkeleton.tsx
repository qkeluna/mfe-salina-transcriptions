import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const ChapterSkeleton = () => {
  return (
    <SkeletonThemeProvider>
      <div className="relative mx-4 flex w-auto cursor-pointer items-start justify-start gap-3">
        <Skeleton circle width={20} height={20} />

        <div className="flex w-full items-start justify-start gap-3">
          <div className="w-full">
            <Skeleton height={16} width="40%" style={{ marginBottom: '8px' }} />
            <Skeleton
              height={16}
              width="100%"
              count={4}
              style={{ margin: '8px 0' }}
            />
          </div>

          <Skeleton circle width={20} height={20} />
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default ChapterSkeleton;

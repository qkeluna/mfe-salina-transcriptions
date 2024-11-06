/* eslint-disable no-underscore-dangle */
import { useFolderService } from '@/dataServices/bebot/folder';
import { useEffect, useMemo, useState } from 'react';
import { useFolderStore } from '@/zustand/stores/folderStore';
// import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { Button } from '@/components/ui';
// import DocLoader from '@/assets/lottie-files/lottie-doc-loader.json';
// import SingleFolder from './SingleFolder';
// import LottieLoader from '../../AnimatedLoader/LottieLoader';
import { Skeleton } from '@/components/ui/skeleton';
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md';
import { motion } from 'framer-motion';
import { FOLDERS_LIMIT } from '@/lib/constants';
import SingleFolder from './SingleFolder';

const AllFolders = () => {
  const { getInfiniteFolders } = useFolderService();
  const { setFolder, folder } = useFolderStore();

  const [showLess, setShowLess] = useState(false);
  const [totalFolders, setTotalFolders] = useState(0);
  const [, setFolderCount] = useState<number>();

  const {
    data: getAllFolders,
    refetch: refetchFolders,
    isRefetching: isRefetchingFolders,
    fetchNextPage: fetchNextPageFolders,
    hasNextPage: hasNextPageFolders,
    isFetchingNextPage,
    isLoading,
  } = getInfiniteFolders(
    {
      folder_type: 'agent',
      limit: 15,
      page: 1,
      folder_sort: 'date-created-desc',
    },
    true,
  );

  // const { ref: bottomRef, inView: bottomInview } = useInView({
  //   threshold: 0,
  // });

  const getFolderData = useMemo(() => {
    if (getAllFolders) {
      const data = getAllFolders.pages.flatMap((queryPage) => queryPage.data);

      return data?.sort((a, b) => {
        const date1 = new Date(a.date_updated!).getTime();
        const date2 = new Date(b.date_updated!).getTime();

        return date2 - date1;
      });
    }
    return [];
  }, [getAllFolders]);

  const getNextFolderNumber = useMemo(() => {
    const total = getAllFolders?.pages[0].meta.pagination.total;
    const currentCount = getFolderData.length;
    const perPage = getAllFolders?.pages[0].meta.pagination.per_page;

    if (!total || !currentCount || !perPage) return 0;

    if (total - currentCount > perPage) return perPage;

    return total - currentCount;
  }, [getAllFolders]);

  const handleNextPage = () => {
    if (hasNextPageFolders) {
      fetchNextPageFolders();
    }
  };

  // useEffect(() => {
  //   if (hasNextPageFolders && bottomInview && !isRefechingFolders) {
  //     fetchNextPageFolders();
  //   }
  // }, [bottomInview]);

  useEffect(() => {
    if (getAllFolders?.pages[0].data.length && !folder.hasFolders) {
      setFolder({ hasFolders: true });
    }
  }, [getAllFolders, folder.hasFolders]);

  useEffect(() => {
    const length = getAllFolders?.pages?.[0]?.data?.length ?? 0;
    const count = getAllFolders?.pages?.[0].meta?.pagination?.total;

    if (length > 0) {
      setFolder({ hasFolders: true });
    } else {
      setFolder({ hasFolders: false });
    }

    if (count) {
      setTotalFolders(count);
      const remainingFolders = count - 15;
      setFolderCount(remainingFolders);
    }
  }, [getAllFolders, folder.hasFolders]);

  useEffect(() => {
    setFolder({ refetch: refetchFolders });
  }, []);

  if (isLoading || (isRefetchingFolders && !isFetchingNextPage)) {
    return (
      <ResponsiveMasonry
        className="w-full"
        columnsCountBreakPoints={{
          350: 1,
          750: 3,
          1080: 4,
          1980: 5,
        }}
      >
        <Masonry gutter="1rem" className="">
          {Array.from({
            length: Math.min(totalFolders || FOLDERS_LIMIT, FOLDERS_LIMIT),
          }).map((_, idx) => {
            return (
              <div
                key={`myAgentFolders-skeleton-key-${Math.random() + idx} `}
                className="w-full"
                style={{ height: `2.5rem` }}
              >
                <Skeleton className="w-full h-full rounded-md" />
              </div>
            );
          })}
        </Masonry>
      </ResponsiveMasonry>
    );
  }

  return (
    <>
      {/* <p
        className={`${!folder.hasFolders && 'hidden'} mb-4 font-medium text-xl`}
      >
        Folders
      </p> */}
      <div>
        <ResponsiveMasonry
          className={`w-full ${folder.hasFolders && 'mb-4'}`}
          columnsCountBreakPoints={{
            350: 1,
            750: 3,
            1080: 4,
            1500: 5,
            1980: 6,
          }}
        >
          <Masonry gutter="1rem" className="">
            {getFolderData
              .slice(0, showLess ? getFolderData.length : FOLDERS_LIMIT)
              .map((folderItem) => {
                return (
                  <motion.div
                    key={folderItem._id}
                    initial={{ opacity: 0, y: showLess ? -20 : 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: showLess ? 20 : -20 }}
                    transition={{ duration: 0.5 }}
                    className="w-full inline-block"
                  >
                    <SingleFolder {...folderItem} />
                  </motion.div>
                );
              })}

            {isFetchingNextPage &&
              Array.from({ length: getNextFolderNumber }).map((_, idx) => {
                return (
                  <div
                    key={`myAgentFolder-skeleton-key-${Math.random() + idx} `}
                    className="w-full"
                    style={{ height: `2.5rem` }}
                  >
                    <Skeleton className="w-full h-full rounded-md" />
                  </div>
                );
              })}
          </Masonry>
        </ResponsiveMasonry>
      </div>

      {getFolderData && totalFolders > 15 && !isRefetchingFolders && (
        <motion.div
          initial={{ opacity: 0, y: showLess ? -20 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            id="show-button-folders"
            onClick={() => {
              handleNextPage();
              setShowLess(!showLess);
            }}
            variant="ghost"
            className="px-1.5 duration-500 transition-all text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
          >
            <span className="flex items-center gap-1">
              {showLess ? 'Show less' : 'Show more'}
              {showLess ? (
                <MdKeyboardArrowUp size={15} />
              ) : (
                <MdKeyboardArrowDown size={15} />
              )}
            </span>
          </Button>
        </motion.div>
      )}
      {/* {showLess && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            onClick={() => {
              setShowLess(false);
            }}
            variant="ghost"
            className="px-1.5 duration-500 transition-all"
          >
            <span className="flex items-center text-sm gap-1">
              Show less
              <MdKeyboardArrowUp size={15} />
            </span>
          </Button>
        </motion.div>
      )} */}
    </>
  );
};

export default AllFolders;

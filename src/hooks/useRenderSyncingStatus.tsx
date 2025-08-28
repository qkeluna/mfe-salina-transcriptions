import { SyncingStatus } from '@/lib/typings/ICommon';
import { IoMdSync } from 'react-icons/io';
import { IoCloudDoneOutline } from 'react-icons/io5';
import { MdOutlineDownloading } from 'react-icons/md';

const useRenderSyncingStatus = () => {
  const renderSyncingStatus = (syncingStatus: SyncingStatus | undefined) => {
    if (syncingStatus === 'synced') {
      return (
        <>
          <IoCloudDoneOutline className="h-4 w-4 text-salina-green-500" />
          <p className="text-xxs text-salina-green-500">Saved to cloud</p>
        </>
      );
    }

    if (syncingStatus === 'pending') {
      return (
        <>
          <IoMdSync className="h-4 w-4 animate-pulse" />
          <p className="animate-pulse text-xxs">Saving...</p>
        </>
      );
    }

    if (syncingStatus === 'edited') {
      return (
        <>
          <MdOutlineDownloading className="h-4 w-4 text-placeholder-dark/85" />
          <p className="text-xxs text-placeholder-dark">Saved locally</p>
        </>
      );
    }

    return null;
  };

  return { renderSyncingStatus };
};

export default useRenderSyncingStatus;

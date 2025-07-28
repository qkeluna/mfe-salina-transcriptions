/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { useWebSocket } from '@/components/customs/Wrappers/WebsocketProvider';
import { Progress } from '@/components/ui/progress';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { videoType } from '@/lib/static/videoType';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { DateTime } from 'luxon';
import { useEffect, useState } from 'react';
import { useQueryClient } from 'react-query';

interface Props {
  file: FileItem;
  progressData?: {
    data:
      | {
          message: string;
          status: string;
          progress: number;
        }
      | undefined;
  };
}

const FileCard = ({ file, progressData }: Props) => {
  const { socket } = useWebSocket();

  const queryClient = useQueryClient();

  const [fileProgressBar, setFileProgressBar] = useState(0);
  const [fileCurrentStatus, setFileCurrentStatus] = useState('');
  const [isProgressVisible, setIsProgressVisible] = useState(
    progressData?.data?.progress === undefined
      ? false
      : progressData.data.progress !== 100,
  );

  const getProgressBarColor = (progress: number): string => {
    if (progress === 100) return 'bg-[#32D291]';
    if (progress <= 40) return 'bg-[#FBCC42]';
    if (progress > 40 && progress <= 99) return 'bg-[#3090FB]';
    return 'bg-[#27286D]'; // Default color
  };

  useEffect(() => {
    socket.emit('join_room', file.file_id);

    // Set initial state from progressData if available
    if (progressData?.data) {
      setFileProgressBar((prev) => {
        // Calculate current progress ensuring it stays between 0 and 100
        // Use progress from progressData if available, otherwise use previous value
        // Math.max(0, ...) ensures progress is not negative
        // Math.min(100, ...) ensures progress does not exceed 100
        const currentProgress = Math.min(
          100,
          Math.max(0, progressData?.data?.progress || prev),
        );
        return currentProgress;
      });
      setIsProgressVisible(true);
      setFileCurrentStatus(progressData.data.status || '');
      if (
        progressData.data.progress === 100 &&
        progressData.data.status === 'Done'
      ) {
        setTimeout(() => {
          setIsProgressVisible(false);
          queryClient.removeQueries(['file_progress']);
        }, 1000);
      }
    }

    const statusEvent = `extraction_status_${file.file_id}`;
    socket.on(statusEvent, (data: any) => {
      // setFileProgressBar(data);
      const parsedData = JSON.parse(data) as {
        status: string;
        progress_bar: number;
      };

      setFileProgressBar((prev) => {
        // Calculate current progress ensuring it stays between 0 and 100
        // Use progress from progressData if available, otherwise use previous value
        // Math.max(0, ...) ensures progress is not negative
        // Math.min(100, ...) ensures progress does not exceed 100
        const currentProgress = Math.min(
          100,
          Math.max(0, parsedData.progress_bar || prev),
        );
        return currentProgress;
      });
      setFileCurrentStatus(parsedData.status);
      setIsProgressVisible(true);

      if (parsedData.progress_bar === 100 && parsedData.status === 'Done') {
        setTimeout(() => {
          setIsProgressVisible(false);
          queryClient.removeQueries(['file_progress']);
        }, 1000);
        socket.off(statusEvent);
      }
    });

    return () => {
      socket.off(statusEvent);
    };
  }, [file.file_id, socket, progressData]);

  return (
    <div
      className={cn(
        'flex flex-col w-full px-4 py-2 my-2 border border-solid rounded-md bg-background-main border-stroke-main transition-all duration-200',
        isProgressVisible ? 'min-w-[300px]' : 'min-w-0',
      )}
    >
      <div className="flex items-center justify-start">
        <div
          className={cn('w-[2.5rem]', file.file_type === 'audio' && 'w-[2rem]')}
        >
          {videoType[file.file_type || 'video'] || (
            <Icon.File width={40} height={40} className="text-[#3090FB]" />
          )}
        </div>
        <div className="flex flex-col items-start justify-start ml-2 text-text-paragraph">
          <span className="w-full text-base font-medium">
            {ellipseText(file.file_name || file.title || '', 30)}
          </span>

          <span className="text-xs text-placeholder-main">
            {file.file_type && convertMimeToExtension(file.file_type) && (
              <span className="font-medium uppercase">{file.file_type}</span>
            )}
            {file.publisher && `• ${file.publisher}`}{' '}
            {file.file_size && `• ${bytesToMB(file.file_size)}MB`}
            {file.date_published &&
              DateTime.fromFormat(
                file.date_published,
                'yyyy-MM-dd HH:mm:ss',
              ).toFormat('MMMM dd, yyyy')}
          </span>
        </div>
      </div>
      <div
        className={cn(
          'items-center justify-between text-xs mt-2 hidden',
          isProgressVisible && 'flex',
        )}
      >
        <div className="flex items-end w-full gap-4">
          <div className="flex flex-col w-full gap-1">
            <span className="w-full font-bold break-words">
              {fileCurrentStatus}
            </span>

            <div className="flex items-center gap-2">
              <Progress
                value={fileProgressBar || 0}
                className="relative w-full h-2"
                indicatorColor={getProgressBarColor(fileProgressBar)}
              />
              <span className="font-bold">{fileProgressBar}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileCard;

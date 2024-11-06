/* eslint-disable @typescript-eslint/dot-notation */
/* eslint-disable no-underscore-dangle */
import { Progress } from '@/components/ui/progress';
import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import useUploadFile from '@/hooks/useUploadFile';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import {
  formatBytes,
  getTotalPercentage,
  getHostname,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { videoType } from '@/lib/static/videoType';
import { Unknown } from '@/assets/icons';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { TRANSCRIPT_YT } from '@/lib/constants';
import Avatar from '../ChatWithVideo/Avatar';
import { Flex } from '../Wrappers';
import BodyText from '../Typography/BodyText';
import ProgressBar from '../ProgressBar/ProgressBar';

type Props = {
  isHistory?: boolean;
  isInHomeCard?: boolean;
  // className?: string;
};

const UploadedFiles = ({ isHistory, isInHomeCard }: Props) => {
  const location = useLocation();
  const { state, pathname } = location;

  const isInVideoChat = pathname === '/video/chat';
  const isInLearn = pathname.includes('/learn');
  const isInChatroom = pathname === '/chat';

  const { vidToProcess, processed } = useChatWithVideo();
  const [searchParams] = useSearchParams();

  const type = searchParams.get('type') || '';
  const fileType = searchParams.get('fileType') || '';
  const vidType = fileType || type;

  const {
    uploadedTranscribePercentage,
    uploadedTranscriptPercentage,
    currentStateInWords,
    uploadedDlpPercentage,
  } = useUploadStore();

  const { videoInfo, getUploadedProgess, processLink } = useUploadFile();

  const getFileType = () => {
    if (processed.file_type !== TRANSCRIPT_YT) {
      return processed.upload_file_type;
    }
    return getHostname(processed.video_source);
  };

  const getProgressBarPercentage = () => {
    if (state?.type === 'file') {
      return getTotalPercentage([uploadedTranscriptPercentage]);
    }

    if (state?.type === 'link' || isInChatroom) {
      return getTotalPercentage([
        uploadedDlpPercentage,
        uploadedTranscribePercentage,
        uploadedTranscriptPercentage,
      ]);
    }

    return getTotalPercentage([
      uploadedTranscribePercentage,
      uploadedTranscriptPercentage,
    ]);
  };

  const dataProgress = getProgressBarPercentage();

  useEffect(() => {
    if (
      state?.processId &&
      (state?.type === 'video' || state?.type === 'link')
    ) {
      videoInfo({ processId: state?.processId });
    }

    if (state?.fileId && state?.type === 'file') {
      getUploadedProgess({ fileId: state?.fileId });
    }
    // setCurrentStateInWords('locked');
  }, [state?.processId]);

  useEffect(() => {
    if (uploadedDlpPercentage === 100) {
      processLink();
    }
  }, [uploadedDlpPercentage]);

  if (isInHomeCard) {
    return (
      <Flex variant="centered" className={cn('w-full flex-col min-w-0')}>
        <div className="bg-white px-2 py-4 rounded-md border border-solid border-gray-500 w-full  my-5">
          <Flex variant="startCentered" className="w-full mb-3">
            <div
              className={cn(
                'w-[3rem]',
                processed.upload_file_type === 'audio' && 'w-[1.5rem] mr-2',
              )}
            >
              {videoType[getFileType() || 'video'] || (
                <Unknown className="aspect-square w-full -mt-2 fill-slate-900" />
              )}
            </div>
            <div className="w-[80%] mb-1">
              <BodyText className="font-semibold truncate w-full" level={4}>
                {processed?.transcription_name || vidToProcess.name}
              </BodyText>

              <Flex variant="startCentered" className="gap-1">
                <BodyText
                  level={5}
                  className="font-semibold !text-[10px] uppercase"
                >
                  {vidType || chatWithVideo.fileType.unknown}
                </BodyText>
                <div className="w-1 h-1 bg-black rounded-full" />
                <BodyText level={5}>
                  {!processed.file_size_in_bytes
                    ? chatWithVideo.uploaded.estimating
                    : formatBytes(processed.file_size_in_bytes)}
                </BodyText>
              </Flex>
            </div>
          </Flex>

          {!isHistory && (
            <div className="space-y-[.1rem]">
              <div className="flex justify-between items-center">
                <div>
                  <BodyText className="font-bold truncate w-full" level={5}>
                    {currentStateInWords}
                  </BodyText>
                </div>
              </div>
              {currentStateInWords !== 'locked' && (
                <div className="flex items-center gap-2">
                  <ProgressBar
                    className="border-none"
                    innerClassName={cn(
                      'bg-red-500',
                      dataProgress < 50 && 'bg-[#FBCC42]',
                      dataProgress >= 50 && 'bg-[#3090FB]',
                      dataProgress === 100 && 'bg-[#32D291]',
                    )}
                    progress={`${dataProgress}`}
                    hasStatus
                    statusClassname="font-semibold text-[.85rem]"
                  />
                  {/* <div>
                    <BodyText
                      className="font-semibold hover:underline truncate w-full"
                      level={5}
                    >
                      {getTotalPercentage([
                        uploadedTranscribePercentage,
                        uploadedTranscriptPercentage,
                      ])}
                      %
                    </BodyText>
                  </div> */}
                </div>
              )}
            </div>
          )}
        </div>
      </Flex>
    );
  }

  if (isInVideoChat || isInLearn || isInChatroom) {
    return (
      <Flex variant="centeredEnd" className={cn('w-full flex-col')}>
        <Avatar isFor="user" />
        <div
          className={cn(
            'py-4 px-4 w-full max-w-[400px] rounded-lg bg-gray-200',
            isHistory && 'w-[20rem]',
          )}
        >
          <div className="bg-white px-2 py-2 rounded-md border border-solid border-gray-500">
            <Flex variant="startCentered" className="w-full">
              <div
                className={cn(
                  'w-[3rem]',
                  processed.upload_file_type === 'audio' && 'w-[1.5rem] mr-2',
                )}
              >
                {videoType[getFileType() || 'video'] || (
                  <Unknown className="aspect-square w-full -mt-2 fill-slate-900" />
                )}
              </div>
              <div className="w-9/12 mb-1">
                <a
                  href={processed?.video_source}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    '',
                    !processed?.video_source && 'pointer-events-none',
                  )}
                >
                  <BodyText
                    className="font-semibold hover:underline truncate w-full"
                    level={4}
                  >
                    {processed?.transcription_name || vidToProcess.name}
                  </BodyText>
                </a>
                <Flex variant="startCentered" className="gap-1">
                  <BodyText
                    level={5}
                    className="font-semibold !text-[10px] capitalize"
                  >
                    {getHostname(processed?.video_source) ||
                      chatWithVideo.fileType.unknown}
                  </BodyText>
                  <div className="w-1 h-1 bg-black rounded-full" />
                  <BodyText level={5}>
                    {!processed.file_size_in_bytes
                      ? chatWithVideo.uploaded.estimating
                      : formatBytes(processed.file_size_in_bytes)}
                  </BodyText>
                </Flex>
              </div>
            </Flex>

            {!isHistory && (
              <div className="space-y-[.1rem]">
                <div className="flex justify-between items-center">
                  <div>
                    <BodyText
                      className="font-semibold hover:underline truncate w-full"
                      level={5}
                    >
                      {currentStateInWords}
                    </BodyText>
                  </div>
                </div>
                {currentStateInWords !== 'locked' && (
                  <div className="flex items-center gap-2">
                    <ProgressBar
                      className="border-none"
                      innerClassName={cn(
                        'bg-red-500',
                        dataProgress < 50 && 'bg-[#FBCC42]',
                        dataProgress >= 50 && 'bg-[#3090FB]',
                        dataProgress === 100 && 'bg-[#32D291]',
                      )}
                      progress={`${dataProgress}`}
                      hasStatus
                      statusClassname="font-semibold text-[.85rem] hover:underline truncate"
                    />
                    <div>
                      {/* <BodyText
                        className="font-semibold hover:underline truncate w-full"
                        level={5}
                      >
                        {dataProgress}%
                      </BodyText> */}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Flex>
    );
  }

  return (
    <div
      className={cn(
        'bg-gray-500 w-[31rem] rounded-md p-3 h-[15rem] mb-5', //
        // className,
      )}
    >
      <div className="bg-white h-full rounded-md text-center flex flex-col px-3 justify-center items-center text-[14px]">
        <p>{currentStateInWords}</p>

        <div className="w-full mx-auto bg-red-500/0 flex gap-4 items-center justify-center">
          <Progress
            className="w-[70%]"
            value={dataProgress}
            indicatorColor="bg-[#27286D]"
          />
          <span>{dataProgress}%</span>
        </div>
      </div>
    </div>
  );
};

export default UploadedFiles;

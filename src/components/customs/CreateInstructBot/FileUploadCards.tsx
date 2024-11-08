/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { InfoCircleFilled } from '@/assets/icons';
import { useUploadReferenceService } from '@/dataServices/buboy/uploadReference';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { Dot } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IoClose } from 'react-icons/io5';
// import { toast } from '@/components/ui/use-toast';
// import { toastLang } from '@/lib/lang/toastLang';
// import { useFileStore } from '@/zustand/stores/fileStore';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { toast } from '@/components/ui/use-toast';
import { userVideoInfoService } from '@/dataServices/salina';
import useUploadVideoFileService from '@/dataServices/salina/uploadVideoFileInfo';
import { getFileTypeIcon } from '@/lib/helpers/getFileTypeIcon';
import { getTotalPercentage } from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useMutation } from 'react-query';
import { chatLang } from '@/lib/lang/chatLang';
import ProgressBar from '../ProgressBar/ProgressBar';

interface Props {
  item: File;
  fileId?: string;
  // refetch?: any;
  handleDelete?: () => void;
}

const FileUploadCards = ({
  item,
  // refetch: agentRefetch,
  fileId,
  handleDelete,
}: Props) => {
  const { agentId } = useAgentListStore(['agentId']);
  const { setFileList, fileList } = useFileStore();
  const {
    uploadRef,
    setUploadRef,
    setRefFileIds,
    setFileStatus,
    setIsFileUploading,
    setIsVideoUploading,
    setIsFileProgressError,
    isDeletingFile,
    isFileProgressError,
    fileErrorMessage,
    setFileIdMap,
  } = useInstructBotStore();
  const { getFilesUploadProgress, uploadReference, getFilesUploadDao } =
    useUploadReferenceService();
  const { userVideoInfo } = userVideoInfoService();
  const { useUploadVideoFile } = useUploadVideoFileService();
  const { mutateAsync: uploadReferenceMutation } = useMutation(uploadReference);
  const { mutateAsync: videoUploadMutation } = useMutation(useUploadVideoFile);
  const { mutateAsync: getFilesUploadProgressMutation } =
    useMutation(getFilesUploadDao);

  const [refetch, setRefetch] = useState(true);
  const [handleHover, setHandleHover] = useState(false);

  const [progressBar, setProgressBar] = useState({
    transcribeProgress: 0,
    transcriptProgress: 0,
    transcriptStatus: '',
  });

  const [videoStatusMessage, setVideoStatusMessage] = useState('');

  const {
    data: progressData,
    isError,
    error: progressError,
  } = getFilesUploadProgress(fileId, refetch);

  const getUploadedProgess = async ({ fileID }: { fileID: string }) => {
    try {
      const responseProgress = await getFilesUploadProgressMutation({
        file_id: fileID,
      });

      setProgressBar((prev) => ({
        ...prev,
        transcriptProgress: responseProgress.data[0]?.progress_bar,
        transcriptStatus: responseProgress.data[0]?.status,
      }));

      if (
        responseProgress.data[0]?.progress_bar !== 100 &&
        responseProgress?.data[0]?.status !== 'Done'
      ) {
        setTimeout(() => getUploadedProgess({ fileID }), 700);
      } else {
        setVideoStatusMessage(responseProgress.data[0]?.status_message);
        setIsVideoUploading(false);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: responseProgress.data[0]?.status_message,
        });
      }
    } catch (error) {
      //
    }
  };

  const handleVideoUploadReference = (payload: {
    file: [];
    transcription_id: string;
    agent_id: string | undefined;
  }) => {
    uploadReferenceMutation(
      {
        transcription_id: payload.transcription_id,
        agentId: payload.agent_id,
        file: payload.file,
      },
      {
        onSuccess: (uploadRefs) => {
          // const newFileId = uploadRefs.data[0]?._id;
          const newFileIdMap: { [key: string]: string } = {};
          uploadRefs.data.forEach((data: any) => {
            newFileIdMap[data.file_name] = data._id;
          });
          setFileIdMap(newFileIdMap);
          const fileIds = Object.values(newFileIdMap);
          setRefFileIds(fileIds);
          // setRefFileIds([newFileId]);
          getUploadedProgess({ fileID: uploadRefs.data[0]?._id });
        },
        onError: (error) => {
          console.error(error);
          setFileList([]);
        },
      },
    );
  };

  const getVideoInfo = async ({ processId }: { processId: string }) => {
    const payload = { _id: processId };
    try {
      const response = await userVideoInfo(payload);
      const { data } = response;
      const transcription: ITranscribeSchema = data[0];
      const id = transcription._id;
      const progressBarAsNumber =
        transcription.progress_bar?.percentDoneAsNumber;
      const transcriptionStatus = transcription.process_status;
      const progressStatus = transcription.current_process;

      // console.log({ progressBarAsNumber });

      setProgressBar((prev) => ({
        ...prev,
        transcribeProgress: progressBarAsNumber,
        transcriptStatus: progressStatus!,
      }));

      if (transcriptionStatus !== 'done') {
        setTimeout(() => getVideoInfo({ processId: id }), 1000);
        return;
      }

      await handleVideoUploadReference({
        agent_id: agentId || undefined,
        file: [],
        transcription_id: transcription._id,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleVideoUpload = async ({ file }: { file: File }) => {
    const payload = {
      data: {
        app_from: 'unified_app',
        transcription_name: file.name,
      },
      file,
    };

    try {
      setIsVideoUploading(true);
      const response = await videoUploadMutation(payload);
      getVideoInfo({ processId: response.process_id });
    } catch (error) {
      console.error(error);
    }
  };

  const removeFileExtension = (fileName: string) => {
    return fileName.replace(/\.[^/.]+$/, '');
  };

  // console.log(fileList);

  useEffect(() => {
    const handleUpload = async () => {
      // const videoFiles = fileList.filter((file) => file.type.includes('video'));

      if (item.type.includes('video') || item.type.includes('audio')) {
        handleVideoUpload({ file: item });
      }
    };

    // Check if fileList has changed and call handleUploadReference
    if (fileList.length > 0 && uploadRef) {
      handleUpload();
      setUploadRef(false);
    }
  }, [fileList]);

  useEffect(() => {
    if (progressData && progressData?.data[0]?.status !== 'Done') {
      setProgressBar((prev) => ({
        ...prev,
        transcriptProgress: progressData?.data[0]?.progress_bar,
        transcriptStatus: progressData?.data[0]?.status,
      }));
    }
    if (progressData && progressData?.data[0]?.status === 'Done' && refetch) {
      setProgressBar((prev) => ({
        ...prev,
        transcriptStatus: progressData?.data[0]?.status,
      }));
      setFileStatus(progressData?.data[0]?.status);
      setIsFileUploading(false);
      setTimeout(() => {
        setRefetch(false);

        // agentRefetch();
        // toast({
        //   variant: 'success',
        //   title: toastLang.success,
        //   description: 'Reference successfully uploaded!',
        // });
      }, 1500);
    } else if (progressData?.data[0]?.status === 'Error') {
      setRefetch(false);
      setIsFileUploading(false);
      setIsFileProgressError(true);
      setRefFileIds([]);
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: progressData?.data[0]?.status_message,
      });
    }
  }, [progressData, refetch, isError]);

  const getBarPercentage = () => {
    if (item.type.includes('video')) {
      return getTotalPercentage([
        progressBar.transcribeProgress,
        progressBar.transcriptProgress,
      ]);
    }

    return progressBar.transcriptProgress;
  };

  return (
    <div>
      {progressBar.transcriptStatus !== 'Done' ? (
        <div
          key={`upload-file-card-${item.name}`}
          className="flex flex-col gap-1 p-2 border border-stroke-card bg-white mt-2 rounded-md w-[300px]"
        >
          <div className="flex items-start gap-2">
            <span>{getFileTypeIcon(item)}</span>

            <div className="relative flex flex-col w-full text-xs font-semibold">
              <p className="break-all line-clamp-1">
                {removeFileExtension(item.name)}
              </p>

              <p className="flex items-center">
                <span className="text-xs font-normal">
                  {convertMimeToExtension(item?.type)}
                </span>
                <Dot />
                <span className="text-xs font-normal">
                  {bytesToMB(item?.size)} mb
                </span>
              </p>
            </div>

            {/* <div
              className="cursor-pointer"
              onClick={() => handleResetInput(item.name)}
            >
              <IoClose size={20} className="text-textPrimary-400/60" />
            </div> */}
          </div>

          {progressError ||
          progressData?.data[0]?.status === 'Error' ||
          isFileProgressError ? (
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5 ml-1">
                <div className="text-xs text-red-500">Upload Failed</div>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <div className="w-4 h-4 p-0 m-0 ">
                      <InfoCircleFilled
                        height={16}
                        width={16}
                        color="#033158"
                        className="cursor-pointer"
                      />
                    </div>
                  </HoverCardTrigger>
                  <HoverCardContent className="px-2 py-1 w-80" align="start">
                    {progressData?.data[0]?.status_message ||
                      videoStatusMessage ||
                      fileErrorMessage}
                  </HoverCardContent>
                </HoverCard>
              </div>
              {isFileProgressError ? (
                <div
                  className={cn(
                    'text-xs cursor-pointer text-red-500 underline',
                    isDeletingFile && 'pointer-events-none opacity-50',
                  )}
                  onClick={handleDelete}
                >
                  Delete
                </div>
              ) : (
                <div
                  className={cn(
                    'text-xs cursor-pointer text-red-500 underline',
                    isDeletingFile && 'pointer-events-none opacity-50',
                  )}
                  onClick={handleDelete}
                >
                  Delete
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col">
              <p className="px-1 text-xs ">
                {progressBar.transcriptStatus || chatLang.fileUploading}
              </p>
              <div className="flex items-center justify-between px-1">
                <ProgressBar
                  className="border-none"
                  innerClassName={cn(
                    'bg-red-500',
                    getBarPercentage() < 50 && 'bg-[#FBCC42]',
                    getBarPercentage() >= 50 && 'bg-[#3090FB]',
                    getBarPercentage() === 100 && 'bg-[#32D291]',
                  )}
                  progress={`${getBarPercentage() || 0}`}
                  hasStatus
                  statusClassname="text-xs"
                />
                {/* <p >{getBarPercentage() || 0}</p> */}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          key={`upload-file-card-${item.name}`}
          className="flex flex-col gap-1 p-2 border border-stroke-card bg-white mt-2 rounded-md w-[300px]"
          onMouseEnter={() => setHandleHover(true)}
          onMouseLeave={() => setHandleHover(false)}
        >
          <div className="flex items-start gap-2">
            <span>{getFileTypeIcon(item)}</span>

            <div className="relative flex flex-col w-full text-xs font-semibold">
              <p className="break-all line-clamp-1">
                {removeFileExtension(item.name)}
              </p>

              <p className="flex items-center">
                <span className="text-xs font-normal">
                  {convertMimeToExtension(item?.type)}
                </span>
                <Dot />
                <span className="text-xs font-normal">
                  {bytesToMB(item?.size)} mb
                </span>
              </p>
            </div>

            <div
              className={cn(
                'cursor-pointer ',
                isDeletingFile && 'pointer-events-none opacity-50',
                handleHover && 'bg-gray-200 duration-300 rounded-full',
              )}
              onClick={handleDelete}
            >
              <IoClose size={20} className="text-textPrimary-400/60" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUploadCards;

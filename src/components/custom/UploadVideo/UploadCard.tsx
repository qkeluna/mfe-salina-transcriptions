/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-underscore-dangle */
import { useUploadStore } from "@/zustand/stores/useUploadStore";
import { useMutation } from "react-query";
import {
  useLinkProcessService,
  useLinkUploadService,
  userVideoInfoService,
} from "@/services/salina";
import {
  extractServerErrorMessage,
  formatBytes,
  getFileTypeForTranscript,
  getHostname,
  getTotalPercentage,
} from "@/lib/helpers/stringHelpers";
import { toast } from "@/components/ui/use-toast";
import { useEffect, useState } from "react";
import useWebSocketHook from "@/hooks/useWebsocket";
import { SALINA } from "@/shared/endpoints/endpoints";
import { ITranscribeSchema } from "@/lib/typings/ISalina";
import { CreateFileIdAndRoomIdProps } from "@/hooks/useUploadFile";
import { uploadProgressService } from "@/services/bebot/uploadProgress";
import { useLogStore } from "@/zustand/stores/logStore";
import { bebotUploadService } from "@/services/bebot/upload";
import { cn } from "@/lib/utils";
import { useFileStore } from "@/zustand/stores/fileStore";
import { UPLOAD_LANG } from "@/lib/lang/uploadLang";
import { IUploadRequestPayload } from "@/lib/typings/IBebotUpload";
import useCreateVideoChatService, {
  CreateChatRoomPayload,
} from "@/services/salina/createVideoChat";
import { LinkProps, UploadedFileProps } from "@/lib/typings/IUpload";
import { useSearchParams } from "react-router-dom";
// import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { Unknown } from "@/assets/icons";
import { videoType } from "@/lib/static/videoType";
import { chatWithVideo } from "@/lib/lang/chatWithVideoLang";
import { mainStore } from "@/zustand/stores/mainStore";
import { useIdiomServices } from "@/services/salina/idiomsService";
import useUploadVideoFileService from "@/services/salina/uploadVideoFileInfo";
import BodyText from "../Typography/BodyText";
import { Flex } from "../Wrappers";
import ProgressBar from "../ProgressBar/ProgressBar";
import Avatar from "../ChatWithVideo/Avatar";

type FileCardProps = {
  upload: UploadedFileProps;
  callBackFunc?: () => void;
  uploadFrom?: "myFiles" | "homeBlock" | "chat";
  isHistory?: boolean;
  currentChatRoomId?: string;
};

type UploadStatus = {
  status: "inTranscribe" | "inTranscript" | "inDlp";
} & (
  | { status: "inTranscribe" | "inDlp"; processId: string }
  | { status: "inTranscript"; fileId: string }
);

type RedirectPath = {
  path: string;
};

const UploadCard = ({
  upload,
  callBackFunc,
  uploadFrom,
  isHistory,
  currentChatRoomId,
}: FileCardProps) => {
  const { setSocketUrl, dlpMessage } = useWebSocketHook();
  const { logsParameter: geoInfo } = useLogStore();
  const { userVideoInfo } = userVideoInfoService();
  const { useLinkProcess } = useLinkProcessService();
  const { setUploadToApp, uploadToApp } = useUploadStore();
  const { singleFile, setCurrentFileId } = useFileStore();
  const [uploadedInfo, setUploadedInfo] = useState<ITranscribeSchema>();
  const { setOpenUploadVideoModal } = mainStore();
  const [searchParams] = useSearchParams();
  const { transcriptAnalyzer } = useIdiomServices();
  const isInChatRoom = searchParams.get("rid");

  // const navigate = useNavigate();

  const [progressBar, setProgressBar] = useState({
    transcribeProgress: 0,
    transcriptProgress: 0,
    dlpProgress: 0,
  });

  const [displayCurrentStatus, setDisplayCurrentStatus] = useState(
    "Reeling in those sweet, sweet words 🎥🔍"
  );
  const [isUploaded, setIsUploaded] = useState(false);

  const [currentStatus, setCurrentStatus] = useState<UploadStatus>();

  const { getFileProgressDao } = uploadProgressService();
  const { useCreateVideoChat } = useCreateVideoChatService();
  const { useLinkUpload } = useLinkUploadService();
  const { useUploadVideoFile } = useUploadVideoFileService();

  const { upload: FileUpload } = bebotUploadService();

  const { mutateAsync } = useMutation(useLinkUpload);
  const { mutateAsync: mutateAsyncProcessVid } = useMutation(useLinkProcess);
  const { mutateAsync: mutateCreateFileIdAndRoomId } =
    useMutation(useCreateVideoChat);
  const { mutateAsync: getFileProgressStatus } =
    useMutation(getFileProgressDao);
  const { mutateAsync: mutateUploadVideo } = useMutation(useUploadVideoFile);
  const { mutateAsync: uploadMutation } = useMutation(FileUpload);

  // *filtering the upload either success or fail
  const handleFilterUploads = (redirect?: RedirectPath) => {
    const update = uploadToApp.UploadedFiles.filter(
      (item) => item.title !== upload.title
    );

    setUploadToApp({ UploadedFiles: update });

    if (redirect && redirect.path) {
      window.location.href = redirect.path;
    }
  };

  // * last progressbar for the file, video, or link to be completed
  const getUploadedProgess = async ({ fileId }: { fileId: string }) => {
    try {
      const responseProgress = await getFileProgressStatus({
        file_id: fileId,
      });

      setDisplayCurrentStatus(responseProgress.status);

      setProgressBar((prev) => ({
        ...prev,
        transcriptProgress: responseProgress.data,
      }));

      if (responseProgress.data !== 100 || responseProgress.status !== "Done") {
        setTimeout(() => getUploadedProgess({ fileId }), 700);

        return;
      }

      setIsUploaded(true);
      setCurrentStatus(undefined);
    } catch (error) {
      const { message } = extractServerErrorMessage(error);
      toast({
        variant: "destructive",
        title: UPLOAD_LANG.transcript.error.title,
        description:
          message || UPLOAD_LANG.transcript.error.description(upload.title),
      });

      if (uploadFrom === "chat" && callBackFunc) {
        handleFilterUploads();
        callBackFunc();
      }
    }
  };

  // * first to call when uploading documents
  const handleFileUpload = async ({ file }: { file: File }) => {
    const commonPayload: IUploadRequestPayload = {
      file_upload: [file],
      platform: "unified",
      logs_parameter: geoInfo
        ? {
            ip: geoInfo.ip,
            city: geoInfo.city,
            region: geoInfo.region,
            country: geoInfo.country,
            country_name: geoInfo.country_name,
            country_code: geoInfo.country_code,
            country_code_iso3: geoInfo.country_code_iso3,
            latitude: geoInfo.latitude,
            longitude: geoInfo.longitude,
          }
        : undefined,
    };

    if (upload.to_be_summarized) {
      commonPayload.to_be_summarized = true;
    }

    if (isInChatRoom) {
      commonPayload.chat_room_id = isInChatRoom;
    }

    if (currentChatRoomId) {
      commonPayload.chat_room_id = currentChatRoomId!;
    }

    try {
      const response = await uploadMutation(commonPayload);

      getUploadedProgess({ fileId: response.files[0].file_id });

      setCurrentStatus({
        status: "inTranscript",
        fileId: response.files[0].file_id,
      });
    } catch (error) {
      // const update = uploadToApp.UploadedFiles.filter(
      //   (item) => item.title !== upload.title,
      // );
      const { message, serverResponse } = extractServerErrorMessage(error);

      handleFilterUploads();

      toast({
        variant: "destructive",
        title: serverResponse || UPLOAD_LANG.fileUpload.error.title,
        description:
          message || UPLOAD_LANG.fileUpload.error.description(upload.title),
      });
    }
  };

  // * generate roomId and fileId for the uploaded file, video, and link to be ready for chat with them with own chatroom
  const createFileIdAndRoomId = async (params: CreateFileIdAndRoomIdProps) => {
    const {
      fileName,
      processId,
      fileType,
      progressBar,
      videoSource,
      uploadedFileType,
      fileSize,
    } = params;

    const payload: CreateChatRoomPayload = {
      transcription_id: processId,
      file_name: fileName,
      extension: fileType,
      file_size: fileSize,
      platform: "unified",

      file: {
        type: uploadedFileType ?? getHostname(videoSource),
        transcription_name: fileName,
        progress_bar: progressBar,
        processId,
      },
    };

    if (upload.to_be_summarized) {
      payload.to_be_summarized = true;
    }

    if (isInChatRoom) {
      payload.chat_room_id = isInChatRoom;
    }

    if (upload.chatroomId) {
      payload.chat_room_id = upload.chatroomId;
    }

    try {
      const response: any = await mutateCreateFileIdAndRoomId(payload);
      const fileId = response.file_id;
      // const roomId = upload.chatroomId;
      getUploadedProgess({
        fileId,
        // roomId,
        // processId,
        // fileType: uploadedFileType ?? getHostname(videoSource),
      });

      setCurrentStatus({ status: "inTranscript", fileId });
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);

      toast({
        variant: "destructive",
        title: serverResponse || UPLOAD_LANG.createChatroom.error.title,
        description:
          message || UPLOAD_LANG.createChatroom.error.description(upload.title),
      });
    }
  };

  // * get video information specially for transcribing video for the progressbar, recursion function
  const getVideoInfo = async ({
    processId,
    fileName,
  }: {
    processId: string;
    fileName?: string;
    hasVideoLink?: boolean;
    hasPIP?: boolean;
  }) => {
    const payload = {
      _id: processId,
      video_source: "",
      created_by: "",
      updated_by: "",
      process_status: "",
    };

    try {
      const response = await userVideoInfo(payload);
      const { data } = response;
      const transcription: ITranscribeSchema = data[0];
      const responseProcessId = transcription._id;
      const progressBarAsString = transcription.progress_bar.percentDone;
      const progressBarAsNumber =
        transcription.progress_bar.percentDoneAsNumber;
      const progressStatus = transcription.process_status;
      const displayStatus = transcription.current_process;

      // if (progressStatus === 'locked') {
      //   setCurrentStateInWords(progressStatus);

      //   toast({
      //     variant: 'default',
      //     title: chatWithVideo.noToken.error.title,
      //     description: chatWithVideo.creating.error.description,
      //   });
      //   resetZustandBot();

      //   redirectToHome();

      //   return '';
      // }

      setUploadedInfo(transcription);

      setDisplayCurrentStatus(
        displayStatus || "Reeling in those sweet, sweet words 🎥🔍"
      );

      setProgressBar((prev) => ({
        ...prev,
        transcribeProgress: progressBarAsNumber,
      }));

      if (progressBarAsString !== "100%" || progressStatus !== "done") {
        setTimeout(() => {
          getVideoInfo({ processId: responseProcessId });
        }, 1000);

        return;
      }

      transcriptAnalyzer({ process_id: responseProcessId, type: "idiom" });

      setCurrentStatus({
        status: "inTranscribe",
        processId: responseProcessId,
      });

      const neededParams: CreateFileIdAndRoomIdProps = {
        fileName: transcription.transcription_name! || fileName!,
        processId: transcription._id,
        fileType: transcription.file_type,
        progressBar: transcription.progress_bar.percentDone,
        uploadedFileType: transcription.upload_file_type!,
        videoSource: transcription.video_source,
        fileSize: transcription.file_size_in_bytes!,
      };

      createFileIdAndRoomId(neededParams);
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);

      toast({
        variant: "destructive",
        title: serverResponse || UPLOAD_LANG.getVideoInformation.error.title,
        description:
          message ||
          UPLOAD_LANG.getVideoInformation.error.description(upload.title),
      });
    }

    // return '';
  };

  // * first to call when uploading video or audio files
  const uploadVideoFile = async ({ file }: { file: File }) => {
    // const splitText = files[0].title?.split('.');
    // const fileType = splitText[splitText.length - 1];

    const payload = {
      data: {
        app_from: "unified_app",
        transcription_name: file.name,
      },
      file,
    };

    try {
      const response = await mutateUploadVideo(payload);
      getVideoInfo({ processId: response.process_id });

      setCurrentStatus({
        status: "inTranscribe",
        processId: response.process_id,
      });
    } catch (error) {
      // const update = uploadToApp.UploadedFiles.filter(
      //   (item) => item.title !== upload.title,
      // );
      const { message, serverResponse } = extractServerErrorMessage(error);

      handleFilterUploads();

      toast({
        variant: "destructive",
        title: serverResponse || UPLOAD_LANG.videUpload.error.title,
        description:
          message || UPLOAD_LANG.videUpload.error.description(upload.title),
      });
    }
  };

  // * process the link after downloading from dlp to be ready for transcribing '
  const processLink = async ({ processId }: { processId: string }) => {
    try {
      const response = await mutateAsyncProcessVid({
        process_id: processId,
      });

      getVideoInfo({ processId: response.process_id });

      setCurrentStatus({
        status: "inTranscribe",
        processId: response.process_id,
      });
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);

      toast({
        variant: "destructive",
        title: serverResponse || UPLOAD_LANG.linkProcess.error.title,
        description:
          message || UPLOAD_LANG.linkProcess.error.description(upload.title),
      });
    }
  };

  // * first to call when uploading links 'YouTube Link and other supported links'
  const uploadLink = async ({ link }: LinkProps) => {
    const payload = {
      transcription_name: link,
      video_source: link,
      app_from: "unified_app",
    };
    try {
      const response = await mutateAsync(payload);

      if (response.cached) {
        getVideoInfo({ processId: response.process_id! });

        setProgressBar((prev) => ({
          ...prev,
          dlpProgress: 100,
        }));
        return;
      }

      setSocketUrl({
        dlp: `${SALINA.WEBSOCKET.DL_PROGRESS}${response.process_id}`,
      });

      setCurrentStatus({
        status: "inDlp",
        processId: response.process_id!,
      });

      // setTimeout(() => {
      //   state.link = '';
      // }, 1500);
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);
      setOpenUploadVideoModal(false);

      // const update = uploadToApp.UploadedFiles.filter(
      //   (item) => item.title !== upload.title,
      // );
      let redirect: RedirectPath = { path: "" };

      if (uploadFrom === "chat") {
        redirect = {
          path: "/home",
        };
      }

      handleFilterUploads(redirect);

      toast({
        variant: "destructive",
        title: serverResponse || UPLOAD_LANG.linkUpload.error.title,
        description:
          message || UPLOAD_LANG.linkUpload.error.description(upload.title),
      });
    }
  };

  // * accumulate all the progress from all the endpoints that has progressbar in it
  const getProgressBarPercentage = () => {
    if (upload.type === "file") {
      return getTotalPercentage([progressBar.transcriptProgress]);
    }

    if (upload.type === "link") {
      return getTotalPercentage([
        progressBar.dlpProgress,
        progressBar.transcribeProgress,
        progressBar.transcriptProgress,
      ]);
    }

    return getTotalPercentage([
      progressBar.transcribeProgress,
      progressBar.transcriptProgress,
    ]);
  };

  // * handle situations after upload
  const handleFinishedUpload = async () => {
    if (isUploaded) {
      // const update = uploadToApp.UploadedFiles.filter(
      //   (item) => item.title !== upload.title,
      // );

      if (uploadFrom === "myFiles") {
        setTimeout(() => {
          if (singleFile.refetch) {
            singleFile.refetch();
          }

          handleFilterUploads();
        }, 2000);
      }

      if (uploadFrom === "homeBlock" && callBackFunc) {
        setTimeout(() => {
          // navigate(
          //   `${MAIN_ROUTES.TRANSCRIPTION}?processId=${upload.processId}&fileId=${upload.fileId}`,
          //   { replace: true },
          // );
        }, 500);

        setTimeout(() => {
          callBackFunc();
          handleFilterUploads();
        }, 100);
      }

      if (uploadFrom === "chat" && callBackFunc) {
        // setTimeout(() => {
        //   callBackFunc();
        //   handleFilterUploads();
        // }, 1000);

        callBackFunc();
        handleFilterUploads();

        if (upload.fileId) {
          setCurrentFileId(upload.fileId);
        }
      }
    }
  };

  const getFileExtension = (fileName: string): string => {
    const parts = fileName.split(".");
    if (parts.length > 1) {
      return parts[parts.length - 1];
    }
    return "";
  };

  // * call the necessary function based on their current status
  useEffect(() => {
    // if (upload.currentStatus === 'dlp') {
    //   console.log(upload.processId);
    //   setSocketUrl({
    //     dlp: `${SALINA.WEBSOCKET.DL_PROGRESS}${upload.processId!}`,
    //   });

    //   return;
    // }

    if (upload.currentStatus === "transcribe") {
      getVideoInfo({ processId: upload.processId! });

      return;
    }

    if (upload.currentStatus === "transcript") {
      getUploadedProgess({ fileId: upload.fileId! });
      return;
    }

    if (upload.type === "link") {
      uploadLink({ link: upload.link });
    }

    if (upload.type === "file") {
      handleFileUpload({ file: upload.file });
    }

    if (upload.type === "video") {
      uploadVideoFile({ file: upload.file });
    }
  }, []);

  // * update the file status
  useEffect(() => {
    // * remove the file that is already successfully uploaded and do you neccesarry logic callback function is also provided

    // if (isUploaded) {
    //   const update = uploadToApp.UploadedFiles.filter(
    //     (item) => item.title !== upload.title,
    //   );

    //   if (uploadFrom === 'myFiles') {
    //     setTimeout(() => {
    //       if (singleFile.refetch) {
    //         singleFile.refetch();
    //       }

    //       handleFilterUploads()
    //     }, 2000);
    //   }

    //   if (uploadFrom === 'homeBlock' && callBackFunc) {
    //     setTimeout(() => {
    //       navigate(
    //         `${MAIN_ROUTES.TRANSCRIPTION}?processId=${upload.processId}&fileId=${upload.fileId}`,
    //         { replace: true },
    //       );
    //     }, 200);

    //     setTimeout(() => {
    //       callBackFunc();
    //       handleFilterUploads()
    //     }, 100);
    //   }

    //   if (uploadFrom === 'chat' && callBackFunc) {
    //     callBackFunc();
    //     setUploadToApp({ UploadedFiles: update, currentChatRoomId: '' });

    //     if (upload.fileId) {
    //       setCurrentFileId(upload.fileId);
    //     }
    //   }
    // }

    handleFinishedUpload();

    // console.log(upload, currentStatus);

    if (currentStatus?.status === "inDlp") {
      // console.log('dlp', currentStatus);
      const update = uploadToApp.UploadedFiles.map((item) => {
        if (item.title === upload.title) {
          return {
            ...item,
            processId: currentStatus.processId,
            currentStatus: "dlp",
          };
        }
        return item;
      });
      setUploadToApp({ UploadedFiles: update });
    }

    if (currentStatus?.status === "inTranscribe") {
      // console.log('transcribe', currentStatus);
      const update = uploadToApp.UploadedFiles.map((item) => {
        if (item.title === upload.title) {
          return {
            ...item,
            processId: currentStatus.processId,
            currentStatus: "transcribe",
          };
        }
        return item;
      });
      setUploadToApp({ UploadedFiles: update });
    }

    if (currentStatus?.status === "inTranscript") {
      // console.log('transcipt', currentStatus);
      const update = uploadToApp.UploadedFiles.map((item) => {
        if (item.title === upload.title) {
          return {
            ...item,
            fileId: currentStatus.fileId,
            currentStatus: "transcript",
          };
        }
        return item;
      });
      setUploadToApp({ UploadedFiles: update });
    }
  }, [isUploaded, currentStatus]);

  // * websocket for downloading the links
  useEffect(() => {
    if (!dlpMessage) return;
    const jsonMessage: any = dlpMessage;

    const downloadPercentage = jsonMessage.download_percent;

    if (downloadPercentage) {
      setProgressBar((prev) => ({
        ...prev,
        dlpProgress: downloadPercentage > 100 ? 0 : downloadPercentage,
      }));
    }

    // Number(downloadPercentage.toString().substring(0, 2))

    if (jsonMessage.stage_description) {
      setDisplayCurrentStatus(
        jsonMessage.stage_description ||
          "Capturing inspiration from the digital airwaves. 📥"
      );
    }

    if (
      jsonMessage.stage === "download_finished" ||
      jsonMessage.stage === "done"
    ) {
      if (currentStatus?.status === "inDlp") {
        processLink({ processId: currentStatus.processId });
      }
    }
  }, [dlpMessage]);

  // console.log(upload);

  // * UI for uploading in homepage first block
  if (uploadFrom === "homeBlock" || uploadFrom === "chat") {
    return (
      <Flex
        variant="centeredEnd"
        className={cn("w-full flex-col min-w-0 mb-4")}
      >
        {uploadFrom === "chat" && <Avatar isFor="user" />}
        <div
          className={cn(
            "py-4 px-4 w-full rounded-lg bg-zinc-200",
            uploadFrom === "homeBlock" && "w-full p-0",
            isHistory && "w-[20rem]",
            uploadFrom === "chat" && "max-w-[400px]"
          )}
        >
          <div
            className={cn(
              "bg-white px-2 py-2 rounded-md border border-solid border-gray-500"
            )}
          >
            <Flex variant="startCentered" className="w-full">
              <div
                className={cn(
                  "w-[3rem]",
                  uploadedInfo?.upload_file_type === "audio" && "w-[2rem] mr-2"
                )}
              >
                {videoType[
                  getFileTypeForTranscript({ transcriptInfo: uploadedInfo! }) ||
                    (upload.type === "file" && "file") ||
                    "video"
                ] || (
                  <Unknown className="aspect-square w-full -mt-2 fill-slate-900" />
                )}
              </div>
              <div className="w-9/12 mb-1">
                <a
                  href={uploadedInfo?.video_source}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    "pointer-events-none"
                    // !uploadedInfo?.video_source && 'pointer-events-none',
                  )}
                >
                  <BodyText
                    className="font-semibold hover:underline truncate w-full"
                    level={4}
                  >
                    {uploadedInfo?.transcription_name || upload.title}
                  </BodyText>
                </a>
                <Flex variant="startCentered" className="gap-1">
                  <BodyText
                    level={5}
                    className="font-medium !text-[.65rem] uppercase"
                  >
                    {getFileTypeForTranscript({
                      transcriptInfo: uploadedInfo!,
                    }) ||
                      (upload.type === "file" &&
                        getFileExtension(upload.title).toUpperCase()) ||
                      chatWithVideo.fileType.unknown}
                  </BodyText>

                  <div className="w-1 h-1 bg-black rounded-full" />

                  <BodyText level={5}>
                    {!uploadedInfo?.file_size_in_bytes
                      ? chatWithVideo.uploaded.estimating
                      : formatBytes(uploadedInfo?.file_size_in_bytes)}
                  </BodyText>
                </Flex>
              </div>
            </Flex>

            {!isHistory && (
              <div className="space-y-[.1rem]">
                <div className="flex justify-between w-full items-center">
                  <div className="w-full truncate">
                    <BodyText
                      className="font-semibold truncate w-full"
                      level={5}
                    >
                      {displayCurrentStatus}
                    </BodyText>
                  </div>
                </div>
                {displayCurrentStatus !== "locked" && (
                  <div className="w-full mx-auto bg-red-500/0 flex gap-4 items-center justify-center">
                    <ProgressBar
                      className="border-none"
                      innerClassName={cn(
                        "bg-red-500",
                        getProgressBarPercentage() < 50 && "bg-[#FBCC42]",
                        getProgressBarPercentage() >= 50 && "bg-[#3090FB]",
                        getProgressBarPercentage() === 100 && "bg-[#32D291]"
                      )}
                      progress={`${getProgressBarPercentage()}`}
                      hasStatus
                      statusClassname="text-[.9rem] font-semibold ml-1"
                    />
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
        "bg-gray-500 w-[31rem] rounded-md p-3 h-[13rem] mb-5" //
        // className,
      )}
    >
      <div className="bg-white h-full rounded-md text-center flex flex-col px-3 justify-center items-center text-[14px]">
        <p>{displayCurrentStatus}</p>

        <div className="w-full mx-auto bg-red-500/0 flex gap-4 items-center justify-center">
          <ProgressBar
            className="border-none"
            innerClassName={cn(
              "bg-red-500",
              getProgressBarPercentage() < 50 && "bg-[#FBCC42]",
              getProgressBarPercentage() >= 50 && "bg-[#3090FB]",
              getProgressBarPercentage() === 100 && "bg-[#32D291]"
            )}
            progress={`${getProgressBarPercentage()}`}
            hasStatus
          />
        </div>
      </div>
    </div>
  );
};

export default UploadCard;


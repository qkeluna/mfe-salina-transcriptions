/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-promise-executor-return */
/* eslint-disable no-underscore-dangle */
import { toast } from "@/components/ui/use-toast";
import { TRANSCRIPT_YT } from "@/lib/constants";
import {
  extractServerErrorMessage,
  // getHostNamev2,
  getHostname,
  getVideoId,
  redirectToHome,
} from "@/lib/helpers/stringHelpers";
import { chatWithVideo } from "@/lib/lang/chatWithVideoLang";
import { ITranscribeSchema } from "@/lib/typings/ISalina";
import { uploadProgressService } from "@/services/bebot/uploadProgress";
import {
  useLinkProcessService,
  useLinkUploadService,
  userVideoInfoService,
  useUploadVideoFileService,
} from "@/services/salina/index";
import { SALINA } from "@/shared/endpoints/endpoints";
import { useChatBotResponseStore } from "@/zustand/stores/chatBotResponse";
import { useChatroomStore } from "@/zustand/stores/chatRoomStore";
import { useChatWithVideo } from "@/zustand/stores/chatWithVideo";
import { transcribeStore } from "@/zustand/stores/transcribeStore";
import { useUploadStore } from "@/zustand/stores/useUploadStore";
import { videoPlayerStore } from "@/zustand/stores/videoPlayerStore";
import { useMutation } from "react-query";
import { useLocation, useNavigate } from "react-router-dom";
// import { MAIN_ROUTES } from '@/routings/mainRoutes';
// import { useEffect } from 'react';
import { toastLang } from "@/lib/lang/toastLang";
import { useAudioStreamService } from "@/services/salina/audioStream";
import useCreateVideoChatService, {
  CreateChatRoomPayload,
} from "@/services/salina/createVideoChat";
import getFileLinksService from "@/services/salina/getFileLink";
import useWebSocketHook from "./useWebsocket";
import { CONFIG } from "@/config/config";

export type CreateFileIdAndRoomIdProps = {
  type?: string;
  transcriptionName?: string;
  progressBar: string;
  processId: string;
  fileName: string;
  fileType: string;
  videoSource: string;
  uploadedFileType: string;
  fileSize?: number;
  chat_room_id?: string;
  to_be_summarized?: boolean;
};

const useUploadFile = () => {
  const location = useLocation();
  const { pathname } = location;
  const isInVideoChat = pathname === "/video/chat";
  const isInChatroom = pathname === "/chat";
  const isInHomeCard = pathname === "/home";
  const navigate = useNavigate();
  const { useLinkProcess } = useLinkProcessService();
  const { useUploadVideoFile } = useUploadVideoFileService();

  const { mutateAsync: mutateAsyncProcessVid } = useMutation(useLinkProcess);

  // const processIdFromPrams = searchParams.get('processId');

  const {
    setUploadedTranscribePercentage,
    setUploadedTranscriptPercentage,
    setCurrentStateInWords,
  } = useUploadStore();

  const { setVideoLink, setVideoDetails, setAudioStreamLink } =
    transcribeStore();
  const { audioStream } = useAudioStreamService();
  const { userVideoInfo } = userVideoInfoService();
  const { getFileLinks } = getFileLinksService();
  const { useLinkUpload } = useLinkUploadService();
  const { useCreateVideoChat } = useCreateVideoChatService();

  const { currentRoomId } = useChatroomStore();

  const { setShowPip } = videoPlayerStore();

  const { addProcess, vidToProcess, addVid } = useChatWithVideo();

  const { setSocketUrl, dlpMessage } = useWebSocketHook();

  const { getFileProgressDao } = uploadProgressService();

  const { reset: resetZustandBot } = useChatBotResponseStore();

  const { mutateAsync } = useMutation(useUploadVideoFile);
  const { mutateAsync: linkUploadMutation } = useMutation(useLinkUpload);

  const { mutateAsync: mutateCreateFileIdAndRoomId } =
    useMutation(useCreateVideoChat);

  const { mutateAsync: getFileProgressStatus } =
    useMutation(getFileProgressDao);

  const getAudioLink = async ({
    processId,
    hasPIP,
    forVideo = false,
  }: {
    processId: string;
    hasPIP?: boolean;
    forVideo?: boolean;
  }) => {
    try {
      const response = await audioStream({ process_id: processId });
      const audioUrl = response.data.audio_stream_url;
      if (hasPIP) {
        setShowPip(true);
      }

      if (forVideo) {
        setVideoLink(audioUrl);
        return;
      }

      setAudioStreamLink(audioUrl);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: toastLang.error,
        description:
          error.response?.data.message || "Error fetching audio stream",
      });
    }
  };

  const getVideoLink = async ({
    processId,
    hasPIP,
  }: {
    processId: string;
    hasPIP?: boolean;
  }) => {
    try {
      const videoLinkResponse = await getFileLinks({
        process_id: processId,
      });
      const videoUrl = videoLinkResponse.data[0].stream_video_url;
      if (hasPIP) {
        setShowPip(true);
      }
      setVideoLink(videoUrl);
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      if (message === "not found") {
        getVideoLink({ processId, hasPIP });
        return;
      }

      resetZustandBot();

      toast({
        variant: "destructive",
        title: chatWithVideo.creating.error.title,
        description: chatWithVideo.creating.error.description,
      });

      setTimeout(() => {
        navigate("/");
      }, 6000);
    }
  };

  const getUploadedProgess = async ({
    fileId,
    roomId,
    processId,
    fileType,
  }: {
    fileId: string;
    roomId?: string;
    processId?: string;
    fileType?: string;
  }) => {
    try {
      const responseProgress = await getFileProgressStatus({
        file_id: fileId,
      });

      setCurrentStateInWords(responseProgress.status);
      setUploadedTranscriptPercentage(responseProgress.data);

      if (responseProgress.data !== 100 && responseProgress.status !== "Done") {
        setTimeout(
          () => getUploadedProgess({ fileId, roomId, processId, fileType }),
          700
        );

        return;
      }

      resetZustandBot();

      setTimeout(() => {
        if (CONFIG.SALINA_URL) {
          window.location.href = `${CONFIG.SALINA_URL}/transcription/transcript?processId=${vidToProcess._id}&fileId=${fileId}`;
        }
        // if (window.location.origin.includes("ai-beta")) {
        //   window.location.href = `https://ai-beta.salina.app/transcription/transcript?processId=${vidToProcess._id}&fileId=${fileId}`;
        //   return;
        // }
        // if (window.location.origin.includes("localhost")) {
        //   window.location.href = `http://localhost:5174/transcription/transcript?processId=${vidToProcess._id}&fileId=${fileId}`;
        // } else if (window.location.origin.includes("ai-staging")) {
        //   window.location.href = `https://ai-staging.salina.app/transcription/transcript?processId=${vidToProcess._id}&fileId=${fileId}`;
        // } else {
        //   window.location.href = `https://ai-dev.salina.app/transcription/transcript?processId=${vidToProcess._id}&fileId=${fileId}`;
        // }
      }, 2000);

      // if (isInVideoChat) {
      //   setSearcParams(
      //     (prevParams) => {
      //       prevParams.set("fileId", fileId);
      //       prevParams.set("roomId", roomId!);
      //       return prevParams;
      //     },
      //     { replace: true }
      //   );
      // }

      // if (isInHomeCard) {
      //   setOpenUploadVideoModal(false);
      //   // navigate(
      //   //   `${MAIN_ROUTES.TRANSCRIPTION}?processId=${processId}&fileId=${fileId}&type=${fileType}`,
      //   //   { replace: true },
      //   // );
      // }

      // if (singleFile.refetch && isInMyFiles) {
      //   setTimeout(() => {
      //     setDownloadInProgress(false);
      //     queryClient.invalidateQueries({ queryKey: ["all_files_myfiles"] });
      //     singleFile.refetch();
      //     navigate(pathname, { state: "", replace: true });
      //     resetState();
      //   }, 1000);
      // }

      // if (isInChatroom && chat.refetch) {
      //   queryClient.invalidateQueries({ queryKey: ["chat_history"] });
      //   queryClient.invalidateQueries({ queryKey: ["chatrooms"] });
      //   setCurrentFileId(fileId);
      //   // setSearcParams(
      //   //   (prevParams) => {
      //   //     prevParams.set('isProcessed', 'true');
      //   //     return prevParams;
      //   //   },
      //   //   { replace: true },
      //   // );

      //   chat.refetch();
      //   setIsFileAttaching(false);
      //   setIsVideoAttaching(false);
      //   location.state = null;
      //   resetZustandBot();
      // }
    } catch (error) {
      navigate(pathname, { state: "", replace: true });
      const { message } = extractServerErrorMessage(error);

      toast({
        variant: "destructive",
        title: chatWithVideo.creating.error.title,
        description: message || chatWithVideo.creating.error.description,
      });
      resetZustandBot();
      setTimeout(() => {
        navigate("/");
      }, 6000);
    }
  };

  const createFileIdAndRoomId = async (params: CreateFileIdAndRoomIdProps) => {
    const {
      fileName,
      processId,
      fileType,
      progressBar,
      videoSource,
      uploadedFileType,
      fileSize,
      chat_room_id,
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
      chat_room_id: chat_room_id || undefined,
    };

    try {
      const response: any = await mutateCreateFileIdAndRoomId(payload);
      const fileId = response.file_id;
      const roomId = chat_room_id;
      getUploadedProgess({
        fileId,
        roomId,
        processId,
        fileType: uploadedFileType ?? getHostname(videoSource),
      });
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      toast({
        variant: "destructive",
        title: chatWithVideo.creating.error.title,
        description: message || chatWithVideo.creating.error.description,
      });
      resetZustandBot();

      setTimeout(() => {
        navigate("/");
      }, 6000);
    }
  };

  const videoInfo = async ({
    processId,
    fileName,
    stopProcess,
    hasVideoLink = true,
    hasPIP = true,
  }: {
    processId: string;
    fileName?: string;
    stopProcess?: boolean;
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

      if (progressStatus === "locked") {
        setCurrentStateInWords(progressStatus);

        toast({
          variant: "default",
          title: chatWithVideo.noToken.error.title,
          description: chatWithVideo.creating.error.description,
        });
        resetZustandBot();

        redirectToHome();

        return "";
      }

      if (isInVideoChat || isInChatroom || isInHomeCard) {
        addProcess(data[0]);
      }

      setCurrentStateInWords(
        displayStatus || "Reeling in those sweet, sweet words 🎥🔍"
      );
      setUploadedTranscribePercentage(progressBarAsNumber);

      if (progressBarAsString !== "100%" || progressStatus !== "done") {
        setTimeout(() => {
          videoInfo({ processId: responseProcessId });
        }, 1000);

        return "";
      }

      if (hasVideoLink) {
        if (transcription.file_type === TRANSCRIPT_YT && hasVideoLink) {
          if (hasPIP) {
            setShowPip(true);
          }

          const urlHostName = getHostname(transcription.video_source);
          if (urlHostName === "bbc") {
            getAudioLink({ processId: transcription._id, forVideo: true });

            return "";
          }

          setVideoLink(transcription.video_source);
        } else {
          getVideoLink({ processId: transcription._id, hasPIP });
        }
      }

      setVideoDetails(transcription);

      if (
        (progressBarAsString === "100%" || progressStatus === "done") &&
        stopProcess
      ) {
        return transcription;
      }

      const neededParams: CreateFileIdAndRoomIdProps = {
        fileName: transcription.transcription_name! || fileName!,
        processId: transcription._id,
        fileType: transcription.file_type,
        progressBar: transcription.progress_bar.percentDone,
        uploadedFileType: transcription.upload_file_type!,
        videoSource: transcription.video_source,
        fileSize: transcription.file_size_in_bytes!,
        chat_room_id: isInChatroom ? currentRoomId : undefined,
      };

      createFileIdAndRoomId(neededParams);

      return "";
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);

      toast({
        variant: "destructive",
        title: serverResponse || chatWithVideo.creating.error.title,
        description: message || chatWithVideo.creating.error.description,
      });
      resetZustandBot();
      setTimeout(() => {
        navigate("/");
      }, 6000);
      return "";
    }

    // return '';
  };

  const uploadVideoFile = async (file: File) => {
    // const splitText = files[0].title?.split('.');
    // const fileType = splitText[splitText.length - 1];
    const payload = {
      data: {
        app_from: "unified_app",
        transcription_name: file.name,
      },
      file,
    };

    // console.log({ payload });

    try {
      const response = await mutateAsync(payload);
      videoInfo({ processId: response.process_id });

      // if (isInMyFiles) {
      //   // * goto uploadedFiles tsx
      //   navigate(`${pathname}`, {
      //     state: { processId: response.process_id, type },
      //     replace: true,
      //   });

      //   return;
      // }

      // * goto uploadedFiles tsx
      // navigate(
      //   `${pathname}?processId=${
      //     response.process_id
      //   }&type=${file.type?.split('/')[0]}&fileType=${fileType}`,
      //   {
      //     state: { processId: response.process_id, type },
      //     replace: true,
      //   },
      // );
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);

      toast({
        variant: "destructive",
        title: serverResponse || chatWithVideo.uploading.error.title,
        description: message || chatWithVideo.uploading.error.description,
      });
    }
  };

  const uploadVideoLink = async ({
    link,
    selectedModel,
    proceedDlp = true,
  }: {
    link: string;
    selectedModel?: string;
    proceedDlp?: boolean;
  }) => {
    const payload = {
      transcription_name: link,
      video_source: link,
      app_from: "unified_app",
    };

    try {
      const response = await linkUploadMutation(payload);
      if (response.cached) {
        videoInfo({ processId: vidToProcess._id! });
      }
      addVid({
        link,
        model: selectedModel!,
        _id: response.process_id,
        name: getVideoId(link),
      });

      if (proceedDlp) {
        setSocketUrl({
          dlp: `${SALINA.WEBSOCKET.DL_PROGRESS}${response.process_id}`,
        });

        return response;
      }
    } catch (error) {
      const { message } = extractServerErrorMessage(error);
      toast({
        variant: "destructive",
        title: chatWithVideo.uploading.error.title,
        description: message || chatWithVideo.uploading.error.description,
      });
    }
  };

  // linkUploadMutation(
  //   {
  //     transcription_name: getVideoId(link),
  //     video_source: link,
  //     app_from: 'unified_app',
  //   },
  //   {
  //     onSuccess: (response: any) => {
  //       addVid({
  //         link,
  //         model: selectedModel!,
  //         _id: response.process_id,
  //         name: getVideoId(link),
  //       });

  //       if (proceedDlp) {
  //         setSocketUrl({
  //           dlp: `${SALINA.WEBSOCKET.DL_PROGRESS}${response.process_id}`,
  //         });
  //       }
  //     },
  //     onError: (error: any) => {
  //       const { message } = extractServerErrorMessage(error);

  //       toast({
  //         variant: 'destructive',
  //         title: chatWithVideo.uploading.error.title,
  //         description: message || chatWithVideo.uploading.error.description,
  //       });
  //     },
  //   },
  // );

  const processLink = async () => {
    try {
      const response = await mutateAsyncProcessVid({
        process_id: vidToProcess._id,
      });
      videoInfo({ processId: response.process_id });
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      toast({
        variant: "destructive",
        title: chatWithVideo.uploading.error.title,
        description: message || chatWithVideo.uploading.error.description,
      });
    }
  };

  return {
    processLink,
    getVideoLink,
    videoInfo,
    getUploadedProgess,
    uploadVideoFile,
    uploadVideoLink,
    dlpMessage,
    getAudioLink,
  };
};

export default useUploadFile;

/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-prototype-builtins */
/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
import VideoPipModal from '@/components/customs/Onboarding/VideoPipModal';
import ErrorPage from '@/components/customs/errors/ErrorPage';
import VideoTimeline from '@/components/customs/Timeline/VideoTimeline';
import TranscriptChatParent from '@/components/customs/Transcript/TranscriptChatParent';
import TranscriptNotes from '@/components/customs/Transcript/TranscriptNotes';
import TranscriptVideoUpload from '@/components/customs/Transcript/TranscriptVideoUpload';
import TranscriptWithCC from '@/components/customs/Transcript/TranscriptWithCC';
import VideoTranscriptionContainer from '@/components/customs/Transcription/VideoTranscriptionContainer';
import VideoTranscriptionHeader from '@/components/customs/Transcription/VideoTranscriptionHeader';
import Heading from '@/components/customs/Typography/Heading';
import { Modal } from '@/components/customs/Wrappers';
import { useWebSocket } from '@/components/customs/Wrappers/WebsocketProvider';
import { Button, Input } from '@/components/ui';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { useToast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useCreateVideoChatService } from '@/dataServices/salina';
import { CreateChatRoomPayload } from '@/dataServices/salina/createVideoChat';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { CreateFileIdAndRoomIdProps } from '@/hooks/useUploadFile';
import { copyText } from '@/lib/helpers/copyText';
import { durationToTimestamp } from '@/lib/helpers/durationToTimestamp';
import {
  getAudioBase64IDB,
  getVideoBase64IDB,
  // getVideoData,
  getVideoDataIDB,
  getVideoSummaryIDB,
  getVideoThumnailIDB,
  getVideoTranscriptIDB,
  getWaveFormIDB,
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  // persistVideoData,
  // persistVideoData,
  persistVideoDataIDB,
  persistVideoSummaryIDB,
  persistVideoThumbnailIDB,
  persistVideoTranscriptIDB,
  persistWaveFormIDB,
} from '@/lib/helpers/localforagehelper';
import { parseInitialTranscript } from '@/lib/helpers/parseTranscript';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { SALINA } from '@/shared/endpoints/endpoints';
// import { socket } from '@/socket';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
// import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  IProgressiveTranscription,
  // IProgressiveTranscription,
  IProgressiveTranslation,
  ISegments,
  // IVideo,
  IVideoDataDB,
  IVideoTranscriptionDB,
  IWaveform,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { getVideoCover } from '@rajesh896/video-thumbnails-generator';
import { formatDistanceStrict } from 'date-fns';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import WaveSurfer from 'wavesurfer.js';
import { useJoyride } from '@/providers/JoyrideProvider';
// import useMediaQuery from '@/hooks/useMediaQuery';

export type QueryPayloadType = {
  transcribed_id: string;
  youtube_link?: string;
  // file_id: string;
  chat_room_id: string;
  // user_id: string;
  // platform: string;
  // remaining_tokens: number;
  message: string;
  // mode: 'short_summarize';
  // model: string;
  // timezone: string;
  // access_token: string;
  // is_suggest_reply: boolean;
};

const VideoTranscription = () => {
  const { socket } = useWebSocket();
  const xhr = new XMLHttpRequest();
  const { toast } = useToast();
  const waveformRef = useRef<any>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const id = searchParams.get('processId');
  const fileId = searchParams.get('fileId');
  const roomId = searchParams.get('roomId');
  const chatroomIdFromParams = searchParams.get('rid');
  const translationLanguage = searchParams.get('tl');
  const translationService = searchParams.get('translationService');
  // const title = searchParams.get('title');

  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const isInSentenceRoute = pathname.includes('sentence');
  const isInTranscriptionRoute =
    pathname.includes('transcription') || pathname.includes('closecaption');
  // const { user } = useAuthStore();
  const {
    resetTranslatedData,
    setShowTranslatedCloseCaption,
    setShowTranslatedData,
  } = useTranslatedStore([
    'resetTranslatedData',
    'setShowTranslatedCloseCaption',
    'setShowTranslatedData',
  ]);

  // const [transcription, setTranscription] =
  //   useState<IProgressiveTranscription[]>();

  const [parsedCloseCaption, setParsedCloseCaption] = useState<
    IProgressiveTranslation[]
  >([]);

  // console.log({ parsedCloseCaption });

  const {
    closeCaptionDetails,
    processId,
    showShareModal,
    setShowShareModal,
    generatedShareToken,
    setVideoLink,
    showTranscriptWithCC,
    showNotes,
    showChatroom,
    videoLink,
    setCurrentCloseCaption,
    isNotesClicked,
  } = transcribeStore([
    'closeCaptionDetails',
    'processId',
    'showShareModal',
    'setShowShareModal',
    'generatedShareToken',
    'setVideoLink',
    'showTranscriptWithCC',
    'showNotes',
    'showChatroom',
    'videoLink',
    'setCurrentCloseCaption',
    'isNotesClicked',
  ]);
  const {
    transcodedData,
    setTranscodedData,
    status,
    setStatus,
    setRefetch,
    numberpagescached,
    setnumberpagescached,
    setisTranscriptionComplete,
    setcurrentTranscriptPage,
    settotalTranscriptPages,
    totalTranscriptPages,
    currentTranscriptPage,
    isTranscriptionComplete,
    transcription,
    setTranscription,
    cachedTranscriptions,
    setcachedTranscriptions,
    setInitialVideoLanguage,
  } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
    'status',
    'setStatus',
    'setRefetch',
    'numberpagescached',
    'setnumberpagescached',
    'setisTranscriptionComplete',
    'setcurrentTranscriptPage',
    'settotalTranscriptPages',
    'totalTranscriptPages',
    'currentTranscriptPage',
    'isTranscriptionComplete',
    'transcription',
    'setTranscription',
    'cachedTranscriptions',
    'setcachedTranscriptions',
    'setInitialVideoLanguage',
  ]);

  const {
    playerRef,
    videoPlayer,
    setIsVideoPlaying,
    setVideoCurrentTime,
    showVideo,
    setShowPip,
    setResetPlayerState,
    videoJSPlayerRef,
    videoDuration,
  } = videoPlayerStore([
    'playerRef',
    'videoDuration',
    'videoPlayer',
    'setIsVideoPlaying',
    'setVideoCurrentTime',
    'showVideo',
    'setShowPip',
    'setResetPlayerState',
    'videoJSPlayerRef',
    'wasPlayingBeforeSeek',
  ]);

  const { useCreateVideoChat } = useCreateVideoChatService();
  const { createChatRoom } = bebotChatroomService();
  const { getTranscript } = syncTranscript();
  const wasPlayingBeforeSeekRef = useRef(false);

  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);

  //   const { getTranscript, getVideoDetails, isVideoDetailsLoading } = useVideo();
  const { waveformIsReady, showTimeline } = useTimelineStore([
    'waveformIsReady',
    'showTimeline',
  ]);
  const { user, salinaToken } = useAuthStore();
  const { selectedModel, showPdfViewer, showMakeWithAiContent } = useMainStore([
    'selectedModel',
    'showPdfViewer',
    'showMakeWithAiContent',
  ]);
  const { currentRoomId, setCurrentRoomId } = useChatroomStore();
  const { setIsTourOpen } = useJoyride();

  // const { audioStream } = useAudioStreamService();
  const { getVideoLinks } = useUploadVideo();
  // const isIpadView = useMediaQuery('(min-width: 1020px)');

  const { data: audioVideoLinks, isLoading: isLoadingGetVideoApi } =
    getVideoLinks({
      payload: { process_id: id || '', file_type: 'mp4' },
      retry: 0,
    });

  const { mutateAsync: mutateCreateFileIdAndRoomId } =
    useMutation(useCreateVideoChat);

  const [waveform, setWaveform] = useState<IWaveform>();
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [botResponse, setBotResponse] = useState('');
  const [call, setCall] = useState(0);
  const [showOnboardingVideo, setShowOnboardingVideo] = useState(
    !user?.salina_walkthrough,
  );

  // console.log({ thumbnail });

  const getInitialTranscriptProcess = async (currentPageTotal: number) => {
    setCall(call + 1);
    const getInitialTranscript = (await getTranscript({
      process_id: id || '',
      include_fields: ['description', 'process_status'],
    })) as {
      transcribe_timestamps: ISegments[];
      description?: string;
      process_status: string;
      pagination: {
        page: number;
        timestamp_min_range: number;
        total_number_of_page: number;
      };
    };

    if (getInitialTranscript.transcribe_timestamps.length > 0) {
      const parsedInitial = parseInitialTranscript(
        getInitialTranscript.transcribe_timestamps as ISegments[],
      );
      getVideoTranscriptIDB(id || '').then((value) => {
        if (value && value?.isComplete) return;
        const currentTranscription = cachedTranscriptions;
        currentTranscription[getInitialTranscript.pagination.page] =
          parsedInitial;
        setcachedTranscriptions(currentTranscription);
        setTranscription(
          Object.values(
            currentTranscription,
          ).flat() as IProgressiveTranscription[],
        );
      });
      // console.log({
      //   currentPageTotal,
      //   total_page: getInitialTranscript.pagination.total_number_of_page,
      //   state: !(
      //     currentPageTotal <
      //     getInitialTranscript.pagination.total_number_of_page
      //   ),
      // });
      getVideoTranscriptIDB(id || '').then((value) => {
        // console.log(value);
        if (value) {
          const valueChecker = value?.isComplete;
          // console.log({ valueChecker });
          setisTranscriptionComplete(valueChecker);
          return;
        }

        setisTranscriptionComplete(
          !(
            currentPageTotal <
            getInitialTranscript.pagination.total_number_of_page
          ),
        );
      });
      settotalTranscriptPages(
        getInitialTranscript.pagination.total_number_of_page,
      );
      setcurrentTranscriptPage(getInitialTranscript.pagination.page);
      if (getInitialTranscript.process_status === 'done') {
        if (
          getInitialTranscript.pagination.page ===
          getInitialTranscript.pagination.total_number_of_page
        ) {
          persistVideoTranscriptIDB(
            id || '',
            !(
              getInitialTranscript.pagination.page <
              getInitialTranscript.pagination.total_number_of_page
            ),
            getInitialTranscript.pagination.page,
            parsedInitial,
          );
        }
        setStatus('complete');
        // const currentTranscription = cachedTranscriptions;
        // currentTranscription[getInitialTranscript.pagination.page] =
        //   parsedInitial;
        // setcachedTranscriptions(currentTranscription);
      }
    }

    if (getInitialTranscript.description) {
      getVideoSummaryIDB(id || '').then((value) => {
        if (!value || value === '') {
          if (getInitialTranscript.description) {
            setBotResponse(getInitialTranscript.description);
            persistVideoSummaryIDB(id || '', getInitialTranscript.description);
          }
        }
      });
    }
  };

  useEffect(() => {
    getVideoSummaryIDB(id || '').then((value) => {
      if (value && value !== '') {
        setBotResponse(value);
      }
    });
  }, [id]);

  const handleTranscodedAudio = useCallback(async () => {
    if (audioVideoLinks && audioVideoLinks.data.presigned_url.converted) {
      getInitialTranscriptProcess(numberpagescached);

      // join processid to transcription_response event
      socket.emit('join_room', id || processId || '');
      // console.log('socket joined in room');

      getWaveFormIDB(id || '').then(async (value) => {
        if (!value) {
          const generateJson = await fetch(
            SALINA.NEW_WORKFLOW.GET_JSON_WAVEFORM,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                file: audioVideoLinks.data.presigned_url.converted,
              }),
            },
          );

          const waveformJson = await generateJson.json();
          persistWaveFormIDB(id || '', waveformJson);

          if (!waveform) {
            setWaveform(waveformJson);
          }
        } else {
          if (waveform) return;
          setWaveform(value);
        }
      });

      // setTranscodedData({
      //   ...transcodedData,
      //   waveform: waveformJson,
      //   file_name: audioVideoLinks.data.file_name,
      // });
    }
  }, [numberpagescached, audioVideoLinks, id]);

  const resizablePanelWidth = ({
    sizeContainer,
  }: {
    sizeContainer: 'max' | 'min' | 'default';
  }): number => {
    if (sizeContainer === 'default') {
      return 35;
    }

    if (sizeContainer === 'min') {
      return 35;
    }

    if (sizeContainer === 'max') {
      if (makewithairoute) {
        return 40;
      }
      return 80;
    }
    return 30;
  };

  const [zoomSize, setZoomSize] = useState<number>(85);

  const endTime = useMemo(
    () =>
      closeCaptionDetails
        ? durationToTimestamp(videoDuration, 'HH:mm:ss.SSS')
        : '00:00:00',
    [closeCaptionDetails, videoDuration],
  );

  const handleOnTimelineChange = (seekDuration: number) => {
    if (playerRef && playerRef.current) {
      // console.log('onTimelineChange');
      // setVideoPlayer({
      //   ...videoPlayer,
      //   // videoCurrentTime: seekDuration,
      //   videoIsPlaying: false,
      // });
      // playerRef.current.seekTo(seekDuration);
      playerRef.current.seekTo(seekDuration, 'seconds');

      // setTimeout(() => {
      //   // // setIsVideoPlaying(isVideoPlaying);
      //   if (!wasPlayingBeforeSeek) {
      //     // setIsVideoPlaying(false);
      //     playerRef?.current?.getInternalPlayer()?.pause(); // Pause immediately after seeking
      //   } else {
      //     playerRef?.current?.getInternalPlayer()?.play(); // Pause immediately after seeking
      //   }
      //   console.log('after', wasPlayingBeforeSeek);
      //   // setIsVideoPlaying(wasPlayingBeforeSeek);
      // }, 100);
      // setIsVideoPlaying(false);
    }

    if (videoJSPlayerRef) {
      videoJSPlayerRef.currentTime(seekDuration, 'seconds');
    }
  };

  const excessTimestampWidth = useMemo(() => {
    if (closeCaptionDetails) {
      const end =
        // @ts-ignore
        closeCaptionDetails[closeCaptionDetails.length - 1]?.timestamp_end ||
        '00:00:00.000';
      return timestampToWidth(endTime, end) < 0
        ? 0
        : timestampToWidth(endTime, end);
    }
    return 0; // Default value when transcribeTimestamps is undefined
  }, [endTime, closeCaptionDetails]);

  const timelineWidth = useMemo(() => {
    const [hours, minutes, seconds] = endTime.split(':').map((i) => +i);

    const [totalClipSeconds] = formatDistanceStrict(
      new Date(2000, 0, 1, 0, 0, 0),
      new Date(2000, 0, 1, hours, minutes, seconds),
      {
        unit: 'second',
      },
    ).split(' ');

    return +totalClipSeconds * zoomSize;
  }, [endTime, zoomSize]);

  useEffect(() => {
    return () => {
      setisTranscriptionComplete(false);
      setStatus('');
      setTranscription([]);
      setShowTranslatedData([]);
      setShowTranslatedCloseCaption([]);
      setcachedTranscriptions({});
      setVideoCurrentTime(0);
      setIsVideoPlaying(false);
      setTranscodedData(
        {
          id: '',
          video_url: '',
          audio_url: '',
          source_file_type: 'video/mp4',
          created_at: '',
          video_base64: '',
          audio_base64: '',
          thumbnail: '',
          video_source: new File([], ''),
          waveform: undefined,
          file_name: '',
        },
        true,
      );
    };
  }, []);

  // const updateChunkedDuration = useCallback(
  //   (time: any) => {
  //     // Binary search to find the index of the next timestamp in chunkedDuration that is greater than the time
  //     let left = 0;
  //     let right = chunkedDuration.length - 1;
  //     let nextIndex = -1;

  //     while (left <= right) {
  //       const mid = Math.floor((left + right) / 2);
  //       const midTimestamp = timestampToSeconds(chunkedDuration[mid]);

  //       if (midTimestamp <= time) {
  //         left = mid + 1;
  //       } else {
  //         nextIndex = mid;
  //         right = mid - 1;
  //       }
  //     }

  //     // If nextIndex is -1 or greater than the last index, no need to update chunkedDuration
  //     // if (nextIndex === -1) return;

  //     const newTimestamp = chunkedDuration[nextIndex];
  //     if (newTimestamp !== currentTimestamp) {
  //       setCurrentTimestamp(newTimestamp);
  //     }
  //     if (nextIndex >= chunkedDuration.length || nextIndex === -1) {
  //       setCurrentTimestamp(durationToTimestamp(time));
  //     }
  //   },
  //   [videoPlayer.videoCurrentTime],
  // );

  const fetchData = useCallback(async () => {
    if (audioVideoLinks) {
      const getAudio = await fetch(
        audioVideoLinks.data.presigned_url.converted,
      );

      // setVideoLink(audioVideoLinks.data.presigned_url.raw);

      const getAudioBlob = await getAudio.blob();
      const audioUrl = URL.createObjectURL(getAudioBlob);
      const getVideo = await fetch(audioVideoLinks.data.presigned_url.raw);
      const getVideoBlob = await getVideo.blob();
      const videoUrl = URL.createObjectURL(getVideoBlob);

      // const finalVideoB64 = await blobToBase64(getVideoBlob) as ArrayBuffer;
      // const finalAudioB64 = await blobToBase64(getAudioBlob) as ArrayBuffer;

      // setPlayerLink({
      //   file_name: transcodedData.file_name,
      //   audioUrl,
      //   videoUrl,
      // });

      // setVideoLink(videoUrl);

      if (id) {
        // persistVideoData('files', id, {
        //   ...transcodedData,
        //   file_name: audioVideoLinks.data.file_name,
        //   video_base64: getVideoBlob,
        //   audio_base64: getAudioBlob,
        //   audio_url: audioUrl,
        //   video_url: videoUrl,
        // });

        persistVideoBase64IDB(id, getVideoBlob);
        persistAudioBase64IDB(id, getAudioBlob);
        persistVideoDataIDB(id, {
          file_name: audioVideoLinks.data.file_name,
          audio_url: audioUrl,
          video_url: videoUrl,
          id,
          source_file_type: '',
          created_at: '',
          language_code: '',
        });

        setTranscodedData(
          {
            file_name: audioVideoLinks.data.file_name,
            video_base64: getVideoBlob,
            audio_base64: getAudioBlob,
            audio_url: audioUrl,
            video_url: videoUrl,
          },
          true,
        );
      }
    }
  }, [audioVideoLinks]);

  const handleQuery = (payload: QueryPayloadType) => {
    setIsBotTyping(true);

    setRefetch(false);

    const endingResponseRegex = /"data": \["usage".*/g;

    const formData = new FormData();

    formData.append('transcribed_id', payload.transcribed_id!);
    formData.append('user_id', user ? user._id : '');
    formData.append('chat_room_id', payload.chat_room_id);
    formData.append('messages', payload.message);
    formData.append('remaining_tokens', (100000).toString());
    formData.append('model', selectedModel);
    formData.append('platform', 'salina');
    xhr.open('POST', SALINA.NEW_WORKFLOW.GENERATE_SUMMARY);
    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);
    xhr.timeout = 300000;
    xhr.onerror = () => {
      window.location.reload();
    };
    xhr.onprogress = () => {
      if (xhr.status === 401) {
        // console.log('recall');
        return;
      }
      if (xhr.status >= 400) {
        const parse: { message: string; data: []; success: boolean } =
          JSON.parse(xhr.responseText);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || parse.message || errorLang.tryAgain,
          duration: 4000,
        });

        return;
      }
      if (xhr.status >= 500) {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || errorLang.tryAgain,
          duration: 4000,
        });

        return;
      }
      // console.log(xhr.responseText);
      // if (xhr.responseText.includes('"data": [{"')) {
      //   if (id) {
      //     // persistVideoData('files', id, {
      //     //   ...transcodedData,
      //     //   // bebot_file_id: payload.file_id,
      //     //   bebot_room_id: payload.chat_room_id,
      //     //   thumbnail: thumbnail || '',
      //     // });
      //     // setTranscodedData({
      //     //   ...transcodedData,
      //     //   // bebot_file_id: payload.file_id,
      //     //   // bebot_room_id: payload.chat_room_id,
      //     //   thumbnail: thumbnail || '',
      //     // });
      //   }
      //   setIsBotTyping(false);
      // } else {
      const splitText = xhr.responseText.split('}{');
      const cleanText = splitText.map((item) =>
        item
          .replace(`"content": "`, '')
          .replace(/"$/, '')
          .replace('{', '')
          .replace('}', '')
          .replace('\\"', '"')
          .replace('\\n\\n', '\n\n')
          .replace('\\n', '\n')
          .replace('\\u', ''),
      );
      const joinText = cleanText.join('').replace(/"$/, '');
      // console.log(joinText);

      setBotResponse(joinText.replace(endingResponseRegex, ''));

      const found = endingResponseRegex.test(joinText);

      if (found) {
        setIsBotTyping(false);
      }
    };
    // };
    xhr.send(formData);
  };

  const handleCreateChatroom = async (transcriptText?: string) => {
    try {
      const response = await createChatroomMutation({ is_ai_search: true });
      setCurrentRoomId(response.chat_room_id);
      setTranscodedData(
        {
          bebot_room_id: response.chat_room_id,
        },
        true,
      );

      // const transcriptTexts = transcription
      //   ? transcription.map((item) => item.text).join(' ')
      //   : '';

      handleQuery({
        chat_room_id: response.chat_room_id,
        transcribed_id: id!,
        message: transcriptText ?? '',
      });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(e);
    }
  };

  const createFileIdAndRoomId = useCallback(
    async (params: CreateFileIdAndRoomIdProps) => {
      const {
        fileName,
        processId: transcribedId,
        fileType,
        progressBar,
        // videoSource,
        uploadedFileType,
        fileSize,
        chat_room_id,
      } = params;

      const payload: CreateChatRoomPayload = {
        transcription_id: transcribedId,
        file_name: fileName,
        extension: fileType,
        file_size: fileSize,
        platform: 'unified',
        chat_room_id,

        file: {
          type: uploadedFileType,
          transcription_name: fileName,
          progress_bar: progressBar,
          processId: transcribedId,
        },
      };

      // if (upload.to_be_summarized) {
      //   payload.to_be_summarized = true;
      // }

      // if (isInChatRoom) {
      //   payload.chat_room_id = isInChatRoom;
      // }

      // if (upload.chatroomId) {
      //   payload.chat_room_id = upload.chatroomId;
      // }

      try {
        const response: any = await mutateCreateFileIdAndRoomId(payload);
        if (id) {
          if (uploadedFileType === 'audio') {
            // persistVideoData('files', id, {
            //   ...transcodedData,
            //   bebot_file_id: response.file_id,
            //   transcript: transcription,
            //   bebot_room_id: response.chat_room_id!,
            //   status: 'complete',
            //   waveform,
            //   video_summary: botResponse,
            // });

            // persistVideoSummaryIDB(id, botResponse);
            // persistVideoDataIDB(id, {
            //   ...transcodedData,
            // });

            // getVideoTranscriptIDB(id).then((value) => {
            //   if (value) return;
            //   if (value?.isComplete) return;

            //   if (transcription) {
            //     persistVideoTranscriptIDB(
            //       id,
            //       true,
            //       numberpagescached,
            //       transcription,
            //     );
            //   }
            // });

            // setTranscodedData({
            //   ...transcodedData,
            //   bebot_file_id: response.file_id,
            //   transcript: transcription,
            //   bebot_room_id: response.chat_room_id!,
            //   status: 'complete',

            //   waveform,
            //   video_summary: botResponse,
            // });

            setSearchParams(
              (prev) => {
                prev.set('fileId', response.file_id);
                prev.set('roomId', response.chat_room_id!);
                return prev;
              },
              // { replace: true },
            );
          } else {
            getVideoCover(videoLink).then((res: string) => {
              // const [, secondThumbnail] = res;
              // console.log(res);
              // setThumbnail(res);
              // console.log('done generating thumbnail');
              // persistVideoData('files', id, {
              //   ...transcodedData,
              //   bebot_file_id: response.file_id,
              //   transcript: transcription,
              //   bebot_room_id: response.chat_room_id!,
              //   status: 'complete',
              //   thumbnail: res,
              //   waveform,
              //   video_summary: botResponse,
              // });

              persistVideoSummaryIDB(id, botResponse);
              persistVideoDataIDB(id, {
                ...transcodedData,
                thumbnail: res,
              });

              getVideoTranscriptIDB(id).then((value) => {
                if (value) return;
                if (value?.isComplete) return;

                if (transcription) {
                  persistVideoTranscriptIDB(
                    id,
                    true,
                    numberpagescached,
                    transcription,
                  );
                }
              });

              // setTranscodedData({
              //   ...transcodedData,
              //   bebot_file_id: response.file_id,
              //   transcript: transcription,
              //   bebot_room_id: response.chat_room_id!,
              //   status: 'complete',
              //   thumbnail: res,
              //   waveform,
              //   video_summary: botResponse,
              // });

              setSearchParams(
                (prev) => {
                  prev.set('fileId', response.file_id);
                  prev.set('rid', response.chat_room_id!);
                  if (
                    translationLanguage !== null &&
                    !user.salina_walkthrough
                  ) {
                    prev.set('translationLanguage', translationLanguage!);
                    prev.set('translationService', 'google');
                    prev.delete('tl');
                  }
                  return prev;
                },
                // { replace: true },
              );
            });
          }
        }
      } catch (error) {
        const handleBeforeUnload = async (event: BeforeUnloadEvent) => {
          event.preventDefault();
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
          window.removeEventListener('beforeunload', handleBeforeUnload);
        };
      }
    },
    [transcription, id],
  );

  useEffect(() => {
    if (status === 'complete' && id && !transcodedData.transcript) {
      // persistVideoData('files', id, {
      //   ...transcodedData,
      //   transcript: transcription,
      //   status,
      // });
      persistVideoDataIDB(id, {
        ...transcodedData,
        status,
      });

      if (!isTranscriptionComplete) {
        // setisTranscriptionComplete(true);
        getVideoTranscriptIDB(id || '').then((value) => {
          if (value) return;
          if (value?.isComplete) return;
          // console.log({ currentTranscriptPage, totalTranscriptPages, value });
          if (currentTranscriptPage === 1 && totalTranscriptPages === 1) {
            /** This condition checks if transcript is from websocket since websocket is not paginated, current page and total page state is default to one */
            persistVideoTranscriptIDB(
              id,
              true,
              numberpagescached,
              transcription || [],
            );
          } else if (
            currentTranscriptPage === totalTranscriptPages &&
            currentTranscriptPage !== 1 &&
            totalTranscriptPages !== 1
          ) {
            /** This condition checks if transcript is from api syncer, it checks if current page is already in the last page, hence same value as the total page. It also checks if total page and current page is both not equals one because it is always defaultly equals */
            persistVideoTranscriptIDB(
              id,
              true,
              numberpagescached,
              transcription || [],
            );
          }
        });

        setTranscodedData(
          {
            transcript: transcription,
            status,
          },
          true,
        );
      }
    }
  }, [
    status,
    numberpagescached,
    totalTranscriptPages,
    currentTranscriptPage,
    isTranscriptionComplete,
  ]);

  useEffect(() => {
    if (status === 'complete' && !fileId && !transcodedData.bebot_file_id) {
      createFileIdAndRoomId({
        fileName: transcodedData.file_name || 'onboarding-video',
        processId: id!,
        fileType: (transcodedData.video_base64 as Blob)?.type || 'video/mp4',
        progressBar: '100%',
        videoSource: transcodedData.file_name,
        uploadedFileType: uploadFileTypeChecker(transcodedData.file_name),
        fileSize: (transcodedData.video_base64 as Blob)?.size || 0,
        chat_room_id: currentRoomId,
      });
    }
  }, [status, transcodedData.video_base64]);

  useEffect(() => {
    if (status === 'complete' && fileId && roomId) {
      if (id) {
        if (!transcodedData.thumbnail) {
          getVideoCover(videoLink).then((res: string) => {
            // persistVideoData('files', id, {
            //   ...transcodedData,
            //   bebot_file_id: fileId!,
            //   transcript: transcription,
            //   bebot_room_id: roomId!,
            //   status: 'complete',
            //   thumbnail: res,
            //   waveform,
            //   video_summary: botResponse,
            // });

            persistVideoDataIDB(id, {
              ...transcodedData,
              bebot_file_id: fileId!,
              bebot_room_id: roomId!,
              status: 'complete',
              thumbnail: res,
            });

            getWaveFormIDB(id).then((value) => {
              if (value) return;
              persistWaveFormIDB(id, waveform!);
            });
            persistVideoSummaryIDB(id, botResponse);

            setTranscodedData(
              {
                bebot_file_id: fileId,
                transcript: transcription,
                bebot_room_id: roomId!,
                status: 'complete',
                thumbnail: res,
                waveform,
                video_summary: botResponse,
              },
              true,
            );
          });
        }
      }
    }
  }, [status]);

  useEffect(() => {
    if (transcription && transcription.length === 1) {
      const { language_code, language } = transcription[0];

      setInitialVideoLanguage(language!);

      persistVideoDataIDB(id!, {
        ...transcodedData,
        language_code,
      });

      return;
    }

    if (
      transcription &&
      transcription.length === 2 &&
      !transcodedData.bebot_room_id
    ) {
      const transcriptTexts = transcription.map((item) => item.text).join(' ');

      if (botResponse === '') {
        getVideoSummaryIDB(id || '').then((value) => {
          if (!value || value === '') {
            handleCreateChatroom(transcriptTexts);
          }
        });
      }
    }
  }, [transcription, botResponse, id]);

  useEffect(() => {
    setShowPip(false);
    setVideoLink('');
    setResetPlayerState();
    resetTranslatedData();
    setCurrentCloseCaption('');
    if (!id) return;

    if (id) {
      // setProcessId(id);
      //   getTranscript(30);
      // handleTranscodedAudio();
    }
  }, []);

  // useEffect(() => {
  //   console.log({ audioVideoLinks, waveform, status });
  //   if (audioVideoLinks && !waveform) {
  //     console.log('HELOOOOOOO');
  //     // handleTranscodedAudio();
  //   }
  // }, [audioVideoLinks, status, waveform]);

  useEffect(() => {
    if (botResponse !== '' && !isBotTyping) {
      if (id) {
        // persistVideoData('files', id, {
        //   ...transcodedData,
        //   video_summary: botResponse,
        // });
        persistVideoSummaryIDB(id, botResponse);

        setTranscodedData(
          {
            video_summary: botResponse,
          },
          true,
        );
      }
    }
  }, [botResponse, isBotTyping]);

  const initialMediasLoad = async () => {
    if (id) {
      const videoBase64 = await getVideoBase64IDB(id);
      const audioBase64 = await getAudioBase64IDB(id);
      const videoUrl = videoBase64
        ? URL.createObjectURL(videoBase64 as Blob)
        : '';
      const audioUrl = audioBase64
        ? URL.createObjectURL(audioBase64 as Blob)
        : '';
      const video_source = new File([new Blob([videoBase64])], 'input');

      // setPlayerLink({
      //   file_name: transcodedData.file_name,
      //   audioUrl,
      //   videoUrl,
      // });

      // setVideoLink(videoUrl);

      setTranscodedData(
        {
          video_url: videoUrl,
          audio_url: audioUrl,
          audio_base64: audioBase64,
          video_base64: videoBase64,
          video_source,
        },
        true,
      );

      if (
        audioBase64 === '' ||
        !audioBase64 ||
        videoBase64 === '' ||
        !videoBase64
      ) {
        fetchData();
      }
    }
  };

  const initailSummaryAndTranscriptLoad = async () => {
    if (id) {
      const video_summary = await getVideoSummaryIDB(id);
      const transcript: IVideoTranscriptionDB = await getVideoTranscriptIDB(id);

      setTranscodedData(
        {
          video_summary,
          transcript: transcript?.data || [],
          id,
        },
        true,
      );

      if (transcript && transcript.numberpagescached) {
        setnumberpagescached(transcript.numberpagescached);
      }

      if (
        !transcript ||
        !transcript.data ||
        !transcript.isComplete ||
        !video_summary ||
        video_summary === ''
      ) {
        getInitialTranscriptProcess(1);
      } else {
        setTranscription(transcript.data);
        if (transcript.isComplete) {
          setisTranscriptionComplete(true);
        }
      }
      if (transcript && transcript.isComplete) {
        settotalTranscriptPages(transcript.numberpagescached);
        // setStatus('complete');
      }
    }
  };

  const initialWaveformLoad = async () => {
    if (id) {
      const cachedwaveform = await getWaveFormIDB(id);

      if (!waveform && cachedwaveform) {
        setWaveform(cachedwaveform);
      }

      if (!cachedwaveform && !waveform) {
        handleTranscodedAudio();
      }
    }
  };

  const initialThumbnailLoad = async () => {
    if (id) {
      const thumbnail = await getVideoThumnailIDB(id);

      if (thumbnail) {
        setTranscodedData(
          {
            thumbnail,
          },
          true,
        );
      } else {
        getVideoCover(
          audioVideoLinks?.data?.presigned_url?.raw || videoLink,
        ).then((res: string) => {
          persistVideoThumbnailIDB(id, res);
          setTranscodedData(
            {
              thumbnail,
            },
            true,
          );
        });
      }
    }
  };

  useEffect(() => {
    if (id) {
      initialThumbnailLoad();
    }
  }, [id, videoLink, audioVideoLinks]);

  useEffect(() => {
    if (id) {
      initialMediasLoad();
      initailSummaryAndTranscriptLoad();
      initialWaveformLoad();

      getVideoDataIDB(id)
        .then(async (data: IVideoDataDB) => {
          if (data) {
            const transcript: IVideoTranscriptionDB =
              await getVideoTranscriptIDB(id);

            setTranscodedData(
              {
                file_name: data.file_name || 'input.mp4',
                bebot_file_id: data.bebot_file_id,
                bebot_room_id: data.bebot_room_id,
                thumbnail: data.thumbnail || '',
              },
              true,
            );

            if (
              (data?.status && data?.status === 'complete') ||
              (transcript && transcript?.isComplete)
            ) {
              setStatus('complete');
            }
            // setBotResponse(video_summary || '');
            setCurrentRoomId(data.bebot_room_id);

            if (!data.bebot_file_id && !data.bebot_room_id) {
              socket.emit('join_room', id || processId || '');
              // console.log('socket joined in room');
            }
          }
        })
        .catch((err) => {
          // eslint-disable-next-line no-console
          console.log(err);
        });
    }
  }, [id, audioVideoLinks]);

  // useEffect(() => {
  //   let timeout: any;
  //   if (id) {
  //     if(!transcodedData.video_base64 || !transcodedData.audio_base64 || !waveform || (!transcription || transcription.length === 0)){
  //       console.log("HELLO WORLD")
  //       timeout = setTimeout(initialTranscriptionLoad, 1000);
  //     }
  //   }

  //   return () => clearTimeout(timeout);
  // }, [audioVideoLinks, id, waveform, transcodedData]);

  // useEffect(() => {
  //   if (
  //     id &&
  //     waveform &&
  //     transcodedData.audio_url &&
  //     transcodedData.video_url &&
  //     transcodedData.file_name !== 'input.mp3'
  //   ) {
  //     // persistVideoData('files', id, {
  //     //   ...transcodedData,
  //     //   id,
  //     //   waveform,
  //     // });
  //     getWaveFormIDB(id).then((value) => {
  //       if (value) return;
  //       persistWaveFormIDB(id, waveform);
  //     });
  //     // setTranscodedData({
  //     //   ...transcodedData,
  //     //   id,
  //     //   waveform,
  //     // });
  //   }
  // }, [transcodedData, waveform]);

  //   useEffect(() => {
  //     if (currentTimestamp) {
  //       getVideoDetails({ isChunking: true });
  //     }
  //   }, [currentTimestamp]);

  //   useEffect(() => {
  //     if (processId) {
  //       fetchData();
  //     }
  //   }, [processId]);

  useEffect(() => {
    if (waveformRef.current && waveform && transcodedData.audio_base64) {
      const wavesurfer = WaveSurfer.create({
        container: '#waveform',
        height: 'auto',
        waveColor: '#717171',
        progressColor: '#717171',
        hideScrollbar: true,
        cursorWidth: 0,
        minPxPerSec:
          videoDuration > 600
            ? timelineWidth / videoDuration + 0.1
            : timelineWidth / videoDuration,
        interact: false,
        fillParent: true,
        peaks: waveform.data,
        normalize: true,
        // width: 'fit-content',
        // normalize: true,
      });

      wavesurfer.load(
        URL.createObjectURL(transcodedData.audio_base64 as Blob),
        waveform.data,
      );

      wavesurfer.on('ready', () => {
        waveformRef.current = wavesurfer;
      });

      wavesurfer.on('redrawcomplete', () => {
        // wavesurfer.zoom(zoomSize + 150);
        // setIsWaveformReady(true);
        // console.log('redrawcomplete');
      });

      wavesurfer.on('redraw', () => {
        // setIsWaveformReady(false);
        // console.log('redraw');
      });

      wavesurfer.on('loading', () => {
        // console.log('loading');
        // setIsWaveformReady(false);
        // setWaveformProgress(percent);
        // console.log('loading');
      });

      return () => wavesurfer.destroy();
    }
  }, [waveform, transcodedData.audio_base64]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setIsVideoPlaying(false);
        // setVideoPlayer({
        //   ...videoPlayer,
        //   videoIsPlaying: false,
        // });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Clean up the event listener on component unmount
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [videoPlayer]);

  useEffect(() => {
    // transcription_response websocket key listening for cc response
    // transcription_transcript_response websocket key listening for transcription response
    socket.on('transcription_response', (data: string) => {
      if (status === 'complete') return;

      const parseData = JSON.parse(data);

      if (parseData.hasOwnProperty('status') && parseData.status === 'done') {
        setStatus('complete');
        return;
      }

      setTranscription([parseData], true);
    });

    // socket.on('Sentence', (data: string) => {
    //   const parseData = JSON.parse(data);

    //   if (parseData.data) {
    //   }
    //     console.log('videoTranscript', parseData.data);
    // });

    return () => {
      // socket.off('Sentence');
      socket.off('transcription_response');
    };
  }, []);

  // useEffect(() => {
  //   socket.on('extraction_status', (data: string) => {
  //     const parseData = JSON.parse(data) as {
  //       progress_bar: number;
  //       status: string;
  //     };
  //     // setProgressData(parseData);
  //   });

  //   return () => {
  //     socket.off('extraction_status');
  //   };
  // }, []);

  useEffect(() => {
    if (status === 'complete') {
      socket.off('transcription_response');
    }
  }, [status]);

  useEffect(() => {
    if (!user?.salina_walkthrough && fileId) {
      if (translationLanguage !== null || translationService !== null) {
        setIsTourOpen(false);
      } else {
        setIsTourOpen(true);
      }
    }
  }, [user?.salina_walkthrough, fileId]);

  // console.log(transcriptDetails);
  // console.log(closeCaptionDetails);
  // console.log(transcription);

  if (
    (!audioVideoLinks && !isLoadingGetVideoApi) ||
    ((fileId === null ||
      fileId === '' ||
      fileId === undefined ||
      fileId === 'null') &&
      !isInTranscriptionRoute)
  )
    return <ErrorPage />;

  // console.log('HELLLOOOOOO');

  return (
    <div className="w-full h-full bg-red-500/0">
      <VideoTranscriptionHeader />
      <div className="flex flex-col bg-red-500/0 h-[calc(100svh-3rem)]">
        <ResizablePanelGroup direction="horizontal" className="">
          <ResizablePanel minSize={50}>
            <VideoTranscriptionContainer
              transcription={transcription}
              parsedCloseCaption={parsedCloseCaption}
              setParsedCloseCaption={setParsedCloseCaption}
              key="transcript-key"
            />
          </ResizablePanel>

          {(showVideo ||
            (showChatroom && chatroomIdFromParams) ||
            (showNotes && isNotesClicked) ||
            showTranscriptWithCC) && (
            <ResizableHandle
              withHandle
              handleParentClassName="translate-y-[3rem]"
              className="bg-stroke-card z-50"
            />
          )}

          {showVideo && (
            <ResizablePanel
              defaultSize={resizablePanelWidth({ sizeContainer: 'default' })}
              minSize={resizablePanelWidth({ sizeContainer: 'min' })}
              maxSize={resizablePanelWidth({ sizeContainer: 'max' })}
            >
              <div className="w-full h-full">
                <TranscriptVideoUpload
                  botResponse={botResponse.replace(/\[\d+\]: #\(\d+\)/g, '')}
                />
              </div>
            </ResizablePanel>
          )}
          {showChatroom && (makewithairoute || isInSentenceRoute) && (
            <ResizablePanel defaultSize={30} minSize={30} maxSize={40}>
              <div
                className={cn(
                  'w-full h-full',
                  !chatroomIdFromParams && 'border-l border-gray-500',
                )}
              >
                <TranscriptChatParent />
              </div>
            </ResizablePanel>
          )}
          {showNotes && (makewithairoute || isInSentenceRoute) && (
            <ResizablePanel defaultSize={30} minSize={30} maxSize={40}>
              <div
                className={cn(
                  'w-full h-full',
                  !isNotesClicked && 'border-l border-gray-500',
                )}
              >
                <TranscriptNotes />
              </div>
            </ResizablePanel>
          )}
          {showTranscriptWithCC && makewithairoute && (
            <ResizablePanel defaultSize={30} minSize={33} maxSize={40}>
              <div className="w-full h-full">
                <TranscriptWithCC
                  setParsedCloseCaption={setParsedCloseCaption}
                />
              </div>
            </ResizablePanel>
          )}
          {showPdfViewer && makewithairoute && !showMakeWithAiContent && (
            <ResizablePanel defaultSize={28} minSize={30} maxSize={32}>
              {/* TODO: Connect to PdfViewer endpoint */}
              {/* <PdfViewer width="w-full" /> */}
              <div className="bg-blue-500 text-white w-full h-screen text-center flex items-center justify-center">
                Connect to PdfViewer endpoint
              </div>
            </ResizablePanel>
          )}
        </ResizablePanelGroup>

        <VideoTimeline
          onGrab={() => {
            if (videoJSPlayerRef) {
              // return true if the player is currently paused

              wasPlayingBeforeSeekRef.current = !videoJSPlayerRef.paused();
              videoJSPlayerRef.pause();
            }
          }}
          onRelease={() => {
            if (!videoJSPlayerRef) return;

            if (wasPlayingBeforeSeekRef.current) {
              videoJSPlayerRef.play();
            } else {
              videoJSPlayerRef.pause();
            }
          }}
          ref={waveformRef}
          endTime={endTime}
          onChange={handleOnTimelineChange}
          // duration={playerRef.current?.getDuration() || 0}
          excessTimestampWidth={excessTimestampWidth}
          showTimeline={showTimeline}
          // setShowTimeline={setShowTimeline}
          // waveformProgress={waveformProgress}

          zoomSize={zoomSize}
          setZoomSize={setZoomSize}
          isWaveformReady={waveformIsReady}
          timelineWidth={timelineWidth}
          transcription={transcription}
        />
      </div>

      {showShareModal && (
        <Modal
          open={showShareModal}
          className="w-[35dvw] h-fit !p-0"
          onClose={() => setShowShareModal(false)}
          children={
            <div className="flex flex-col w-full gap-3 px-8 py-6">
              <Heading
                title={transcodedData?.file_name}
                level={5}
                className="font-semibold break-words line-clamp-3"
              >
                Share {`"${transcodedData?.file_name}"`}
              </Heading>
              <hr />
              <div className="flex flex-col w-full">
                <span className="text-base font-semibold">Public Access</span>
                <span className="text-sm opacity-30">
                  Anyone with the link can view
                </span>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    id="share-link-input-videotranscription"
                    type="text"
                    placeholder="Share Link"
                    className=""
                    readOnly
                    value={`${window.location.origin}/video/shared?share=${generatedShareToken}`}
                  />
                </div>
                <Button
                  id="copy-link-button-video-transcription"
                  className="flex-1 max-w-[6rem]"
                  onClick={() => {
                    setShowShareModal(false);
                    copyText(
                      `${window.location.origin}/video/shared?share=${generatedShareToken}`,
                      'Share link copied!',
                    );
                  }}
                >
                  Copy Link
                </Button>
              </div>
            </div>
          }
        />
      )}
      {showOnboardingVideo && !fileId && (
        <Modal
          rootClassName="!bg-transparent fixed left-[5%] bottom-[5%] flex justify-start items-end"
          className="border shadow-xl border-stroke-card"
          open={showOnboardingVideo}
          onClose={() => setShowOnboardingVideo(false)}
          children={<VideoPipModal />}
        />
      )}
    </div>
  );
};

export default memo(VideoTranscription);

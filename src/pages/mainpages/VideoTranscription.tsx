/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-prototype-builtins */
/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
import ErrorPage from '@/components/customs/errors/ErrorPage';
import VideoTimeline from '@/components/customs/Timeline/VideoTimeline';
import TranscriptNotes from '@/components/customs/Transcript/TranscriptNotes';
import TranscriptVideoUpload from '@/components/customs/Transcript/TranscriptVideoUpload';
import TranscriptChatParent from '@/components/customs/TranscriptChat/TranscriptChatParent';
import FindAndReplaceModal from '@/components/customs/Transcription/NewWorkflow/FindAndReplaceModal';
import VideoTranscriptionContainer from '@/components/customs/Transcription/VideoTranscriptionContainer';
import Heading from '@/components/customs/Typography/Heading';
import { Modal } from '@/components/customs/Wrappers';
import { useWebSocket } from '@/components/customs/Wrappers/WebsocketProvider';
import { Button, Input } from '@/components/ui';
import { ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import getFileLinksService from '@/dataServices/salina/getFileLink';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import videoService from '@/dataServices/salina/new-workflow/videoService';
import {
  baseQueryKeyVideoDetails,
  videoServices,
} from '@/dataServices/salina/videoServices';
import useMoveTime from '@/hooks/useMoveTime';
import { useOnTabActive } from '@/hooks/useTabVisibility';
import { copyText } from '@/lib/helpers/copyText';
import { durationToTimestamp } from '@/lib/helpers/durationToTimestamp';
import {
  getAudioBase64IDB,
  getVideoBase64IDB,
  getVideoDataIDB,
  getVideoTranscriptCloseCaptionIDB,
  getVideoTranscriptIDB,
  getVideoTranscriptSentencesIDB,
  getWaveFormIDB,
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  persistVideoDataIDB,
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
  persistWaveFormIDB,
} from '@/lib/helpers/localforagehelper';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import Icon from '@/assets/icons/Icon';
import HighlightSelection from '@/components/customs/Transcription/HighlightSelection';
import SidePanelIcons from '@/components/customs/Transcription/sidePanelIcons';
import TrancriptionDownloadButton from '@/components/customs/Transcription/TranscriptionDownloadButton';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import {
  decompressBase64,
  // populateWords,
  sortByTimestampStart,
} from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import {
  TranscribeSegment,
  WebsocketTranscriptionResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  IVideoDataDB,
  IVideoTranscriptionDB,
  IWaveform,
  TranscriptionType,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { formatDistanceStrict } from 'date-fns';
import { motion } from 'framer-motion';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useTimer } from 'react-timer-hook';
import WaveSurfer from 'wavesurfer.js';
import TranscriptionsHeader from '@/components/customs/Transcription/NewWorkflow/TranscriptionsHeader';

export type QueryPayloadType = {
  transcribed_id: string;
  youtube_link?: string;
  chat_room_id: string;
  message: string;
};

// type TranscriptionTranscriptResponseType = {
//   segments: {
//     _id: string;
//     segment_idx: number;
//     timestamp_end: string;
//     timestamp_start: string;
//     timestamp_text: string;
//     words: IWordSegments[];
//   }[];
//   status: string;
//   timestamp_end: string;
//   timestamp_start: string;
//   timestamp_text: string;
//   _id: string;
// };

const SidebarComponent = ({
  children,
  className = '',
  isVisible = true,
}: {
  children: React.ReactNode;
  className?: string;
  isVisible?: boolean;
}) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: '100%' }}
      animate={{
        opacity: isVisible ? 1 : 0,
        x: isVisible ? '0%' : '100%',
      }}
      exit={{ opacity: 0, x: '100%' }}
      transition={{
        duration: 0.5,
        type: 'spring',
        ease: 'easeOut',
        delay: 0,
      }}
    >
      {children}
    </motion.div>
  );
};

/**
 * This component manages the transcription process for videos, including uploading, displaying transcripts,
 * handling translations, managing chatrooms, and integrating with various services and stores.
 * It orchestrates the layout using resizable panels and handles user interactions such as sharing,
 * copying links, and onboarding.
 */
const VideoTranscription = () => {
  const queryClient = useQueryClient();
  const { socket, websocketIsConnected } = useWebSocket();
  const waveformRef = useRef<any>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const id = searchParams.get('processId');
  const fileId = searchParams.get('fileId');
  const tmpFileId = searchParams.get('tmpFileId');
  const fileSize = searchParams.get('fileSize');
  const fileType = searchParams.get('fileType');
  // const roomId = searchParams.get('roomId');
  const chatroomIdFromParams = searchParams.get('rid');
  const showPdfViewer = searchParams.get('showPdfViewer');
  const translationLanguage = searchParams.get('translationLanguage');

  // const [callParagraph, setCallParagraph] = useState(false);
  // const cachePage = useRef<number | null>(null);

  const [, setInitialTranscript] = useState<TranscriptionType[]>([]);
  const [, setInitialCloseCaption] = useState<TranscribeSegment[]>([]);

  const { jumpTime } = useMoveTime();

  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInTranscriptionRoute =
    pathname.includes('transcription') || pathname.includes('closecaption');
  const { resetTranslatedData, isTranslatingTranscript, hideTranslatedData } =
    useTranslatedStore([
      'resetTranslatedData',
      'isTranslatingTranscript',
      'hideTranslatedData',
    ]);
  const { setCallSentences, setSentencesDetails } = useIdiomsStore([
    'setCallSentences',
    'setSentencesDetails',
  ]);

  const { isFindAndReplaceModalOpen } = useMainStore([
    'isFindAndReplaceModalOpen',
  ]);

  const { handleGetVttLink } = getFileLinksService();
  const { setCurrentFileId } = useFileStore();

  const [noSpeechDetected, setNoSpeechDetected] = useState({
    open: false,
    message: '',
  });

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
    setCurrentCloseCaption,
    setCloseCaptionDetails,
    addCloseCaptionDetails,
    setIsSavingEdits,
    setIsTranscriptEditing,
    setPendingEdits,
    setActiveSidePannel,
    activeSidePannel,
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
    'setCurrentCloseCaption',
    'setCloseCaptionDetails',
    'addCloseCaptionDetails',
    'setIsSavingEdits',
    'setIsTranscriptEditing',
    'setPendingEdits',
    'activeSidePannel',
    'setActiveSidePannel',
  ]);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const {
    transcodedData,
    setTranscodedData,
    status,
    setStatus,
    numberpagescached,
    setisTranscriptionComplete,
    transcription,
  } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
    'status',
    'setStatus',
    'numberpagescached',
    'setisTranscriptionComplete',
    'transcription',
  ]);

  const {
    playerRef,
    videoPlayer,
    setIsVideoPlaying,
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
    'showVideo',
    'setShowPip',
    'setResetPlayerState',
    'videoJSPlayerRef',
    'wasPlayingBeforeSeek',
  ]);

  const { setTranscriptByParagraphs, addTranscriptByParagraphs } =
    transcriptionStore([
      'setTranscriptByParagraphs',
      'addTranscriptByParagraphs',
    ]);

  const { getVideoDetailsQuery } = videoServices();

  const [callParagraphs, setCallParagraphs] = useState(false);

  const { data: transcriptionApiData, isError: isTranscriptionApiError } =
    getVideoDetailsQuery({
      payload: {
        _id: id!,
      },
      enabled: !!id,
      retry: 0,
    });

  const { getInfiniteSegments, getInfiniteParagraphs } = videoService();

  const [callSegments, setCallSegments] = useState(false);

  const {
    data: paragraphData,
    hasNextPage: isParagraphHasNextPage1,
    fetchNextPage: fetchNextPageParagraphs1,
    refetch: refetchParagraphs,
    isRefetching: isRefetchingParagraphs,
  } = getInfiniteParagraphs({
    payload: {
      process_id: id || '',
      page: 1,
      per_page: 10,
    },
    enabled: !!transcriptionApiData && callParagraphs,
  });

  const {
    data: segmentData,
    hasNextPage: isSegmentHasNextPage,
    fetchNextPage: fetchNextPageSegments,
    refetch: refetchSegments,
  } = getInfiniteSegments({
    payload: {
      process_id: id || '',
      page: 1,
      per_page: 10,
    },
    enabled: !!transcriptionApiData && callSegments && status === 'complete',
  });

  const wasPlayingBeforeSeekRef = useRef(false);
  const parentRef = useRef<HTMLDivElement>(null);

  const { waveformIsReady, showTimeline } = useTimelineStore([
    'waveformIsReady',
    'showTimeline',
  ]);
  const { user } = useAuthStore();
  const { setIsTourOpen } = useJoyride();
  const { setStepIndex } = useOnboardingStore();

  const { getVideoLinks, pushAudioToSieve } = useUploadVideo();

  const { data: audioVideoLinks } = getVideoLinks({
    payload: { process_id: id || '', file_type: 'mp4' },
    retry: 0,
  });

  const [waveform, setWaveform] = useState<IWaveform>();
  // const [showOnboardingVideo, setShowOnboardingVideo] = useState(
  //   !user?.salina_walkthrough,
  // );

  const handleTranscodedAudio = useCallback(async () => {
    if (audioVideoLinks && audioVideoLinks.data.presigned_urls.converted) {
      socket.emit('join_room', id || processId || ''); // join processid to transcription_response event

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
                file: audioVideoLinks.data.presigned_urls.converted,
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
      playerRef.current.seekTo(seekDuration, 'seconds');
    }

    if (videoJSPlayerRef) {
      jumpTime({ time: seekDuration });
    }
  };

  // Calculates the excess width for timestamps beyond the video duration.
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

  // useEffect(() => {
  //   return () => {
  //     setisTranscriptionComplete(false);
  //     setStatus('');
  //     setTranscription([]);
  //     // setShowTranslatedData([]);
  //     setShowTranslatedCloseCaption([]);
  //     setcachedTranscriptions({});
  //     setVideoCurrentTime(0);
  //     setIsVideoPlaying(false);
  //     setTranscodedData(
  //       {
  //         id: '',
  //         video_url: '',
  //         audio_url: '',
  //         source_file_type: 'video/mp4',
  //         created_at: '',
  //         video_base64: '',
  //         audio_base64: '',
  //         thumbnail: '',
  //         video_source: new File([], ''),
  //         waveform: undefined,
  //         file_name: '',
  //       },
  //       true,
  //     );
  //   };
  // }, []);

  const fetchData = useCallback(async () => {
    if (audioVideoLinks) {
      // console.log({ audioVideoLinks });
      const getAudio = await fetch(
        audioVideoLinks.data.presigned_urls.converted,
      );
      const getVideo = await fetch(audioVideoLinks.data.presigned_urls.raw);

      // console.log('auiod', { getAudio });
      // console.log('video', { getVideo });

      // console.log(
      //   'video content length:',
      //   getVideo.headers.get('Content-Length'),
      // );
      // console.log('video content type', getVideo.headers.get('Content-Type'));

      const getAudioBlob = await getAudio.blob();
      const getVideoBlob = await getVideo.blob();

      // console.log('videoBlob size:', getVideoBlob.size);

      // console.log('audioBlob', { getAudioBlob });
      // console.log('videoBlob', { getVideoBlob });

      // const arrayBuffer = await getVideo.arrayBuffer();
      // const getVideoBlob = new Blob([arrayBuffer], { type: 'video/mp4' });

      const audioUrl = URL.createObjectURL(getAudioBlob);
      const videoUrl = URL.createObjectURL(getVideoBlob);

      if (id) {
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
  }, [audioVideoLinks, id]);

  useEffect(() => {
    setShowPip(false);
    setVideoLink('');
    setResetPlayerState();
    resetTranslatedData();
    setCurrentCloseCaption('');
  }, []);

  const initialMediasLoad = async () => {
    if (id) {
      const videoBase64 = await getVideoBase64IDB(id);
      const audioBase64 = await getAudioBase64IDB(id);

      let audioBlob;
      let videoBlob;
      let audioUrl;
      let videoUrl;

      // console.log('audioBase64', audioBase64);
      // console.log('videoBase64', videoBase64);

      if (audioBase64) {
        audioBlob = audioBase64;
      }

      if (videoBase64) {
        videoBlob = videoBase64;
      }

      if (audioBlob) {
        audioUrl = URL.createObjectURL(audioBlob);
      }

      if (videoBlob) {
        videoUrl = URL.createObjectURL(videoBlob);
      }

      // const videoUrl = videoBase64
      //   ? URL.createObjectURL(videoBase64 as Blob)
      //   : '';
      // const audioUrl = audioBase64
      //   ? URL.createObjectURL(audioBase64 as Blob)
      //   : '';

      const video_source = new File([new Blob([videoBase64])], 'input');

      setTranscodedData(
        {
          ...(videoUrl && { video_url: videoUrl }),
          ...(audioUrl && { audio_url: audioUrl }),
          ...(audioBase64 && { audio_base64: audioBase64 }),
          ...(videoBase64 && { video_base64: videoBase64 }),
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

  const getInitialTranscript = async () => {
    if (id) {
      const transcript = await getVideoTranscriptIDB(id);

      if (!transcript || !transcript.data || !transcript.isComplete) {
        setCallParagraphs(true);
        setTranscriptByParagraphs([]);
        // cachePage.current = transcript.numberpagescached + 1 || 1;
        setInitialTranscript(transcript.data);
      } else {
        setTranscriptByParagraphs(transcript.data);
        if (transcript.isComplete) {
          setisTranscriptionComplete(true);
          setStatus('complete');
        }
      }
    }
  };

  const getInitialCloseCaption = async () => {
    if (id) {
      const initialCloseCaption = await getVideoTranscriptCloseCaptionIDB(id);

      if (
        !initialCloseCaption ||
        !initialCloseCaption.data ||
        !initialCloseCaption.isComplete
      ) {
        setCallSegments(true);
        setCloseCaptionDetails([]);
        // cachePage.current = transcript.numberpagescached + 1 || 1;

        setInitialCloseCaption(initialCloseCaption.data);
      } else {
        setCloseCaptionDetails(initialCloseCaption.data);
        if (initialCloseCaption.isComplete) {
          setisTranscriptionComplete(true);
        }
      }
    }
  };

  const getInitialSentences = async () => {
    if (id) {
      const sentence = await getVideoTranscriptSentencesIDB(id);

      if (!sentence || !sentence.data || !sentence.isComplete) {
        setCallSentences(true);
        setSentencesDetails([]);
      } else {
        setSentencesDetails(sentence.data);
        if (sentence.isComplete) {
          setisTranscriptionComplete(true);
        }
      }
    }
  };

  const initailSummaryAndTranscriptLoad = async () => {
    if (id) {
      getInitialTranscript();
      getInitialCloseCaption();
      getInitialSentences();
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

  const { referenceClick } = useChatroomStore();

  const pushed = useRef<boolean>(false);

  const pushToSieve = async ({
    url,
    processid,
    fileSizeSieve,
    fileTypeSieve,
  }: {
    url: string;
    processid: string;
    fileSizeSieve: string;
    fileTypeSieve: string;
  }) => {
    const response = await pushAudioToSieve({
      process_id: processid,
      url,
      file_size: Number(fileSizeSieve),
      type: fileTypeSieve || '',
    });

    socket.emit('join_room', response.data.file_id);

    setSearchParams((prev) => {
      prev.delete('tmpFileId');
      prev.delete('fileSize');
      prev.delete('fileType');
      return prev;
    });

    setSearchParams((prev) => {
      prev.set('rid', response.data.chat_room_id);
      return prev;
    });

    setSearchParams((prev) => {
      prev.set('fileId', response.data.file_id);
      return prev;
    });

    setCurrentFileId(response.data.file_id);
  };

  // 15 seconds expiration timer
  const getExpiryTimestamp = () => {
    const time = new Date();
    time.setSeconds(time.getSeconds() + 15);
    return time;
  };

  const { seconds, restart } = useTimer({
    expiryTimestamp: getExpiryTimestamp(),
    onExpire: () => {
      setNoSpeechDetected({
        open: false,
        message: '',
      });
      window.location.replace('/home');
    },
    autoStart: false,
  });

  useEffect(() => {
    if (noSpeechDetected.open) {
      restart(getExpiryTimestamp());
    }
  }, [noSpeechDetected.open]);

  useEffect(() => {
    if (websocketIsConnected && id) {
      socket.emit('join_room', id || processId || '');
    }
  }, [id, audioVideoLinks, websocketIsConnected, tmpFileId]);

  useOnTabActive(() => {
    if (
      audioVideoLinks?.data?.presigned_urls?.converted &&
      !pushed.current &&
      tmpFileId &&
      fileSize &&
      fileType &&
      id
    ) {
      pushed.current = true;
      pushToSieve({
        url: audioVideoLinks.data.presigned_urls.converted,
        processid: id,
        fileSizeSieve: fileSize,
        fileTypeSieve: fileType,
      });
    }
  }, [audioVideoLinks, id]);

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
          }
        })
        .catch((err) => {
          // eslint-disable-next-line no-console
          console.log(err);
        });
    }
  }, [id, audioVideoLinks]);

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
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Clean up the event listener on component unmount
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [videoPlayer]);

  useEffect(() => {
    socket.on('transcription_response', (data: string) => {
      const parseData = JSON.parse(data) as { status: string; message: string };

      if (parseData.status === 'done') {
        setStatus('complete');
      }
    });
  }, []);

  useEffect(() => {
    type StatusResponse = { status: string; message: string };

    socket.on('transcription_transcript_response', (data: string) => {
      if (status === 'complete') return;

      resetReactVirtualized();

      const parseData = JSON.parse(data) as string;

      let decompressedData: unknown;

      try {
        if (typeof parseData === 'string') {
          decompressedData = decompressBase64(parseData);
        }
      } catch (err) {
        console.error('Failed to decompress data', err);
        return;
      }

      if (typeof decompressedData === 'object' && decompressedData != null) {
        const statusData = decompressedData as StatusResponse;
        if (statusData.status === 'no_speech') {
          setNoSpeechDetected({
            open: true,
            message: statusData.message,
          });

          setSearchParams((prev) => {
            prev.set('status', 'no_speech');
            return prev;
          });
          return;
        }
      }

      if (Array.isArray(decompressedData)) {
        const transcriptionData =
          decompressedData as WebsocketTranscriptionResponse[];

        const mappedData = transcriptionData.map((item, index) => {
          return {
            _id: item._id,
            language_code: '',
            words: sortByTimestampStart(item.words ?? []),
            segments: sortByTimestampStart(
              item.segments.map((segment) => {
                return {
                  _id: segment._id,
                  timestamp_end: segment.timestamp_end,
                  timestamp_start: segment.timestamp_start,
                  timestamp_text: segment.timestamp_text,
                  words: sortByTimestampStart(segment.words ?? []),
                };
              }),
            ),

            timestamp_text: item.timestamp_text,
            timestamp_end: item.timestamp_end,
            timestamp_start: item.timestamp_start,
            transcription_segment: index,
          };
        });

        const extractTranscritionByParagraphs = mappedData.map((item) => {
          return {
            _id: item._id,
            timestamp_end: item.timestamp_end,
            timestamp_start: item.timestamp_start,
            version: 0,
            speaker: '',
            words: item.words.flatMap((word) => {
              return {
                _id: word._id,
                timestamp_end: word.timestamp_end,
                timestamp_start: word.timestamp_start,
                timestamp_text: word.word,
                speaker: word.speaker || '',
                version: 0,
                confidence: word.confidence,
              };
            }),
            // words: item.segments.flatMap((segment) => {
            //   return segment.words.map((word) => {
            //     return {
            //       _id: word._id,
            //       timestamp_end: word.timestamp_end,
            //       timestamp_start: word.timestamp_start,
            //       timestamp_text: word.word,
            //       speaker: word.speaker || '',
            //       version: 0,
            //       confidence: word.confidence,
            //     };
            //   });
            // }),
          };
        });

        const extractTranscritionBySegments = mappedData.flatMap((item) => {
          return item.segments.map((segment) => {
            return {
              _id: segment._id || '',
              timestamp_start: segment.timestamp_start,
              timestamp_end: segment.timestamp_end,
              speaker: segment.words?.at(0)?.speaker || '',
              version: 0,
              timestamp_text: segment.timestamp_text,
              words: segment.words.map((word) => {
                return {
                  _id: word._id || '',
                  timestamp_text: word.word,
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                  speaker: word.speaker || '',
                  version: 0,
                  confidence: word.confidence,
                };
              }),
            };
          });
        });

        extractTranscritionBySegments.forEach((segment) => {
          addCloseCaptionDetails(segment);
        });

        addTranscriptByParagraphs(extractTranscritionByParagraphs[0]);
      }

      // const decompressedData = decompressBase64(
      //   parseData,
      // ) as WebsocketTranscriptionResponse[];
    });

    return () => {
      socket.off('transcription_transcript_response');
    };
  }, []);

  useEffect(() => {
    if (status === 'complete' && id) {
      socket.off('transcription_response');
      socket.off('transcription_transcript_response');

      queryClient.invalidateQueries({
        queryKey: [`${baseQueryKeyVideoDetails}`],
      });

      handleGetVttLink({
        process_id: id,
        ...(translationLanguage && {
          target_language: translationLanguage,
        }),
      });
    }
  }, [status]);

  useEffect(() => {
    const data = paragraphData?.pages.flatMap((queryPage) => queryPage.data);

    if (!data || !paragraphData || data.length === 0) return;

    const currentPage = paragraphData.pages
      .map((page) => page.metadata.page)
      .at(-1);

    const totalPage = paragraphData.pages[0].metadata.total_pages;

    // const populatedData = populateWords(data);

    setTranscriptByParagraphs(data);
    setStatus('complete');

    if (currentPage && Number(currentPage!) === totalPage) {
      persistVideoTranscriptParagraphsIDB(id!, true, 0, data);

      setisTranscriptionComplete(true);
      return;
    }

    if (isParagraphHasNextPage1) {
      fetchNextPageParagraphs1();
    }
  }, [paragraphData]);

  useEffect(() => {
    const data = segmentData?.pages.flatMap((queryPage) => queryPage.data);

    if (!data || !segmentData || data.length === 0) return;

    const currentPage = segmentData.pages.map((page) => page.meta.page).at(-1);
    const totalPage = segmentData.pages[0].meta.total_pages;

    const reformedData = data.map((item) => {
      return {
        ...item,
        timestamp_text:
          item.text || item.timestamps_text || item.timestamp_text,
      };
    });

    setCloseCaptionDetails(reformedData);

    if (currentPage && Number(currentPage!) === totalPage) {
      persistVideoTranscriptCloseCaptionIDB(id!, true, 0, reformedData);

      setisTranscriptionComplete(true);

      // Dispatch custom event when all close caption data is loaded
      const completionEvent = new CustomEvent('closecaption-data-complete', {
        detail: { id, data },
      });
      document.dispatchEvent(completionEvent);

      return;
    }

    if (isSegmentHasNextPage) {
      fetchNextPageSegments();
    }
  }, [segmentData]);

  useEffect(() => {
    const handleRefetchSegments = async () => {
      // console.log('[Refetch] Segments triggered!');
      await refetchSegments();
      // console.log('[Refetch] Segments done');
      setPendingEdits({});
      setIsSavingEdits(false);
      setIsTranscriptEditing(false);
    };

    document.addEventListener('refetch-segments', handleRefetchSegments);
    return () => {
      document.removeEventListener('refetch-segments', handleRefetchSegments);
    };
  }, [refetchSegments]);

  useEffect(() => {
    const handleRefetchParagraphs = async () => {
      await refetchParagraphs();

      if (!isRefetchingParagraphs) {
        setPendingEdits({});
        setIsSavingEdits(false);
        setIsTranscriptEditing(false);
      }
    };

    document.addEventListener('refetch-paragraphs', handleRefetchParagraphs);

    return () => {
      document.removeEventListener(
        'refetch-paragraphs',
        handleRefetchParagraphs,
      );
    };
  }, [refetchParagraphs]);

  useEffect(() => {
    if (!user?.salina_walkthrough && fileId && status === 'complete') {
      const timer = setTimeout(() => {
        if (isTranslatingTranscript) {
          setIsTourOpen(false);
        } else {
          if (!hideTranslatedData) {
            setStepIndex(2);
          } else {
            setStepIndex(0);
          }
          setIsTourOpen(false);
          setTimeout(() => setIsTourOpen(true), 50);
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [user?.salina_walkthrough, fileId, status, isTranslatingTranscript]);

  if (isTranscriptionApiError && isInTranscriptionRoute) {
    return <ErrorPage />;
  }

  return (
    <div className="w-full h-full pt-1" ref={parentRef}>
      {/* <TranscriptionsHeader /> */}
      <div className="flex flex-col h-[calc(100svh-(-.2rem))]">
        <ResizablePanelGroup direction="horizontal" className="">
          <ResizablePanel minSize={50}>
            <VideoTranscriptionContainer
              transcription={transcription}
              // parsedCloseCaption={parsedCloseCaption}
              key="transcript-key"
            />
          </ResizablePanel>

          {/* {(showVideo || showChatroom || showNotes || showTranscriptWithCC) && (
            // <ResizableHandle
            //   withHandle
            //   handleParentClassName="translate-y-[3rem]"
            //   className={cn(
            //     'z-50',
            //     // !showVideo &&
            //     //   !showChatroom &&
            //     //   !showNotes &&
            //     //   !showTranscriptWithCC &&
            //     //   'sr-only',
            //   )}
            // />
          )} */}

          {activeSidePannel.length !== 0 && (
            <>
              <div className="bg-nav-main mx-1" />
              <ResizablePanel
                className={cn('', !showVideo && 'sr-only')}
                defaultSize={resizablePanelWidth({ sizeContainer: 'default' })}
                minSize={resizablePanelWidth({ sizeContainer: 'min' })}
                maxSize={resizablePanelWidth({ sizeContainer: 'max' })}
              >
                <SidebarComponent className="w-full h-full">
                  {/* CONTENT PANEL */}
                  {activeSidePannel.includes('video') && (
                    <>
                      <SideBarHeahder>
                        <div className="flex w-full items-center p-1">
                          <TrancriptionDownloadButton />
                          <div className="w-full flex justify-end">
                            <HighlightSelection />
                          </div>
                          <Button
                            onClick={() => setActiveSidePannel([])}
                            className="m-0 p-2 ml-auto text-text-paragraph hover:text-text-paragraph hover:bg-transparent"
                            variant="ghost"
                            icon={<Icon.Close className="w-5 h-5" />}
                          />
                        </div>
                      </SideBarHeahder>
                      <TranscriptVideoUpload />
                    </>
                  )}
                  {activeSidePannel.includes('chat') && (
                    <>
                      <SideBarHeahder>
                        <div className="flex w-full items-center p-1 px-3">
                          <p className="text-text-paragraph">Chat</p>
                          <Button
                            onClick={() => setActiveSidePannel([])}
                            className="m-0 p-2 ml-auto text-text-paragraph hover:text-text-paragraph hover:bg-transparent"
                            variant="ghost"
                            icon={<Icon.Close className="w-5 h-5" />}
                          />
                        </div>
                      </SideBarHeahder>
                      <TranscriptChatParent />
                    </>
                  )}

                  {activeSidePannel.includes('notes') && <TranscriptNotes />}
                </SidebarComponent>
              </ResizablePanel>
            </>
          )}

          {/* {showChatroom && (
            <ResizablePanel defaultSize={30} minSize={30} maxSize={40}>
              <div
                className={cn(
                  'w-full h-full',
                  !chatroomIdFromParams && 'border-l border-stroke-card',
                )}
              >
                <SidebarComponent>
                  <TranscriptChatParent />
                </SidebarComponent>
              </div>
            </ResizablePanel>
          )}
          {showNotes && (
            <ResizablePanel defaultSize={30} minSize={30} maxSize={40}>
              <div className="w-full h-full">
                <SidebarComponent>
                  <TranscriptNotes />
                </SidebarComponent>
              </div>
            </ResizablePanel>
          )}
          {showTranscriptWithCC && makewithsalinaroute && (
            <ResizablePanel
              defaultSize={30}
              minSize={33}
              maxSize={40}
              className="bg-input-and-foreground-main rounded-lg"
            >
              <SidebarComponent className="w-full h-full">
                <TranscriptWithCC />
              </SidebarComponent>
            </ResizablePanel>
          )}
          {showPdfViewer === 'true' && showChatroom && chatroomIdFromParams && (
            <ResizablePanel defaultSize={30} minSize={33} maxSize={40}>
              <SidebarComponent>
                <PdfViewer
                  width="w-full"
                  showPdfViewer={showPdfViewer === 'true'}
                  referenceClickProps={referenceClick}
                />
              </SidebarComponent>
            </ResizablePanel>
          )} */}
          <div className="bg-background-main rounded-md ml-2">
            <SidePanelIcons />
          </div>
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
          excessTimestampWidth={excessTimestampWidth}
          showTimeline={showTimeline}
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
                    value={`${window.location.origin}/transcriptions/shared?share=${generatedShareToken}`}
                  />
                </div>
                <Button
                  id="copy-link-button-video-transcription"
                  className="flex-1 max-w-[6rem]"
                  onClick={() => {
                    setShowShareModal(false);
                    copyText(
                      `${window.location.origin}/transcriptions/shared?share=${generatedShareToken}`,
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
      {/* {showOnboardingVideo && !fileId && (
        <Modal
          rootClassName="!bg-transparent fixed left-[5%] bottom-[5%] flex justify-start items-end"
          className="border shadow-xl border-stroke-card"
          open={showOnboardingVideo}
          onClose={() => setShowOnboardingVideo(false)}
          children={<VideoPipModal />}
        />
      )} */}
      {isFindAndReplaceModalOpen && (
        <FindAndReplaceModal parentRef={parentRef} />
      )}
      <AlertDialog open={noSpeechDetected.open}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-paragraph">
              No Speech Detected
            </AlertDialogTitle>
            <AlertDialogDescription className="text-text-paragraph/80">
              {noSpeechDetected.message}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex !justify-between items-center">
            <p className="text-xxs text-text-paragraph/80 italic">
              Redirecting in {seconds} {seconds === 1 ? 'second' : 'seconds'}
            </p>

            <AlertDialogAction
              onClick={() => {
                window.location.replace('/home');
              }}
            >
              Back to homepage
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      ;
    </div>
  );
};

export default memo(VideoTranscription);

const SideBarHeahder = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full items-center rounded-t-md bg-background-main relative">
      {children}
    </div>
  );
};

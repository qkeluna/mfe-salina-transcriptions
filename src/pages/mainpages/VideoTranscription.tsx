/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-prototype-builtins */
/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
import ErrorPage from '@/components/customs/errors/ErrorPage';
import VideoPipModal from '@/components/customs/Onboarding/VideoPipModal';
import PdfViewer from '@/components/customs/PdfViewer/PdfViewer';
import VideoTimeline from '@/components/customs/Timeline/VideoTimeline';
import TranscriptNotes from '@/components/customs/Transcript/TranscriptNotes';
import TranscriptVideoUpload from '@/components/customs/Transcript/TranscriptVideoUpload';
import TranscriptWithCC from '@/components/customs/Transcript/TranscriptWithCC';
import TranscriptChatParent from '@/components/customs/TranscriptChat/TranscriptChatParent';
import FindAndReplaceModal from '@/components/customs/Transcription/NewWorkflow/FindAndReplaceModal';
import TranscriptionsHeader from '@/components/customs/Transcription/NewWorkflow/TranscriptionsHeader';
import VideoTranscriptionContainer from '@/components/customs/Transcription/VideoTranscriptionContainer';
import Heading from '@/components/customs/Typography/Heading';
import { Modal } from '@/components/customs/Wrappers';
import { useWebSocket } from '@/components/customs/Wrappers/WebsocketProvider';
import { Button, Input } from '@/components/ui';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import getFileLinksService from '@/dataServices/salina/getFileLink';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import videoService from '@/dataServices/salina/new-workflow/videoService';
import { videoServices } from '@/dataServices/salina/videoServices';
import useMoveTime from '@/hooks/useMoveTime';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { copyText } from '@/lib/helpers/copyText';
import { durationToTimestamp } from '@/lib/helpers/durationToTimestamp';
import {
  getAudioBase64IDB,
  getVideoBase64IDB,
  getVideoDataIDB,
  getVideoTranscriptIDB,
  getWaveFormIDB,
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  persistVideoDataIDB,
  persistVideoTranscriptIDB,
  persistWaveFormIDB,
} from '@/lib/helpers/localforagehelper';
import {
  decompressBase64,
  populateSegments,
  populateWords,
} from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import {
  TranscribeSegment,
  TranscriptByParagraphs,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  IVideoDataDB,
  IVideoTranscriptionDB,
  IWaveform,
  IWordSegments,
  TranscriptionType,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { formatDistanceStrict } from 'date-fns';
import { motion } from 'framer-motion';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import WaveSurfer from 'wavesurfer.js';

export type QueryPayloadType = {
  transcribed_id: string;
  youtube_link?: string;
  chat_room_id: string;
  message: string;
};

type TranscriptionTranscriptResponseType = {
  segments: {
    _id: string;
    segment_idx: number;
    timestamp_end: string;
    timestamp_start: string;
    timestamp_text: string;
    words: IWordSegments[];
  }[];
  status: string;
  timestamp_end: string;
  timestamp_start: string;
  transcript: string;
};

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
  const { socket, websocketIsConnected } = useWebSocket();
  const waveformRef = useRef<any>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const id = searchParams.get('processId');
  const fileId = searchParams.get('fileId');
  const tmpFileId = searchParams.get('tmpFileId');
  // const roomId = searchParams.get('roomId');
  const chatroomIdFromParams = searchParams.get('rid');
  const translationLanguage = searchParams.get('tl');
  const translationService = searchParams.get('translationService');
  const showPdfViewer = searchParams.get('showPdfViewer');

  // const [callParagraph, setCallParagraph] = useState(false);
  const cachePage = useRef<number | null>(null);
  const [initalTranscript, setInitialTranscript] = useState<
    TranscriptionType[]
  >([]);

  const { jumpTime } = useMoveTime();

  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInTranscriptionRoute =
    pathname.includes('transcription') || pathname.includes('closecaption');
  const {
    resetTranslatedData,
    setShowTranslatedCloseCaption,
    setShowTranslatedData,
    parsedCloseCaption,
  } = useTranslatedStore([
    'resetTranslatedData',
    'setShowTranslatedCloseCaption',
    'setShowTranslatedData',
    'parsedCloseCaption',
  ]);

  const { isFindAndReplaceModalOpen } = useMainStore([
    'isFindAndReplaceModalOpen',
  ]);

  const { handleGetVttLink } = getFileLinksService();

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
    isNotesClicked,
    setCloseCaptionDetails,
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
    'isNotesClicked',
    'setCloseCaptionDetails',
  ]);
  const {
    transcodedData,
    setTranscodedData,
    status,
    setStatus,
    numberpagescached,
    setisTranscriptionComplete,
    transcription,
    setTranscription,
    setcachedTranscriptions,
  } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
    'status',
    'setStatus',
    'numberpagescached',
    'setisTranscriptionComplete',
    'transcription',
    'setTranscription',
    'setcachedTranscriptions',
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

  const { setTranscriptByParagraphs, setTranscriptBySegments } =
    transcriptionStore([
      'setTranscriptByParagraphs',
      'setTranscriptBySegments',
    ]);

  // const { useCreateVideoChat } = useCreateVideoChatService();
  const { getInfiniteTranscripts } = syncTranscript();
  const { getVideoDetailsQuery } = videoServices();

  const { data: transcriptionApiData, isError: isTranscriptionApiError } =
    getVideoDetailsQuery({
      payload: {
        _id: id!,
      },
      enabled: !!id,
      retry: 0,
    });

  const {
    data: transcriptParagraphs,
    hasNextPage: isParagraphHasNextPage,
    fetchNextPage: fetchNextPageParagraphs,
    refetch: refetchParagraphs,
  } = getInfiniteTranscripts({
    payload: {
      processId: id || '',
      ...(cachePage.current && { skip: cachePage.current }),
    },
    // enable: callParagraph && !!transcriptionApiData,
    enable: !!transcriptionApiData && transcription?.length === 0,
  });

  const { getInfiniteSegments, getInfiniteParagraphs } = videoService();

  const {
    data: paragraphData,
    hasNextPage: isParagraphHasNextPage1,
    fetchNextPage: fetchNextPageParagraphs1,
    refetch: refetchParagraphs1,
  } = getInfiniteParagraphs({
    payload: {
      process_id: '67ac53c789b57f1305a46dff',
      page: 1,
      per_page: 10,
    },
  });

  const wasPlayingBeforeSeekRef = useRef(false);
  const parentRef = useRef<HTMLDivElement>(null);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { waveformIsReady, showTimeline } = useTimelineStore([
    'waveformIsReady',
    'showTimeline',
  ]);
  const { user } = useAuthStore();
  const { setIsTourOpen } = useJoyride();

  const { getVideoLinks, pushAudioToSieve } = useUploadVideo();

  const { data: audioVideoLinks } = getVideoLinks({
    payload: { process_id: id || '', file_type: 'mp4' },
    retry: 0,
  });

  const [waveform, setWaveform] = useState<IWaveform>();
  const [showOnboardingVideo, setShowOnboardingVideo] = useState(
    !user?.salina_walkthrough,
  );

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

  const fetchData = useCallback(async () => {
    if (audioVideoLinks) {
      const getAudio = await fetch(
        audioVideoLinks.data.presigned_urls.converted,
      );
      const getVideo = await fetch(audioVideoLinks.data.presigned_urls.raw);

      const getAudioBlob = await getAudio.blob();
      const getVideoBlob = await getVideo.blob();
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
      const videoUrl = videoBase64
        ? URL.createObjectURL(videoBase64 as Blob)
        : '';
      const audioUrl = audioBase64
        ? URL.createObjectURL(audioBase64 as Blob)
        : '';
      const video_source = new File([new Blob([videoBase64])], 'input');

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
      // const video_summary = await getVideoSummaryIDB(id);
      const transcript: IVideoTranscriptionDB = await getVideoTranscriptIDB(id);

      if (
        !transcript ||
        !transcript.data ||
        !transcript.isComplete
        // !video_summary ||
        // video_summary === ''
      ) {
        // setCallParagraph(true);
        refetchParagraphs();
        cachePage.current = transcript.numberpagescached + 1 || 1;
        // const [initalTranscript, setInitialTranscript] = useState<IProgressiveTranscription[]>([]);
        setInitialTranscript(transcript.data);
        setTranscription(transcript.data);
      } else {
        setTranscription(transcript.data);
        if (transcript.isComplete) {
          setisTranscriptionComplete(true);
        }
      }
      // if (transcript && transcript.isComplete) {
      //   settotalTranscriptPages(transcript.numberpagescached);
      //   // setStatus('complete');
      // }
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

  // const initialThumbnailLoad = async () => {
  //   if (id) {
  //     const thumbnail = await getVideoThumnailIDB(id);
  //     if (thumbnail) {
  //       useUploadVideoThumbnail({
  //         processId: id,
  //         thumbnail,
  //         thumbnailExtention: 'jpg',
  //       });

  //       setTranscodedData(
  //         {
  //           thumbnail,
  //         },
  //         true,
  //       );
  //     } else {
  //       if (
  //         !audioVideoLinks?.data?.presigned_urls?.raw ||
  //         uploadFileTypeChecker(audioVideoLinks?.data.file_name) === 'audio'
  //       )
  //         return;

  //       console.log('get video cover');

  //       getVideoCover(audioVideoLinks.data.presigned_urls.raw).then(
  //         (res: string) => {
  //           persistVideoThumbnailIDB(id, res);
  //           useUploadVideoThumbnail({
  //             processId: id,
  //             thumbnail: res,
  //             thumbnailExtention: 'jpg',
  //           });
  //           setTranscodedData(
  //             {
  //               res,
  //             },
  //             true,
  //           );
  //         },
  //       );
  //     }
  //   }
  // };

  const { referenceClick } = useChatroomStore();

  const pushToSieve = async ({
    url,
    tmpfileId,
    processid,
  }: {
    url: string;
    tmpfileId: string;
    processid: string;
  }) => {
    await pushAudioToSieve({
      process_id: processid,
      url,
      file_id: tmpfileId,
    });

    setSearchParams((prev) => {
      prev.delete('tmpFileId');
      return prev;
    });
  };

  useEffect(() => {
    if (websocketIsConnected && id) {
      socket.emit('join_room', id || processId || '');

      if (audioVideoLinks?.data?.presigned_urls?.converted && tmpFileId) {
        pushToSieve({
          url: audioVideoLinks.data.presigned_urls.converted,
          tmpfileId: tmpFileId,
          processid: id,
        });
      }
    }
  }, [id, audioVideoLinks, websocketIsConnected, tmpFileId]);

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
            // setCurrentRoomId(data.bebot_room_id);

            // if (!data.bebot_file_id && !data.bebot_room_id) {
            //   socket.emit('join_room', id || processId || '');
            // }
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

  // Listens for transcription responses via WebSocket and updates the transcription state.
  useEffect(() => {
    socket.on('transcription_response', (data: string) => {
      if (status === 'complete') return;

      // setCallParagraph(false);

      const parseData = JSON.parse(data);
      resetReactVirtualized();

      if (parseData.hasOwnProperty('status') && parseData.status === 'done') {
        setStatus('complete');
        // setCallParagraph(true);
        // setTimeout(() => {
        //   setCallParagraph(false);
        // }, 100);
        persistVideoTranscriptIDB(id!, true, 0, transcription!);
        setisTranscriptionComplete(true);

        // setCallParagraph(false);
      }

      // setTranscription([parseData], true);
    });

    return () => {
      socket.off('transcription_response');
    };
  }, [transcription]);

  useEffect(() => {
    socket.on('transcription_transcript_response', (data: string) => {
      if (status === 'complete') return;

      const parseData = JSON.parse(data) as string;

      const decompressedData = decompressBase64(
        parseData,
      ) as TranscriptionTranscriptResponseType[];

      const mappedData = decompressedData.map((item, index) => {
        return {
          language_code: '',
          segments: item.segments.map((segment) => {
            return {
              _id: segment._id,
              segment_idx: segment.segment_idx,
              timestamp_end: segment.timestamp_end,
              timestamp_start: segment.timestamp_start,
              timestamp_text: segment.timestamp_text,
              words: segment.words,
            };
          }),
          timestamp_text: item.transcript,
          timestamp_end: item.timestamp_end,
          timestamp_start: item.timestamp_start,
          transcription_segment: index,
        };
      });

      setTranscription(mappedData, true);
    });

    return () => {
      socket.off('transcription_transcript_response');
    };
  }, []);

  useEffect(() => {
    if (status === 'complete' && id) {
      socket.off('transcription_response');
      socket.off('transcription_transcript_response');

      handleGetVttLink({
        process_id: id,
      });
    }
  }, [status]);

  const testData = {
    success: true,
    server_response: 'ok',
    data: [
      {
        _id: '67ce9646dc45e3fda27decaf',
        timestamp_start: '00:00:00.215',
        timestamp_end: '00:00:29.585',
        version: 0,
        sentences: [
          {
            _id: '67d7a9141f6692c4fb5d15c0',
            timestamp_start: '00:00:00.215',
            timestamp_end: '00:00:06.1991',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:00.215',
                timestamp_end: '00:00:02.303',
                speaker: 'A',
                version: 1,
                _id: '67d29f45638cb16469fb8780',
                words: [
                  {
                    word: '',
                    timestamp_start: '00:00:00.215',
                    timestamp_end: '00:00:01.885',
                    version: 6,
                    speaker: null,
                    confidence: 1,
                    _id: '67d90bc3f8793e591b5fbd85',
                  },
                  {
                    word: 'Created',
                    timestamp_start: '00:00:01.885',
                    timestamp_end: '00:00:02.303',
                    version: 6,
                    speaker: null,
                    confidence: 1,
                    _id: '67d90bc2f8793e591b5fbd80',
                  },
                ],
                segment_text: 'Created',
              },
              {
                timestamp_start: '00:00:02.399',
                timestamp_end: '00:00:04.479',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd79',
                words: [
                  {
                    word: '',
                    timestamp_start: '00:00:02.303',
                    timestamp_end: '00:00:03.231',
                    version: 6,
                    speaker: null,
                    confidence: 1,
                    _id: '67d90bc2f8793e591b5fbd83',
                  },
                  {
                    word: 'by',
                    timestamp_start: '00:00:03.231',
                    timestamp_end: '00:00:03.647',
                    version: 6,
                    speaker: null,
                    confidence: 1,
                    _id: '67d90bc2f8793e591b5fbd81',
                  },
                  {
                    word: '',
                    timestamp_start: '00:00:03.647',
                    timestamp_end: '00:00:04.063',
                    version: 6,
                    speaker: null,
                    confidence: 1,
                    _id: '67d90bc2f8793e591b5fbd84',
                  },
                  {
                    word: 'Aaron',
                    timestamp_start: '00:00:04.063',
                    timestamp_end: '00:00:04.479',
                    version: 6,
                    speaker: null,
                    confidence: 1,
                    _id: '67d90bc2f8793e591b5fbd82',
                  },
                ],
                segment_text: 'by  Aaron',
              },
              {
                timestamp_start: '00:00:04.527',
                timestamp_end: '00:00:07.015',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd7a',
                words: [
                  {
                    word: '',
                    timestamp_start: '00:00:04.479',
                    timestamp_end: '00:00:06.1991',
                    version: 6,
                    speaker: null,
                    confidence: 1,
                    _id: '67d90bc3f8793e591b5fbd86',
                  },
                ],
                segment_text: '',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15c1',
            timestamp_start: '00:00:06.247',
            timestamp_end: '00:00:08.191',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:04.527',
                timestamp_end: '00:00:07.015',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd7a',
                words: [
                  {
                    word: '',
                    timestamp_start: '00:00:04.479',
                    timestamp_end: '00:00:06.1991',
                    version: 6,
                    speaker: null,
                    confidence: 1,
                    _id: '67d90bc3f8793e591b5fbd86',
                  },
                  {
                    word: "It's",
                    timestamp_start: '00:00:06.247',
                    timestamp_end: '00:00:06.543',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.89031,
                    _id: '67ce9c88ac7e7bbe6c537c92',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:00:06.599',
                    timestamp_end: '00:00:07.015',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9471,
                    _id: '67ce9c88ac7e7bbe6c537c93',
                  },
                ],
                segment_text: "It's AI",
              },
              {
                timestamp_start: '00:00:07.095',
                timestamp_end: '00:00:08.191',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd7b',
                words: [
                  {
                    word: 'overload',
                    timestamp_start: '00:00:07.095',
                    timestamp_end: '00:00:07.535',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99597,
                    _id: '67ce9c88ac7e7bbe6c537c94',
                  },
                  {
                    word: 'out',
                    timestamp_start: '00:00:07.575',
                    timestamp_end: '00:00:07.751',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99948,
                    _id: '67ce9c88ac7e7bbe6c537c95',
                  },
                  {
                    word: 'there.',
                    timestamp_start: '00:00:07.783',
                    timestamp_end: '00:00:08.191',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.999,
                    _id: '67ce9c88ac7e7bbe6c537c96',
                  },
                ],
                segment_text: 'overload out there.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15c2',
            timestamp_start: '00:00:08.303',
            timestamp_end: '00:00:09.143',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:08.303',
                timestamp_end: '00:00:10.031',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd7c',
                words: [
                  {
                    word: 'Yeah,',
                    timestamp_start: '00:00:08.303',
                    timestamp_end: '00:00:08.591',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98042,
                    _id: '67ce9c88ac7e7bbe6c537c97',
                  },
                  {
                    word: 'tell',
                    timestamp_start: '00:00:08.623',
                    timestamp_end: '00:00:08.767',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99929,
                    _id: '67ce9c88ac7e7bbe6c537c98',
                  },
                  {
                    word: 'me',
                    timestamp_start: '00:00:08.791',
                    timestamp_end: '00:00:08.927',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99962,
                    _id: '67ce9c88ac7e7bbe6c537c99',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:00:08.951',
                    timestamp_end: '00:00:09.039',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99962,
                    _id: '67ce9c88ac7e7bbe6c537c9a',
                  },
                  {
                    word: 'it.',
                    timestamp_start: '00:00:09.047',
                    timestamp_end: '00:00:09.143',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99348,
                    _id: '67ce9c88ac7e7bbe6c537c9b',
                  },
                ],
                segment_text: 'Yeah, tell me about it.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15c3',
            timestamp_start: '00:00:09.159',
            timestamp_end: '00:00:13.343',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:08.303',
                timestamp_end: '00:00:10.031',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd7c',
                words: [
                  {
                    word: 'Yeah,',
                    timestamp_start: '00:00:08.303',
                    timestamp_end: '00:00:08.591',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98042,
                    _id: '67ce9c88ac7e7bbe6c537c97',
                  },
                  {
                    word: 'tell',
                    timestamp_start: '00:00:08.623',
                    timestamp_end: '00:00:08.767',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99929,
                    _id: '67ce9c88ac7e7bbe6c537c98',
                  },
                  {
                    word: 'me',
                    timestamp_start: '00:00:08.791',
                    timestamp_end: '00:00:08.927',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99962,
                    _id: '67ce9c88ac7e7bbe6c537c99',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:00:08.951',
                    timestamp_end: '00:00:09.039',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99962,
                    _id: '67ce9c88ac7e7bbe6c537c9a',
                  },
                  {
                    word: 'it.',
                    timestamp_start: '00:00:09.047',
                    timestamp_end: '00:00:09.143',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99348,
                    _id: '67ce9c88ac7e7bbe6c537c9b',
                  },
                  {
                    word: "It's",
                    timestamp_start: '00:00:09.159',
                    timestamp_end: '00:00:09.343',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98119,
                    _id: '67ce9c88ac7e7bbe6c537c9c',
                  },
                  {
                    word: 'like',
                    timestamp_start: '00:00:09.359',
                    timestamp_end: '00:00:09.703',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99725,
                    _id: '67ce9c88ac7e7bbe6c537c9d',
                  },
                  {
                    word: 'every',
                    timestamp_start: '00:00:09.799',
                    timestamp_end: '00:00:10.031',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99973,
                    _id: '67ce9c88ac7e7bbe6c537c9e',
                  },
                ],
                segment_text: "Yeah, tell me about it. It's like every",
              },
              {
                timestamp_start: '00:00:10.063',
                timestamp_end: '00:00:11.775',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd7d',
                words: [
                  {
                    word: 'hour',
                    timestamp_start: '00:00:10.063',
                    timestamp_end: '00:00:10.279',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99953,
                    _id: '67ce9c88ac7e7bbe6c537c9f',
                  },
                  {
                    word: "there's",
                    timestamp_start: '00:00:10.327',
                    timestamp_end: '00:00:10.591',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9899,
                    _id: '67ce9c88ac7e7bbe6c537ca0',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:00:10.623',
                    timestamp_end: '00:00:10.767',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99727,
                    _id: '67ce9c88ac7e7bbe6c537ca1',
                  },
                  {
                    word: 'new',
                    timestamp_start: '00:00:10.791',
                    timestamp_end: '00:00:10.975',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99946,
                    _id: '67ce9c88ac7e7bbe6c537ca2',
                  },
                  {
                    word: 'breakthrough,',
                    timestamp_start: '00:00:11.015',
                    timestamp_end: '00:00:11.519',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.77951,
                    _id: '67ce9c88ac7e7bbe6c537ca3',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:00:11.567',
                    timestamp_end: '00:00:11.775',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99531,
                    _id: '67ce9c88ac7e7bbe6c537ca4',
                  },
                ],
                segment_text: "hour there's some new breakthrough, some",
              },
              {
                timestamp_start: '00:00:11.815',
                timestamp_end: '00:00:13.343',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd7e',
                words: [
                  {
                    word: 'new',
                    timestamp_start: '00:00:11.815',
                    timestamp_end: '00:00:12.015',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9996,
                    _id: '67ce9c88ac7e7bbe6c537ca5',
                  },
                  {
                    word: 'thing',
                    timestamp_start: '00:00:12.055',
                    timestamp_end: '00:00:12.231',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99886,
                    _id: '67ce9c88ac7e7bbe6c537ca6',
                  },
                  {
                    word: 'to',
                    timestamp_start: '00:00:12.263',
                    timestamp_end: '00:00:12.407',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99984,
                    _id: '67ce9c88ac7e7bbe6c537ca7',
                  },
                  {
                    word: 'wrap',
                    timestamp_start: '00:00:12.431',
                    timestamp_end: '00:00:12.567',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99942,
                    _id: '67ce9c88ac7e7bbe6c537ca8',
                  },
                  {
                    word: 'our',
                    timestamp_start: '00:00:12.591',
                    timestamp_end: '00:00:12.703',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99949,
                    _id: '67ce9c88ac7e7bbe6c537ca9',
                  },
                  {
                    word: 'heads',
                    timestamp_start: '00:00:12.719',
                    timestamp_end: '00:00:12.951',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99731,
                    _id: '67ce9c88ac7e7bbe6c537caa',
                  },
                  {
                    word: 'around.',
                    timestamp_start: '00:00:12.983',
                    timestamp_end: '00:00:13.343',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99829,
                    _id: '67ce9c88ac7e7bbe6c537cab',
                  },
                ],
                segment_text: 'new thing to wrap our heads around.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15c4',
            timestamp_start: '00:00:13.439',
            timestamp_end: '00:00:15.391',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:13.439',
                timestamp_end: '00:00:14.975',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd7f',
                words: [
                  {
                    word: 'And',
                    timestamp_start: '00:00:13.439',
                    timestamp_end: '00:00:13.647',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99042,
                    _id: '67ce9c88ac7e7bbe6c537cac',
                  },
                  {
                    word: "that's",
                    timestamp_start: '00:00:13.671',
                    timestamp_end: '00:00:13.887',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99506,
                    _id: '67ce9c88ac7e7bbe6c537cad',
                  },
                  {
                    word: 'what',
                    timestamp_start: '00:00:13.911',
                    timestamp_end: '00:00:14.047',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    _id: '67ce9c88ac7e7bbe6c537cae',
                  },
                  {
                    word: 'this',
                    timestamp_start: '00:00:14.071',
                    timestamp_end: '00:00:14.207',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99935,
                    _id: '67ce9c88ac7e7bbe6c537caf',
                  },
                  {
                    word: 'deep',
                    timestamp_start: '00:00:14.231',
                    timestamp_end: '00:00:14.415',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    _id: '67ce9c88ac7e7bbe6c537cb0',
                  },
                  {
                    word: 'dive',
                    timestamp_start: '00:00:14.455',
                    timestamp_end: '00:00:14.631',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98993,
                    _id: '67ce9c88ac7e7bbe6c537cb1',
                  },
                  {
                    word: 'is',
                    timestamp_start: '00:00:14.663',
                    timestamp_end: '00:00:14.783',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99958,
                    _id: '67ce9c88ac7e7bbe6c537cb2',
                  },
                  {
                    word: 'all',
                    timestamp_start: '00:00:14.799',
                    timestamp_end: '00:00:14.975',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    _id: '67ce9c88ac7e7bbe6c537cb3',
                  },
                ],
                segment_text: "And that's what this deep dive is all",
              },
              {
                timestamp_start: '00:00:15.015',
                timestamp_end: '00:00:16.263',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd80',
                words: [
                  {
                    word: 'about,',
                    timestamp_start: '00:00:15.015',
                    timestamp_end: '00:00:15.191',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99805,
                    _id: '67ce9c88ac7e7bbe6c537cb4',
                  },
                  {
                    word: 'right?',
                    timestamp_start: '00:00:15.223',
                    timestamp_end: '00:00:15.391',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98595,
                    _id: '67ce9c88ac7e7bbe6c537cb5',
                  },
                ],
                segment_text: 'about, right?',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15c5',
            timestamp_start: '00:00:15.423',
            timestamp_end: '00:00:19.543',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:15.015',
                timestamp_end: '00:00:16.263',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd80',
                words: [
                  {
                    word: 'about,',
                    timestamp_start: '00:00:15.015',
                    timestamp_end: '00:00:15.191',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99805,
                    _id: '67ce9c88ac7e7bbe6c537cb4',
                  },
                  {
                    word: 'right?',
                    timestamp_start: '00:00:15.223',
                    timestamp_end: '00:00:15.391',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98595,
                    _id: '67ce9c88ac7e7bbe6c537cb5',
                  },
                  {
                    word: 'Trying',
                    timestamp_start: '00:00:15.423',
                    timestamp_end: '00:00:15.567',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99566,
                    _id: '67ce9c88ac7e7bbe6c537cb6',
                  },
                  {
                    word: 'to',
                    timestamp_start: '00:00:15.591',
                    timestamp_end: '00:00:15.679',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9981,
                    _id: '67ce9c88ac7e7bbe6c537cb7',
                  },
                  {
                    word: 'make',
                    timestamp_start: '00:00:15.687',
                    timestamp_end: '00:00:15.831',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99931,
                    _id: '67ce9c88ac7e7bbe6c537cb8',
                  },
                  {
                    word: 'sense',
                    timestamp_start: '00:00:15.863',
                    timestamp_end: '00:00:16.023',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99989,
                    _id: '67ce9c88ac7e7bbe6c537cb9',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:00:16.039',
                    timestamp_end: '00:00:16.143',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99983,
                    _id: '67ce9c88ac7e7bbe6c537cba',
                  },
                  {
                    word: 'it',
                    timestamp_start: '00:00:16.159',
                    timestamp_end: '00:00:16.263',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99666,
                    _id: '67ce9c88ac7e7bbe6c537cbb',
                  },
                ],
                segment_text: 'about, right? Trying to make sense of it',
              },
              {
                timestamp_start: '00:00:16.279',
                timestamp_end: '00:00:17.839',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd81',
                words: [
                  {
                    word: 'all,',
                    timestamp_start: '00:00:16.279',
                    timestamp_end: '00:00:16.503',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9993,
                    _id: '67ce9c88ac7e7bbe6c537cbc',
                  },
                  {
                    word: 'figure',
                    timestamp_start: '00:00:16.559',
                    timestamp_end: '00:00:16.807',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99723,
                    _id: '67ce9c88ac7e7bbe6c537cbd',
                  },
                  {
                    word: 'out',
                    timestamp_start: '00:00:16.831',
                    timestamp_end: '00:00:17.207',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99878,
                    _id: '67ce9c88ac7e7bbe6c537cbe',
                  },
                  {
                    word: "what's",
                    timestamp_start: '00:00:17.311',
                    timestamp_end: '00:00:17.607',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98618,
                    _id: '67ce9c88ac7e7bbe6c537cbf',
                  },
                  {
                    word: 'really',
                    timestamp_start: '00:00:17.631',
                    timestamp_end: '00:00:17.839',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    _id: '67ce9c88ac7e7bbe6c537cc0',
                  },
                ],
                segment_text: "all, figure out what's really",
              },
              {
                timestamp_start: '00:00:17.887',
                timestamp_end: '00:00:19.543',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd82',
                words: [
                  {
                    word: 'groundbreaking',
                    timestamp_start: '00:00:17.887',
                    timestamp_end: '00:00:18.431',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.78688,
                    _id: '67ce9c88ac7e7bbe6c537cc1',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:00:18.463',
                    timestamp_end: '00:00:18.631',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9994,
                    _id: '67ce9c88ac7e7bbe6c537cc2',
                  },
                  {
                    word: "what's",
                    timestamp_start: '00:00:18.663',
                    timestamp_end: '00:00:18.911',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98825,
                    _id: '67ce9c88ac7e7bbe6c537cc3',
                  },
                  {
                    word: 'just',
                    timestamp_start: '00:00:18.943',
                    timestamp_end: '00:00:19.111',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99925,
                    _id: '67ce9c88ac7e7bbe6c537cc4',
                  },
                  {
                    word: 'hype.',
                    timestamp_start: '00:00:19.143',
                    timestamp_end: '00:00:19.543',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99469,
                    _id: '67ce9c88ac7e7bbe6c537cc5',
                  },
                ],
                segment_text: "groundbreaking and what's just hype.",
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15c6',
            timestamp_start: '00:00:19.639',
            timestamp_end: '00:00:20.335',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:19.639',
                timestamp_end: '00:00:22.807',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd83',
                words: [
                  {
                    word: 'Exactly.',
                    timestamp_start: '00:00:19.639',
                    timestamp_end: '00:00:20.335',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98665,
                    _id: '67ce9c88ac7e7bbe6c537cc6',
                  },
                ],
                segment_text: 'Exactly.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15c7',
            timestamp_start: '00:00:20.455',
            timestamp_end: '00:00:29.585',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:19.639',
                timestamp_end: '00:00:22.807',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd83',
                words: [
                  {
                    word: 'Exactly.',
                    timestamp_start: '00:00:19.639',
                    timestamp_end: '00:00:20.335',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98665,
                    _id: '67ce9c88ac7e7bbe6c537cc6',
                  },
                  {
                    word: 'And',
                    timestamp_start: '00:00:20.455',
                    timestamp_end: '00:00:20.783',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9951,
                    _id: '67ce9c88ac7e7bbe6c537cc7',
                  },
                  {
                    word: 'this',
                    timestamp_start: '00:00:20.839',
                    timestamp_end: '00:00:21.055',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99981,
                    _id: '67ce9c88ac7e7bbe6c537cc8',
                  },
                  {
                    word: 'week,',
                    timestamp_start: '00:00:21.095',
                    timestamp_end: '00:00:21.655',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9963,
                    _id: '67ce9c88ac7e7bbe6c537cc9',
                  },
                  {
                    word: 'oh,',
                    timestamp_start: '00:00:21.815',
                    timestamp_end: '00:00:22.183',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.87262,
                    _id: '67ce9c88ac7e7bbe6c537cca',
                  },
                  {
                    word: 'boy,',
                    timestamp_start: '00:00:22.239',
                    timestamp_end: '00:00:22.503',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99808,
                    _id: '67ce9c88ac7e7bbe6c537ccb',
                  },
                  {
                    word: "we've",
                    timestamp_start: '00:00:22.559',
                    timestamp_end: '00:00:22.807',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99104,
                    _id: '67ce9c88ac7e7bbe6c537ccc',
                  },
                ],
                segment_text: "Exactly. And this week, oh, boy, we've",
              },
              {
                timestamp_start: '00:00:22.831',
                timestamp_end: '00:00:26.489',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd84',
                words: [
                  {
                    word: 'got',
                    timestamp_start: '00:00:22.831',
                    timestamp_end: '00:00:22.991',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99947,
                    _id: '67ce9c88ac7e7bbe6c537ccd',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:00:23.023',
                    timestamp_end: '00:00:23.311',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99974,
                    _id: '67ce9c88ac7e7bbe6c537cce',
                  },
                  {
                    word: 'big',
                    timestamp_start: '00:00:23.383',
                    timestamp_end: '00:00:23.567',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99987,
                    _id: '67ce9c88ac7e7bbe6c537ccf',
                  },
                  {
                    word: 'ones,',
                    timestamp_start: '00:00:23.591',
                    timestamp_end: '00:00:23.815',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99276,
                    _id: '67ce9c88ac7e7bbe6c537cd0',
                  },
                  {
                    word: 'like',
                    timestamp_start: '00:00:23.855',
                    timestamp_end: '00:00:24.127',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9974,
                    _id: '67ce9c88ac7e7bbe6c537cd1',
                  },
                  {
                    word: "OpenAI's",
                    timestamp_start: '00:00:24.191',
                    timestamp_end: '00:00:24.935',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.61112,
                    _id: '67ce9c88ac7e7bbe6c537cd2',
                  },
                  {
                    word: 'new',
                    timestamp_start: '00:00:25.015',
                    timestamp_end: '00:00:25.669',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99873,
                    _id: '67ce9c88ac7e7bbe6c537cd3',
                  },
                  {
                    word: 'O1',
                    timestamp_start: '00:00:25.847',
                    timestamp_end: '00:00:26.489',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.69454,
                    _id: '67ce9c88ac7e7bbe6c537cd4',
                  },
                ],
                segment_text: "got some big ones, like OpenAI's new O1",
              },
              {
                timestamp_start: '00:00:26.537',
                timestamp_end: '00:00:29.585',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd85',
                words: [
                  {
                    word: 'model',
                    timestamp_start: '00:00:26.537',
                    timestamp_end: '00:00:26.865',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99651,
                    _id: '67ce9c88ac7e7bbe6c537cd5',
                  },
                  {
                    word: "that's",
                    timestamp_start: '00:00:26.905',
                    timestamp_end: '00:00:27.161',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.96526,
                    _id: '67ce9c88ac7e7bbe6c537cd6',
                  },
                  {
                    word: 'causing',
                    timestamp_start: '00:00:27.193',
                    timestamp_end: '00:00:27.441',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99935,
                    _id: '67ce9c88ac7e7bbe6c537cd7',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:00:27.473',
                    timestamp_end: '00:00:27.641',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99872,
                    _id: '67ce9c88ac7e7bbe6c537cd8',
                  },
                  {
                    word: 'stir,',
                    timestamp_start: '00:00:27.673',
                    timestamp_end: '00:00:28.177',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99674,
                    _id: '67ce9c88ac7e7bbe6c537cd9',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:00:28.321',
                    timestamp_end: '00:00:28.601',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99784,
                    _id: '67ce9c88ac7e7bbe6c537cda',
                  },
                  {
                    word: 'for',
                    timestamp_start: '00:00:28.633',
                    timestamp_end: '00:00:28.849',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99928,
                    _id: '67ce9c88ac7e7bbe6c537cdb',
                  },
                  {
                    word: 'good',
                    timestamp_start: '00:00:28.897',
                    timestamp_end: '00:00:29.105',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99939,
                    _id: '67ce9c88ac7e7bbe6c537cdc',
                  },
                  {
                    word: 'reason.',
                    timestamp_start: '00:00:29.145',
                    timestamp_end: '00:00:29.585',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99927,
                    _id: '67ce9c88ac7e7bbe6c537cdd',
                  },
                ],
                segment_text:
                  "model that's causing a stir, and for good reason.",
              },
            ],
          },
        ],
      },
      {
        _id: '67ce9647dc45e3fda27decb0',
        timestamp_start: '00:00:29.705',
        timestamp_end: '00:00:55.573',
        version: 0,
        sentences: [
          {
            _id: '67d7a9141f6692c4fb5d15c8',
            timestamp_start: '00:00:29.705',
            timestamp_end: '00:00:30.801',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:29.705',
                timestamp_end: '00:00:31.241',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd86',
                words: [
                  {
                    word: 'Definitely',
                    timestamp_start: '00:00:29.705',
                    timestamp_end: '00:00:30.209',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9963,
                    _id: '67ce9c88ac7e7bbe6c537cde',
                  },
                  {
                    word: 'saw',
                    timestamp_start: '00:00:30.257',
                    timestamp_end: '00:00:30.441',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99953,
                    _id: '67ce9c88ac7e7bbe6c537cdf',
                  },
                  {
                    word: 'that',
                    timestamp_start: '00:00:30.473',
                    timestamp_end: '00:00:30.617',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99894,
                    _id: '67ce9c88ac7e7bbe6c537ce0',
                  },
                  {
                    word: 'one.',
                    timestamp_start: '00:00:30.641',
                    timestamp_end: '00:00:30.801',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99253,
                    _id: '67ce9c88ac7e7bbe6c537ce1',
                  },
                ],
                segment_text: 'Definitely saw that one.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15c9',
            timestamp_start: '00:00:30.833',
            timestamp_end: '00:00:32.073',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:29.705',
                timestamp_end: '00:00:31.241',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd86',
                words: [
                  {
                    word: 'Definitely',
                    timestamp_start: '00:00:29.705',
                    timestamp_end: '00:00:30.209',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9963,
                    _id: '67ce9c88ac7e7bbe6c537cde',
                  },
                  {
                    word: 'saw',
                    timestamp_start: '00:00:30.257',
                    timestamp_end: '00:00:30.441',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99953,
                    _id: '67ce9c88ac7e7bbe6c537cdf',
                  },
                  {
                    word: 'that',
                    timestamp_start: '00:00:30.473',
                    timestamp_end: '00:00:30.617',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99894,
                    _id: '67ce9c88ac7e7bbe6c537ce0',
                  },
                  {
                    word: 'one.',
                    timestamp_start: '00:00:30.641',
                    timestamp_end: '00:00:30.801',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99253,
                    _id: '67ce9c88ac7e7bbe6c537ce1',
                  },
                  {
                    word: "It's",
                    timestamp_start: '00:00:30.833',
                    timestamp_end: '00:00:30.993',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.92364,
                    _id: '67ce9c88ac7e7bbe6c537ce2',
                  },
                  {
                    word: 'supposed',
                    timestamp_start: '00:00:31.009',
                    timestamp_end: '00:00:31.241',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99722,
                    _id: '67ce9c88ac7e7bbe6c537ce3',
                  },
                ],
                segment_text: "Definitely saw that one. It's supposed",
              },
              {
                timestamp_start: '00:00:31.273',
                timestamp_end: '00:00:32.577',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd87',
                words: [
                  {
                    word: 'to',
                    timestamp_start: '00:00:31.273',
                    timestamp_end: '00:00:31.369',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99956,
                    _id: '67ce9c88ac7e7bbe6c537ce4',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:00:31.377',
                    timestamp_end: '00:00:31.521',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99963,
                    _id: '67ce9c88ac7e7bbe6c537ce5',
                  },
                  {
                    word: 'different,',
                    timestamp_start: '00:00:31.553',
                    timestamp_end: '00:00:31.769',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99926,
                    _id: '67ce9c88ac7e7bbe6c537ce6',
                  },
                  {
                    word: 'right?',
                    timestamp_start: '00:00:31.817',
                    timestamp_end: '00:00:32.073',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98998,
                    _id: '67ce9c88ac7e7bbe6c537ce7',
                  },
                ],
                segment_text: 'to be different, right?',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15ca',
            timestamp_start: '00:00:32.129',
            timestamp_end: '00:00:35.777',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:31.273',
                timestamp_end: '00:00:32.577',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd87',
                words: [
                  {
                    word: 'to',
                    timestamp_start: '00:00:31.273',
                    timestamp_end: '00:00:31.369',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99956,
                    _id: '67ce9c88ac7e7bbe6c537ce4',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:00:31.377',
                    timestamp_end: '00:00:31.521',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99963,
                    _id: '67ce9c88ac7e7bbe6c537ce5',
                  },
                  {
                    word: 'different,',
                    timestamp_start: '00:00:31.553',
                    timestamp_end: '00:00:31.769',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99926,
                    _id: '67ce9c88ac7e7bbe6c537ce6',
                  },
                  {
                    word: 'right?',
                    timestamp_start: '00:00:31.817',
                    timestamp_end: '00:00:32.073',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98998,
                    _id: '67ce9c88ac7e7bbe6c537ce7',
                  },
                  {
                    word: 'Not',
                    timestamp_start: '00:00:32.129',
                    timestamp_end: '00:00:32.297',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99914,
                    _id: '67ce9c88ac7e7bbe6c537ce8',
                  },
                  {
                    word: 'just',
                    timestamp_start: '00:00:32.321',
                    timestamp_end: '00:00:32.577',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99955,
                    _id: '67ce9c88ac7e7bbe6c537ce9',
                  },
                ],
                segment_text: 'to be different, right? Not just',
              },
              {
                timestamp_start: '00:00:32.641',
                timestamp_end: '00:00:34.273',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd88',
                words: [
                  {
                    word: 'processing',
                    timestamp_start: '00:00:32.641',
                    timestamp_end: '00:00:32.993',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9996,
                    _id: '67ce9c88ac7e7bbe6c537cea',
                  },
                  {
                    word: 'information,',
                    timestamp_start: '00:00:33.049',
                    timestamp_end: '00:00:33.409',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    _id: '67ce9c88ac7e7bbe6c537ceb',
                  },
                  {
                    word: 'but',
                    timestamp_start: '00:00:33.497',
                    timestamp_end: '00:00:33.817',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99958,
                    _id: '67ce9c88ac7e7bbe6c537cec',
                  },
                  {
                    word: 'actually,',
                    timestamp_start: '00:00:33.881',
                    timestamp_end: '00:00:34.273',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99825,
                    _id: '67ce9c88ac7e7bbe6c537ced',
                  },
                ],
                segment_text: 'processing information, but actually,',
              },
              {
                timestamp_start: '00:00:34.369',
                timestamp_end: '00:00:35.777',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd89',
                words: [
                  {
                    word: 'like,',
                    timestamp_start: '00:00:34.369',
                    timestamp_end: '00:00:34.793',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.90073,
                    _id: '67ce9c88ac7e7bbe6c537cee',
                  },
                  {
                    word: 'thinking',
                    timestamp_start: '00:00:34.889',
                    timestamp_end: '00:00:35.289',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99885,
                    _id: '67ce9c88ac7e7bbe6c537cef',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:00:35.337',
                    timestamp_end: '00:00:35.497',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    _id: '67ce9c88ac7e7bbe6c537cf0',
                  },
                  {
                    word: 'it.',
                    timestamp_start: '00:00:35.521',
                    timestamp_end: '00:00:35.777',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98417,
                    _id: '67ce9c88ac7e7bbe6c537cf1',
                  },
                ],
                segment_text: 'like, thinking about it.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15cb',
            timestamp_start: '00:00:35.841',
            timestamp_end: '00:00:36.921',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:35.841',
                timestamp_end: '00:00:37.585',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd8a',
                words: [
                  {
                    word: "That's",
                    timestamp_start: '00:00:35.841',
                    timestamp_end: '00:00:36.121',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98549,
                    _id: '67ce9c88ac7e7bbe6c537cf2',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:00:36.153',
                    timestamp_end: '00:00:36.273',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99878,
                    _id: '67ce9c88ac7e7bbe6c537cf3',
                  },
                  {
                    word: 'big',
                    timestamp_start: '00:00:36.289',
                    timestamp_end: '00:00:36.465',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99887,
                    _id: '67ce9c88ac7e7bbe6c537cf4',
                  },
                  {
                    word: 'claim.',
                    timestamp_start: '00:00:36.505',
                    timestamp_end: '00:00:36.921',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9724,
                    _id: '67ce9c88ac7e7bbe6c537cf5',
                  },
                ],
                segment_text: "That's the big claim.",
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15cc',
            timestamp_start: '00:00:37.033',
            timestamp_end: '00:00:44.233',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:35.841',
                timestamp_end: '00:00:37.585',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd8a',
                words: [
                  {
                    word: "That's",
                    timestamp_start: '00:00:35.841',
                    timestamp_end: '00:00:36.121',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98549,
                    _id: '67ce9c88ac7e7bbe6c537cf2',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:00:36.153',
                    timestamp_end: '00:00:36.273',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99878,
                    _id: '67ce9c88ac7e7bbe6c537cf3',
                  },
                  {
                    word: 'big',
                    timestamp_start: '00:00:36.289',
                    timestamp_end: '00:00:36.465',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99887,
                    _id: '67ce9c88ac7e7bbe6c537cf4',
                  },
                  {
                    word: 'claim.',
                    timestamp_start: '00:00:36.505',
                    timestamp_end: '00:00:36.921',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9724,
                    _id: '67ce9c88ac7e7bbe6c537cf5',
                  },
                  {
                    word: 'Instead',
                    timestamp_start: '00:00:37.033',
                    timestamp_end: '00:00:37.377',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99876,
                    _id: '67ce9c88ac7e7bbe6c537cf6',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:00:37.401',
                    timestamp_end: '00:00:37.585',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99967,
                    _id: '67ce9c88ac7e7bbe6c537cf7',
                  },
                ],
                segment_text: "That's the big claim. Instead of",
              },
              {
                timestamp_start: '00:00:37.625',
                timestamp_end: '00:00:40.465',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd8b',
                words: [
                  {
                    word: 'instantly',
                    timestamp_start: '00:00:37.625',
                    timestamp_end: '00:00:38.073',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99934,
                    _id: '67ce9c88ac7e7bbe6c537cf8',
                  },
                  {
                    word: 'spitting',
                    timestamp_start: '00:00:38.129',
                    timestamp_end: '00:00:38.417',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98337,
                    _id: '67ce9c88ac7e7bbe6c537cf9',
                  },
                  {
                    word: 'out',
                    timestamp_start: '00:00:38.441',
                    timestamp_end: '00:00:38.697',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99972,
                    _id: '67ce9c88ac7e7bbe6c537cfa',
                  },
                  {
                    word: 'responses,',
                    timestamp_start: '00:00:38.761',
                    timestamp_end: '00:00:39.529',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99856,
                    _id: '67ce9c88ac7e7bbe6c537cfb',
                  },
                  {
                    word: '01',
                    timestamp_start: '00:00:39.697',
                    timestamp_end: '00:00:40.465',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.79468,
                    _id: '67ce9c88ac7e7bbe6c537cfc',
                  },
                ],
                segment_text: 'instantly spitting out responses, 01',
              },
              {
                timestamp_start: '00:00:40.585',
                timestamp_end: '00:00:43.033',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd8c',
                words: [
                  {
                    word: 'breaks',
                    timestamp_start: '00:00:40.585',
                    timestamp_end: '00:00:40.929',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99525,
                    _id: '67ce9c88ac7e7bbe6c537cfd',
                  },
                  {
                    word: 'problems',
                    timestamp_start: '00:00:40.977',
                    timestamp_end: '00:00:41.329',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99917,
                    _id: '67ce9c88ac7e7bbe6c537cfe',
                  },
                  {
                    word: 'down',
                    timestamp_start: '00:00:41.377',
                    timestamp_end: '00:00:41.609',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99965,
                    _id: '67ce9c88ac7e7bbe6c537cff',
                  },
                  {
                    word: 'into',
                    timestamp_start: '00:00:41.657',
                    timestamp_end: '00:00:41.841',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99914,
                    _id: '67ce9c88ac7e7bbe6c537d00',
                  },
                  {
                    word: 'steps,',
                    timestamp_start: '00:00:41.873',
                    timestamp_end: '00:00:42.561',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99411,
                    _id: '67ce9c88ac7e7bbe6c537d01',
                  },
                  {
                    word: 'almost',
                    timestamp_start: '00:00:42.753',
                    timestamp_end: '00:00:43.033',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99926,
                    _id: '67ce9c88ac7e7bbe6c537d02',
                  },
                ],
                segment_text: 'breaks problems down into steps, almost',
              },
              {
                timestamp_start: '00:00:43.049',
                timestamp_end: '00:00:45.121',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd8d',
                words: [
                  {
                    word: 'like',
                    timestamp_start: '00:00:43.049',
                    timestamp_end: '00:00:43.153',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99956,
                    _id: '67ce9c88ac7e7bbe6c537d03',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:00:43.169',
                    timestamp_end: '00:00:43.297',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99971,
                    _id: '67ce9c88ac7e7bbe6c537d04',
                  },
                  {
                    word: 'thought',
                    timestamp_start: '00:00:43.321',
                    timestamp_end: '00:00:43.625',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99973,
                    _id: '67ce9c88ac7e7bbe6c537d05',
                  },
                  {
                    word: 'process.',
                    timestamp_start: '00:00:43.705',
                    timestamp_end: '00:00:44.233',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9999,
                    _id: '67ce9c88ac7e7bbe6c537d06',
                  },
                ],
                segment_text: 'like a thought process.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15cd',
            timestamp_start: '00:00:44.369',
            timestamp_end: '00:00:48.097',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:43.049',
                timestamp_end: '00:00:45.121',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd8d',
                words: [
                  {
                    word: 'like',
                    timestamp_start: '00:00:43.049',
                    timestamp_end: '00:00:43.153',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99956,
                    _id: '67ce9c88ac7e7bbe6c537d03',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:00:43.169',
                    timestamp_end: '00:00:43.297',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99971,
                    _id: '67ce9c88ac7e7bbe6c537d04',
                  },
                  {
                    word: 'thought',
                    timestamp_start: '00:00:43.321',
                    timestamp_end: '00:00:43.625',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99973,
                    _id: '67ce9c88ac7e7bbe6c537d05',
                  },
                  {
                    word: 'process.',
                    timestamp_start: '00:00:43.705',
                    timestamp_end: '00:00:44.233',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9999,
                    _id: '67ce9c88ac7e7bbe6c537d06',
                  },
                  {
                    word: 'And',
                    timestamp_start: '00:00:44.369',
                    timestamp_end: '00:00:44.593',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99606,
                    _id: '67ce9c88ac7e7bbe6c537d07',
                  },
                  {
                    word: "that's",
                    timestamp_start: '00:00:44.609',
                    timestamp_end: '00:00:44.793',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99326,
                    _id: '67ce9c88ac7e7bbe6c537d08',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:00:44.809',
                    timestamp_end: '00:00:44.937',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99986,
                    _id: '67ce9c88ac7e7bbe6c537d09',
                  },
                  {
                    word: 'big',
                    timestamp_start: '00:00:44.961',
                    timestamp_end: '00:00:45.121',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99987,
                    _id: '67ce9c88ac7e7bbe6c537d0a',
                  },
                ],
                segment_text: "like a thought process. And that's a big",
              },
              {
                timestamp_start: '00:00:45.153',
                timestamp_end: '00:00:46.977',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd8e',
                words: [
                  {
                    word: 'deal',
                    timestamp_start: '00:00:45.153',
                    timestamp_end: '00:00:45.345',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99996,
                    _id: '67ce9c88ac7e7bbe6c537d0b',
                  },
                  {
                    word: 'for',
                    timestamp_start: '00:00:45.385',
                    timestamp_end: '00:00:45.585',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99985,
                    _id: '67ce9c88ac7e7bbe6c537d0c',
                  },
                  {
                    word: 'complex',
                    timestamp_start: '00:00:45.625',
                    timestamp_end: '00:00:46.049',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99967,
                    _id: '67ce9c88ac7e7bbe6c537d0d',
                  },
                  {
                    word: 'stuff,',
                    timestamp_start: '00:00:46.097',
                    timestamp_end: '00:00:46.489',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99755,
                    _id: '67ce9c88ac7e7bbe6c537d0e',
                  },
                  {
                    word: 'especially',
                    timestamp_start: '00:00:46.577',
                    timestamp_end: '00:00:46.801',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99954,
                    _id: '67ce9c88ac7e7bbe6c537d0f',
                  },
                  {
                    word: 'things',
                    timestamp_start: '00:00:46.833',
                    timestamp_end: '00:00:46.977',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99918,
                    _id: '67ce9c88ac7e7bbe6c537d10',
                  },
                ],
                segment_text: 'deal for complex stuff, especially things',
              },
              {
                timestamp_start: '00:00:47.001',
                timestamp_end: '00:00:48.097',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd8f',
                words: [
                  {
                    word: 'like',
                    timestamp_start: '00:00:47.001',
                    timestamp_end: '00:00:47.209',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9983,
                    _id: '67ce9c88ac7e7bbe6c537d11',
                  },
                  {
                    word: 'math',
                    timestamp_start: '00:00:47.257',
                    timestamp_end: '00:00:47.465',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99884,
                    _id: '67ce9c88ac7e7bbe6c537d12',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:00:47.505',
                    timestamp_end: '00:00:47.681',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98778,
                    _id: '67ce9c88ac7e7bbe6c537d13',
                  },
                  {
                    word: 'coding.',
                    timestamp_start: '00:00:47.713',
                    timestamp_end: '00:00:48.097',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.96613,
                    _id: '67ce9c88ac7e7bbe6c537d14',
                  },
                ],
                segment_text: 'like math and coding.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15ce',
            timestamp_start: '00:00:48.161',
            timestamp_end: '00:00:48.457',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:48.161',
                timestamp_end: '00:00:49.497',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd90',
                words: [
                  {
                    word: 'Hold',
                    timestamp_start: '00:00:48.161',
                    timestamp_end: '00:00:48.313',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98054,
                    _id: '67ce9c88ac7e7bbe6c537d15',
                  },
                  {
                    word: 'on.',
                    timestamp_start: '00:00:48.329',
                    timestamp_end: '00:00:48.457',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95686,
                    _id: '67ce9c88ac7e7bbe6c537d16',
                  },
                ],
                segment_text: 'Hold on.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15cf',
            timestamp_start: '00:00:48.481',
            timestamp_end: '00:00:54.861',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:48.161',
                timestamp_end: '00:00:49.497',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd90',
                words: [
                  {
                    word: 'Hold',
                    timestamp_start: '00:00:48.161',
                    timestamp_end: '00:00:48.313',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98054,
                    _id: '67ce9c88ac7e7bbe6c537d15',
                  },
                  {
                    word: 'on.',
                    timestamp_start: '00:00:48.329',
                    timestamp_end: '00:00:48.457',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95686,
                    _id: '67ce9c88ac7e7bbe6c537d16',
                  },
                  {
                    word: 'So',
                    timestamp_start: '00:00:48.481',
                    timestamp_end: '00:00:48.617',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96761,
                    _id: '67ce9c88ac7e7bbe6c537d17',
                  },
                  {
                    word: "it's",
                    timestamp_start: '00:00:48.641',
                    timestamp_end: '00:00:48.793',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9232,
                    _id: '67ce9c88ac7e7bbe6c537d18',
                  },
                  {
                    word: 'like',
                    timestamp_start: '00:00:48.809',
                    timestamp_end: '00:00:48.937',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99118,
                    _id: '67ce9c88ac7e7bbe6c537d19',
                  },
                  {
                    word: 'instead',
                    timestamp_start: '00:00:48.961',
                    timestamp_end: '00:00:49.193',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99858,
                    _id: '67ce9c88ac7e7bbe6c537d1a',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:00:49.209',
                    timestamp_end: '00:00:49.337',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99848,
                    _id: '67ce9c88ac7e7bbe6c537d1b',
                  },
                  {
                    word: 'just',
                    timestamp_start: '00:00:49.361',
                    timestamp_end: '00:00:49.497',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99525,
                    _id: '67ce9c88ac7e7bbe6c537d1c',
                  },
                ],
                segment_text: "Hold on. So it's like instead of just",
              },
              {
                timestamp_start: '00:00:49.521',
                timestamp_end: '00:00:51.177',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd91',
                words: [
                  {
                    word: 'being',
                    timestamp_start: '00:00:49.521',
                    timestamp_end: '00:00:49.633',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9996,
                    _id: '67ce9c88ac7e7bbe6c537d1d',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:00:49.649',
                    timestamp_end: '00:00:49.753',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99878,
                    _id: '67ce9c88ac7e7bbe6c537d1e',
                  },
                  {
                    word: 'really',
                    timestamp_start: '00:00:49.769',
                    timestamp_end: '00:00:49.945',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9993,
                    _id: '67ce9c88ac7e7bbe6c537d1f',
                  },
                  {
                    word: 'fast',
                    timestamp_start: '00:00:49.985',
                    timestamp_end: '00:00:50.233',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99937,
                    _id: '67ce9c88ac7e7bbe6c537d20',
                  },
                  {
                    word: 'calculator,',
                    timestamp_start: '00:00:50.289',
                    timestamp_end: '00:00:50.777',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99224,
                    _id: '67ce9c88ac7e7bbe6c537d21',
                  },
                  {
                    word: "it's",
                    timestamp_start: '00:00:50.801',
                    timestamp_end: '00:00:51.001',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9914,
                    _id: '67ce9c88ac7e7bbe6c537d22',
                  },
                  {
                    word: 'more',
                    timestamp_start: '00:00:51.033',
                    timestamp_end: '00:00:51.177',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99961,
                    _id: '67ce9c88ac7e7bbe6c537d23',
                  },
                ],
                segment_text: "being a really fast calculator, it's more",
              },
              {
                timestamp_start: '00:00:51.201',
                timestamp_end: '00:00:53.693',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd92',
                words: [
                  {
                    word: 'like',
                    timestamp_start: '00:00:51.201',
                    timestamp_end: '00:00:51.805',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99811,
                    _id: '67ce9c88ac7e7bbe6c537d24',
                  },
                  {
                    word: 'giving',
                    timestamp_start: '00:00:51.985',
                    timestamp_end: '00:00:52.381',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98553,
                    _id: '67ce9c88ac7e7bbe6c537d25',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:00:52.413',
                    timestamp_end: '00:00:52.653',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96242,
                    _id: '67ce9c88ac7e7bbe6c537d26',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:00:52.709',
                    timestamp_end: '00:00:53.021',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98221,
                    _id: '67ce9c88ac7e7bbe6c537d27',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:00:53.053',
                    timestamp_end: '00:00:53.173',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99288,
                    _id: '67ce9c88ac7e7bbe6c537d28',
                  },
                  {
                    word: 'whiteboard',
                    timestamp_start: '00:00:53.189',
                    timestamp_end: '00:00:53.541',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.84179,
                    _id: '67ce9c88ac7e7bbe6c537d29',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:00:53.573',
                    timestamp_end: '00:00:53.693',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9989,
                    _id: '67ce9c88ac7e7bbe6c537d2a',
                  },
                ],
                segment_text: 'like giving the AI a whiteboard and',
              },
              {
                timestamp_start: '00:00:53.709',
                timestamp_end: '00:00:54.861',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd93',
                words: [
                  {
                    word: 'saying,',
                    timestamp_start: '00:00:53.709',
                    timestamp_end: '00:00:53.981',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98851,
                    _id: '67ce9c88ac7e7bbe6c537d2b',
                  },
                  {
                    word: 'show',
                    timestamp_start: '00:00:54.053',
                    timestamp_end: '00:00:54.237',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99975,
                    _id: '67ce9c88ac7e7bbe6c537d2c',
                  },
                  {
                    word: 'your',
                    timestamp_start: '00:00:54.261',
                    timestamp_end: '00:00:54.421',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99791,
                    _id: '67ce9c88ac7e7bbe6c537d2d',
                  },
                  {
                    word: 'work.',
                    timestamp_start: '00:00:54.453',
                    timestamp_end: '00:00:54.861',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99869,
                    _id: '67ce9c88ac7e7bbe6c537d2e',
                  },
                ],
                segment_text: 'saying, show your work.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d0',
            timestamp_start: '00:00:54.973',
            timestamp_end: '00:00:55.573',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:54.973',
                timestamp_end: '00:00:56.589',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd94',
                words: [
                  {
                    word: 'Exactly.',
                    timestamp_start: '00:00:54.973',
                    timestamp_end: '00:00:55.573',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98329,
                    _id: '67ce9c88ac7e7bbe6c537d2f',
                  },
                ],
                segment_text: 'Exactly.',
              },
            ],
          },
        ],
      },
      {
        _id: '67ce9647dc45e3fda27decb1',
        timestamp_start: '00:00:55.669',
        timestamp_end: '00:01:31.137',
        version: 0,
        sentences: [
          {
            _id: '67d7a9141f6692c4fb5d15d1',
            timestamp_start: '00:00:55.669',
            timestamp_end: '00:00:58.145',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:54.973',
                timestamp_end: '00:00:56.589',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd94',
                words: [
                  {
                    word: 'Exactly.',
                    timestamp_start: '00:00:54.973',
                    timestamp_end: '00:00:55.573',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98329,
                    _id: '67ce9c88ac7e7bbe6c537d2f',
                  },
                  {
                    word: 'And',
                    timestamp_start: '00:00:55.669',
                    timestamp_end: '00:00:55.853',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98599,
                    _id: '67ce9c88ac7e7bbe6c537d30',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:00:55.869',
                    timestamp_end: '00:00:56.069',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9987,
                    _id: '67ce9c88ac7e7bbe6c537d31',
                  },
                  {
                    word: 'results',
                    timestamp_start: '00:00:56.117',
                    timestamp_end: '00:00:56.301',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99916,
                    _id: '67ce9c88ac7e7bbe6c537d32',
                  },
                  {
                    word: "they're",
                    timestamp_start: '00:00:56.333',
                    timestamp_end: '00:00:56.589',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.90869,
                    _id: '67ce9c88ac7e7bbe6c537d33',
                  },
                ],
                segment_text: "Exactly. And the results they're",
              },
              {
                timestamp_start: '00:00:56.637',
                timestamp_end: '00:01:00.133',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd95',
                words: [
                  {
                    word: 'reporting',
                    timestamp_start: '00:00:56.637',
                    timestamp_end: '00:00:56.925',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99738,
                    _id: '67ce9c88ac7e7bbe6c537d34',
                  },
                  {
                    word: 'are',
                    timestamp_start: '00:00:56.965',
                    timestamp_end: '00:00:57.117',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9984,
                    _id: '67ce9c88ac7e7bbe6c537d35',
                  },
                  {
                    word: 'pretty',
                    timestamp_start: '00:00:57.141',
                    timestamp_end: '00:00:57.317',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99852,
                    _id: '67ce9c88ac7e7bbe6c537d36',
                  },
                  {
                    word: 'impressive.',
                    timestamp_start: '00:00:57.341',
                    timestamp_end: '00:00:58.145',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98945,
                    _id: '67ce9c88ac7e7bbe6c537d37',
                  },
                ],
                segment_text: 'reporting are pretty impressive.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d2',
            timestamp_start: '00:00:58.445',
            timestamp_end: '00:01:01.909',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:56.637',
                timestamp_end: '00:01:00.133',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd95',
                words: [
                  {
                    word: 'reporting',
                    timestamp_start: '00:00:56.637',
                    timestamp_end: '00:00:56.925',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99738,
                    _id: '67ce9c88ac7e7bbe6c537d34',
                  },
                  {
                    word: 'are',
                    timestamp_start: '00:00:56.965',
                    timestamp_end: '00:00:57.117',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9984,
                    _id: '67ce9c88ac7e7bbe6c537d35',
                  },
                  {
                    word: 'pretty',
                    timestamp_start: '00:00:57.141',
                    timestamp_end: '00:00:57.317',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99852,
                    _id: '67ce9c88ac7e7bbe6c537d36',
                  },
                  {
                    word: 'impressive.',
                    timestamp_start: '00:00:57.341',
                    timestamp_end: '00:00:58.145',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98945,
                    _id: '67ce9c88ac7e7bbe6c537d37',
                  },
                  {
                    word: 'Like',
                    timestamp_start: '00:00:58.445',
                    timestamp_end: '00:00:59.141',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.96472,
                    _id: '67ce9c88ac7e7bbe6c537d38',
                  },
                  {
                    word: '83%',
                    timestamp_start: '00:00:59.293',
                    timestamp_end: '00:01:00.133',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99695,
                    _id: '67ce9c88ac7e7bbe6c537d39',
                  },
                ],
                segment_text: 'reporting are pretty impressive. Like 83%',
              },
              {
                timestamp_start: '00:01:00.189',
                timestamp_end: '00:01:01.909',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd96',
                words: [
                  {
                    word: 'accuracy',
                    timestamp_start: '00:01:00.189',
                    timestamp_end: '00:01:00.653',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99938,
                    _id: '67ce9c88ac7e7bbe6c537d3a',
                  },
                  {
                    word: 'on',
                    timestamp_start: '00:01:00.709',
                    timestamp_end: '00:01:00.925',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99735,
                    _id: '67ce9c88ac7e7bbe6c537d3b',
                  },
                  {
                    word: 'certain',
                    timestamp_start: '00:01:00.965',
                    timestamp_end: '00:01:01.165',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99899,
                    _id: '67ce9c88ac7e7bbe6c537d3c',
                  },
                  {
                    word: 'math',
                    timestamp_start: '00:01:01.205',
                    timestamp_end: '00:01:01.429',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99966,
                    _id: '67ce9c88ac7e7bbe6c537d3d',
                  },
                  {
                    word: 'challenges.',
                    timestamp_start: '00:01:01.477',
                    timestamp_end: '00:01:01.909',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9967,
                    _id: '67ce9c88ac7e7bbe6c537d3e',
                  },
                ],
                segment_text: 'accuracy on certain math challenges.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d3',
            timestamp_start: '00:01:01.957',
            timestamp_end: '00:01:03.365',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:01.957',
                timestamp_end: '00:01:03.733',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd97',
                words: [
                  {
                    word: "That's",
                    timestamp_start: '00:01:01.957',
                    timestamp_end: '00:01:02.325',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.94221,
                    _id: '67ce9c88ac7e7bbe6c537d3f',
                  },
                  {
                    word: 'not',
                    timestamp_start: '00:01:02.405',
                    timestamp_end: '00:01:02.597',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99837,
                    _id: '67ce9c88ac7e7bbe6c537d40',
                  },
                  {
                    word: 'just',
                    timestamp_start: '00:01:02.621',
                    timestamp_end: '00:01:02.829',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99854,
                    _id: '67ce9c88ac7e7bbe6c537d41',
                  },
                  {
                    word: 'number',
                    timestamp_start: '00:01:02.877',
                    timestamp_end: '00:01:03.037',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99976,
                    _id: '67ce9c88ac7e7bbe6c537d42',
                  },
                  {
                    word: 'crunching.',
                    timestamp_start: '00:01:03.061',
                    timestamp_end: '00:01:03.365',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99646,
                    _id: '67ce9c88ac7e7bbe6c537d43',
                  },
                ],
                segment_text: "That's not just number crunching.",
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d4',
            timestamp_start: '00:01:03.405',
            timestamp_end: '00:01:05.373',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:01.957',
                timestamp_end: '00:01:03.733',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd97',
                words: [
                  {
                    word: "That's",
                    timestamp_start: '00:01:01.957',
                    timestamp_end: '00:01:02.325',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.94221,
                    _id: '67ce9c88ac7e7bbe6c537d3f',
                  },
                  {
                    word: 'not',
                    timestamp_start: '00:01:02.405',
                    timestamp_end: '00:01:02.597',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99837,
                    _id: '67ce9c88ac7e7bbe6c537d40',
                  },
                  {
                    word: 'just',
                    timestamp_start: '00:01:02.621',
                    timestamp_end: '00:01:02.829',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99854,
                    _id: '67ce9c88ac7e7bbe6c537d41',
                  },
                  {
                    word: 'number',
                    timestamp_start: '00:01:02.877',
                    timestamp_end: '00:01:03.037',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99976,
                    _id: '67ce9c88ac7e7bbe6c537d42',
                  },
                  {
                    word: 'crunching.',
                    timestamp_start: '00:01:03.061',
                    timestamp_end: '00:01:03.365',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99646,
                    _id: '67ce9c88ac7e7bbe6c537d43',
                  },
                  {
                    word: "That's",
                    timestamp_start: '00:01:03.405',
                    timestamp_end: '00:01:03.733',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98554,
                    _id: '67ce9c88ac7e7bbe6c537d44',
                  },
                ],
                segment_text: "That's not just number crunching. That's",
              },
              {
                timestamp_start: '00:01:03.789',
                timestamp_end: '00:01:05.373',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd98',
                words: [
                  {
                    word: 'getting',
                    timestamp_start: '00:01:03.789',
                    timestamp_end: '00:01:04.029',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99456,
                    _id: '67ce9c88ac7e7bbe6c537d45',
                  },
                  {
                    word: 'into',
                    timestamp_start: '00:01:04.077',
                    timestamp_end: '00:01:04.213',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.96758,
                    _id: '67ce9c88ac7e7bbe6c537d46',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:01:04.229',
                    timestamp_end: '00:01:04.357',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99788,
                    _id: '67ce9c88ac7e7bbe6c537d47',
                  },
                  {
                    word: 'pretty',
                    timestamp_start: '00:01:04.381',
                    timestamp_end: '00:01:04.573',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99595,
                    _id: '67ce9c88ac7e7bbe6c537d48',
                  },
                  {
                    word: 'high',
                    timestamp_start: '00:01:04.589',
                    timestamp_end: '00:01:04.741',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99952,
                    _id: '67ce9c88ac7e7bbe6c537d49',
                  },
                  {
                    word: 'level',
                    timestamp_start: '00:01:04.773',
                    timestamp_end: '00:01:04.941',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99896,
                    _id: '67ce9c88ac7e7bbe6c537d4a',
                  },
                  {
                    word: 'reasoning.',
                    timestamp_start: '00:01:04.973',
                    timestamp_end: '00:01:05.373',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9954,
                    _id: '67ce9c88ac7e7bbe6c537d4b',
                  },
                ],
                segment_text: 'getting into some pretty high level reasoning.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d5',
            timestamp_start: '00:01:05.429',
            timestamp_end: '00:01:09.605',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:05.429',
                timestamp_end: '00:01:07.029',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd99',
                words: [
                  {
                    word: 'Okay,',
                    timestamp_start: '00:01:05.429',
                    timestamp_end: '00:01:05.749',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.64223,
                    _id: '67ce9c88ac7e7bbe6c537d4c',
                  },
                  {
                    word: "that's",
                    timestamp_start: '00:01:05.797',
                    timestamp_end: '00:01:06.037',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98065,
                    _id: '67ce9c88ac7e7bbe6c537d4d',
                  },
                  {
                    word: 'seriously',
                    timestamp_start: '00:01:06.061',
                    timestamp_end: '00:01:06.405',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99877,
                    _id: '67ce9c88ac7e7bbe6c537d4e',
                  },
                  {
                    word: 'cool,',
                    timestamp_start: '00:01:06.445',
                    timestamp_end: '00:01:06.669',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99815,
                    _id: '67ce9c88ac7e7bbe6c537d4f',
                  },
                  {
                    word: 'but',
                    timestamp_start: '00:01:06.717',
                    timestamp_end: '00:01:06.829',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99838,
                    _id: '67ce9c88ac7e7bbe6c537d50',
                  },
                  {
                    word: 'is',
                    timestamp_start: '00:01:06.837',
                    timestamp_end: '00:01:06.933',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99453,
                    _id: '67ce9c88ac7e7bbe6c537d51',
                  },
                  {
                    word: 'it',
                    timestamp_start: '00:01:06.949',
                    timestamp_end: '00:01:07.029',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99006,
                    _id: '67ce9c88ac7e7bbe6c537d52',
                  },
                ],
                segment_text: "Okay, that's seriously cool, but is it",
              },
              {
                timestamp_start: '00:01:07.037',
                timestamp_end: '00:01:08.717',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9a',
                words: [
                  {
                    word: 'gon',
                    timestamp_start: '00:01:07.037',
                    timestamp_end: '00:01:07.157',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.25632,
                    _id: '67ce9c88ac7e7bbe6c537d53',
                  },
                  {
                    word: 'toa',
                    timestamp_start: '00:01:07.181',
                    timestamp_end: '00:01:07.269',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.3313,
                    _id: '67ce9c88ac7e7bbe6c537d54',
                  },
                  {
                    word: 'mean',
                    timestamp_start: '00:01:07.277',
                    timestamp_end: '00:01:07.421',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.88833,
                    _id: '67ce9c88ac7e7bbe6c537d55',
                  },
                  {
                    word: 'my',
                    timestamp_start: '00:01:07.453',
                    timestamp_end: '00:01:07.597',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99924,
                    _id: '67ce9c88ac7e7bbe6c537d56',
                  },
                  {
                    word: 'phone',
                    timestamp_start: '00:01:07.621',
                    timestamp_end: '00:01:07.829',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99986,
                    _id: '67ce9c88ac7e7bbe6c537d57',
                  },
                  {
                    word: 'can',
                    timestamp_start: '00:01:07.877',
                    timestamp_end: '00:01:08.061',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99873,
                    _id: '67ce9c88ac7e7bbe6c537d58',
                  },
                  {
                    word: 'finally',
                    timestamp_start: '00:01:08.093',
                    timestamp_end: '00:01:08.365',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99768,
                    _id: '67ce9c88ac7e7bbe6c537d59',
                  },
                  {
                    word: 'do',
                    timestamp_start: '00:01:08.405',
                    timestamp_end: '00:01:08.557',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99941,
                    _id: '67ce9c88ac7e7bbe6c537d5a',
                  },
                  {
                    word: 'my',
                    timestamp_start: '00:01:08.581',
                    timestamp_end: '00:01:08.717',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99946,
                    _id: '67ce9c88ac7e7bbe6c537d5b',
                  },
                ],
                segment_text: 'gon toa mean my phone can finally do my',
              },
              {
                timestamp_start: '00:01:08.741',
                timestamp_end: '00:01:09.605',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9b',
                words: [
                  {
                    word: 'taxes',
                    timestamp_start: '00:01:08.741',
                    timestamp_end: '00:01:09.085',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99846,
                    _id: '67ce9c88ac7e7bbe6c537d5c',
                  },
                  {
                    word: 'for',
                    timestamp_start: '00:01:09.125',
                    timestamp_end: '00:01:09.277',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99841,
                    _id: '67ce9c88ac7e7bbe6c537d5d',
                  },
                  {
                    word: 'me?',
                    timestamp_start: '00:01:09.301',
                    timestamp_end: '00:01:09.605',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99632,
                    _id: '67ce9c88ac7e7bbe6c537d5e',
                  },
                ],
                segment_text: 'taxes for me?',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d6',
            timestamp_start: '00:01:09.685',
            timestamp_end: '00:01:15.397',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:09.685',
                timestamp_end: '00:01:12.149',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9c',
                words: [
                  {
                    word: 'Not',
                    timestamp_start: '00:01:09.685',
                    timestamp_end: '00:01:09.901',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99897,
                    _id: '67ce9c88ac7e7bbe6c537d5f',
                  },
                  {
                    word: 'quite',
                    timestamp_start: '00:01:09.933',
                    timestamp_end: '00:01:10.101',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99893,
                    _id: '67ce9c88ac7e7bbe6c537d60',
                  },
                  {
                    word: 'yet,',
                    timestamp_start: '00:01:10.133',
                    timestamp_end: '00:01:10.733',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99769,
                    _id: '67ce9c88ac7e7bbe6c537d61',
                  },
                  {
                    word: 'but',
                    timestamp_start: '00:01:10.909',
                    timestamp_end: '00:01:11.173',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99846,
                    _id: '67ce9c88ac7e7bbe6c537d62',
                  },
                  {
                    word: 'it',
                    timestamp_start: '00:01:11.189',
                    timestamp_end: '00:01:11.317',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99929,
                    _id: '67ce9c88ac7e7bbe6c537d63',
                  },
                  {
                    word: 'does',
                    timestamp_start: '00:01:11.341',
                    timestamp_end: '00:01:11.621',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99902,
                    _id: '67ce9c88ac7e7bbe6c537d64',
                  },
                  {
                    word: 'suggest',
                    timestamp_start: '00:01:11.693',
                    timestamp_end: '00:01:11.901',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99976,
                    _id: '67ce9c88ac7e7bbe6c537d65',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:01:11.933',
                    timestamp_end: '00:01:12.149',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99568,
                    _id: '67ce9c88ac7e7bbe6c537d66',
                  },
                ],
                segment_text: 'Not quite yet, but it does suggest a',
              },
              {
                timestamp_start: '00:01:12.197',
                timestamp_end: '00:01:14.133',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9d',
                words: [
                  {
                    word: 'future',
                    timestamp_start: '00:01:12.197',
                    timestamp_end: '00:01:12.381',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99885,
                    _id: '67ce9c88ac7e7bbe6c537d67',
                  },
                  {
                    word: 'where',
                    timestamp_start: '00:01:12.413',
                    timestamp_end: '00:01:12.581',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99891,
                    _id: '67ce9c88ac7e7bbe6c537d68',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:01:12.613',
                    timestamp_end: '00:01:12.925',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98554,
                    _id: '67ce9c88ac7e7bbe6c537d69',
                  },
                  {
                    word: 'can',
                    timestamp_start: '00:01:12.965',
                    timestamp_end: '00:01:13.117',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9988,
                    _id: '67ce9c88ac7e7bbe6c537d6a',
                  },
                  {
                    word: 'handle',
                    timestamp_start: '00:01:13.141',
                    timestamp_end: '00:01:13.421',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9998,
                    _id: '67ce9c88ac7e7bbe6c537d6b',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:01:13.453',
                    timestamp_end: '00:01:13.645',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99951,
                    _id: '67ce9c88ac7e7bbe6c537d6c',
                  },
                  {
                    word: 'seriously',
                    timestamp_start: '00:01:13.685',
                    timestamp_end: '00:01:14.133',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99853,
                    _id: '67ce9c88ac7e7bbe6c537d6d',
                  },
                ],
                segment_text: 'future where AI can handle some seriously',
              },
              {
                timestamp_start: '00:01:14.189',
                timestamp_end: '00:01:16.397',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9e',
                words: [
                  {
                    word: 'complex',
                    timestamp_start: '00:01:14.189',
                    timestamp_end: '00:01:14.613',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99594,
                    _id: '67ce9c88ac7e7bbe6c537d6e',
                  },
                  {
                    word: 'tasks.',
                    timestamp_start: '00:01:14.669',
                    timestamp_end: '00:01:15.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98943,
                    _id: '67ce9c88ac7e7bbe6c537d6f',
                  },
                ],
                segment_text: 'complex tasks.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d8',
            timestamp_start: '00:01:121.025',
            timestamp_end: '00:01:22.425',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:12.197',
                timestamp_end: '00:01:14.133',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9d',
                words: [
                  {
                    word: 'future',
                    timestamp_start: '00:01:12.197',
                    timestamp_end: '00:01:12.381',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99885,
                    _id: '67ce9c88ac7e7bbe6c537d67',
                  },
                  {
                    word: 'where',
                    timestamp_start: '00:01:12.413',
                    timestamp_end: '00:01:12.581',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99891,
                    _id: '67ce9c88ac7e7bbe6c537d68',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:01:12.613',
                    timestamp_end: '00:01:12.925',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98554,
                    _id: '67ce9c88ac7e7bbe6c537d69',
                  },
                  {
                    word: 'can',
                    timestamp_start: '00:01:12.965',
                    timestamp_end: '00:01:13.117',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9988,
                    _id: '67ce9c88ac7e7bbe6c537d6a',
                  },
                  {
                    word: 'handle',
                    timestamp_start: '00:01:13.141',
                    timestamp_end: '00:01:13.421',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9998,
                    _id: '67ce9c88ac7e7bbe6c537d6b',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:01:13.453',
                    timestamp_end: '00:01:13.645',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99951,
                    _id: '67ce9c88ac7e7bbe6c537d6c',
                  },
                  {
                    word: 'seriously',
                    timestamp_start: '00:01:13.685',
                    timestamp_end: '00:01:14.133',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99853,
                    _id: '67ce9c88ac7e7bbe6c537d6d',
                  },
                ],
                segment_text: 'future where AI can handle some seriously',
              },
              {
                timestamp_start: '00:01:14.189',
                timestamp_end: '00:01:16.397',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9e',
                words: [
                  {
                    word: 'complex',
                    timestamp_start: '00:01:14.189',
                    timestamp_end: '00:01:14.613',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99594,
                    _id: '67ce9c88ac7e7bbe6c537d6e',
                  },
                  {
                    word: 'tasks.',
                    timestamp_start: '00:01:14.669',
                    timestamp_end: '00:01:15.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98943,
                    _id: '67ce9c88ac7e7bbe6c537d6f',
                  },
                  {
                    word: 'We',
                    timestamp_start: '00:01:15.581',
                    timestamp_end: '00:01:15.829',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99945,
                    _id: '67ce9c88ac7e7bbe6c537d70',
                  },
                  {
                    word: 'could',
                    timestamp_start: '00:01:15.837',
                    timestamp_end: '00:01:15.933',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.67812,
                    _id: '67ce9c88ac7e7bbe6c537d71',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:01:15.949',
                    timestamp_end: '00:01:16.053',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98942,
                    _id: '67ce9c88ac7e7bbe6c537d72',
                  },
                  {
                    word: 'talking',
                    timestamp_start: '00:01:16.069',
                    timestamp_end: '00:01:16.237',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98164,
                    _id: '67ce9c88ac7e7bbe6c537d73',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:01:16.261',
                    timestamp_end: '00:01:16.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99927,
                    _id: '67ce9c88ac7e7bbe6c537d74',
                  },
                ],
                segment_text: 'complex tasks. We could be talking about',
              },
              {
                timestamp_start: '00:01:16.421',
                timestamp_end: '00:01:18.789',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9f',
                words: [
                  {
                    word: 'AI',
                    timestamp_start: '00:01:16.421',
                    timestamp_end: '00:01:16.757',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99331,
                    _id: '67ce9c88ac7e7bbe6c537d75',
                  },
                  {
                    word: 'designing',
                    timestamp_start: '00:01:16.821',
                    timestamp_end: '00:01:17.101',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d76',
                  },
                  {
                    word: 'new',
                    timestamp_start: '00:01:17.133',
                    timestamp_end: '00:01:17.301',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99882,
                    _id: '67ce9c88ac7e7bbe6c537d77',
                  },
                  {
                    word: 'drugs,',
                    timestamp_start: '00:01:17.333',
                    timestamp_end: '00:01:17.965',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d78',
                  },
                  {
                    word: 'optimizing',
                    timestamp_start: '00:01:18.125',
                    timestamp_end: '00:01:18.789',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99392,
                    _id: '67ce9c88ac7e7bbe6c537d79',
                  },
                ],
                segment_text: 'AI designing new drugs, optimizing',
              },
              {
                timestamp_start: '00:01:18.837',
                timestamp_end: '00:01:20.945',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda0',
                words: [
                  {
                    word: 'traffic',
                    timestamp_start: '00:01:18.837',
                    timestamp_end: '00:01:19.141',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99979,
                    _id: '67ce9c88ac7e7bbe6c537d7a',
                  },
                  {
                    word: 'flow',
                    timestamp_start: '00:01:19.173',
                    timestamp_end: '00:01:19.341',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99786,
                    _id: '67ce9c88ac7e7bbe6c537d7b',
                  },
                  {
                    word: 'in',
                    timestamp_start: '00:01:19.373',
                    timestamp_end: '00:01:19.565',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99755,
                    _id: '67ce9c88ac7e7bbe6c537d7c',
                  },
                  {
                    word: 'cities,',
                    timestamp_start: '00:01:19.605',
                    timestamp_end: '00:01:20.137',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99972,
                    _id: '67ce9c88ac7e7bbe6c537d7d',
                  },
                  {
                    word: 'you',
                    timestamp_start: '00:01:20.261',
                    timestamp_end: '00:01:20.497',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98497,
                    _id: '67ce9c88ac7e7bbe6c537d7e',
                  },
                  {
                    word: 'name',
                    timestamp_start: '00:01:20.521',
                    timestamp_end: '00:01:20.633',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99408,
                    _id: '67ce9c88ac7e7bbe6c537d7f',
                  },
                  {
                    word: 'it.',
                    timestamp_start: '00:01:20.649',
                    timestamp_end: '00:01:20.945',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99177,
                    _id: '67ce9c88ac7e7bbe6c537d80',
                  },
                ],
                segment_text: 'traffic flow in cities, you name it.',
              },
              {
                timestamp_start: '00:01:21.025',
                timestamp_end: '00:01:23.177',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda1',
                words: [
                  {
                    word: 'So,',
                    timestamp_start: '00:01:21.025',
                    timestamp_end: '00:01:21.361',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98876,
                    _id: '67ce9c88ac7e7bbe6c537d81',
                  },
                  {
                    word: 'high',
                    timestamp_start: '00:01:21.433',
                    timestamp_end: '00:01:21.665',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9834,
                    _id: '67ce9c88ac7e7bbe6c537d82',
                  },
                  {
                    word: 'stakes',
                    timestamp_start: '00:01:21.705',
                    timestamp_end: '00:01:21.977',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.93155,
                    _id: '67ce9c88ac7e7bbe6c537d83',
                  },
                  {
                    word: 'stuff.',
                    timestamp_start: '00:01:22.041',
                    timestamp_end: '00:01:22.425',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99476,
                    _id: '67ce9c88ac7e7bbe6c537d84',
                  },
                ],
                segment_text: 'So, high stakes stuff.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d7',
            timestamp_start: '00:01:15.581',
            timestamp_end: '00:01:20.945',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:14.189',
                timestamp_end: '00:01:16.397',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9e',
                words: [
                  {
                    word: 'complex',
                    timestamp_start: '00:01:14.189',
                    timestamp_end: '00:01:14.613',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99594,
                    _id: '67ce9c88ac7e7bbe6c537d6e',
                  },
                  {
                    word: 'tasks.',
                    timestamp_start: '00:01:14.669',
                    timestamp_end: '00:01:15.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98943,
                    _id: '67ce9c88ac7e7bbe6c537d6f',
                  },
                  {
                    word: 'We',
                    timestamp_start: '00:01:15.581',
                    timestamp_end: '00:01:15.829',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99945,
                    _id: '67ce9c88ac7e7bbe6c537d70',
                  },
                  {
                    word: 'could',
                    timestamp_start: '00:01:15.837',
                    timestamp_end: '00:01:15.933',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.67812,
                    _id: '67ce9c88ac7e7bbe6c537d71',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:01:15.949',
                    timestamp_end: '00:01:16.053',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98942,
                    _id: '67ce9c88ac7e7bbe6c537d72',
                  },
                  {
                    word: 'talking',
                    timestamp_start: '00:01:16.069',
                    timestamp_end: '00:01:16.237',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98164,
                    _id: '67ce9c88ac7e7bbe6c537d73',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:01:16.261',
                    timestamp_end: '00:01:16.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99927,
                    _id: '67ce9c88ac7e7bbe6c537d74',
                  },
                ],
                segment_text: 'complex tasks. We could be talking about',
              },
              {
                timestamp_start: '00:01:16.421',
                timestamp_end: '00:01:18.789',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9f',
                words: [
                  {
                    word: 'AI',
                    timestamp_start: '00:01:16.421',
                    timestamp_end: '00:01:16.757',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99331,
                    _id: '67ce9c88ac7e7bbe6c537d75',
                  },
                  {
                    word: 'designing',
                    timestamp_start: '00:01:16.821',
                    timestamp_end: '00:01:17.101',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d76',
                  },
                  {
                    word: 'new',
                    timestamp_start: '00:01:17.133',
                    timestamp_end: '00:01:17.301',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99882,
                    _id: '67ce9c88ac7e7bbe6c537d77',
                  },
                  {
                    word: 'drugs,',
                    timestamp_start: '00:01:17.333',
                    timestamp_end: '00:01:17.965',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d78',
                  },
                  {
                    word: 'optimizing',
                    timestamp_start: '00:01:18.125',
                    timestamp_end: '00:01:18.789',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99392,
                    _id: '67ce9c88ac7e7bbe6c537d79',
                  },
                ],
                segment_text: 'AI designing new drugs, optimizing',
              },
              {
                timestamp_start: '00:01:18.837',
                timestamp_end: '00:01:20.945',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda0',
                words: [
                  {
                    word: 'traffic',
                    timestamp_start: '00:01:18.837',
                    timestamp_end: '00:01:19.141',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99979,
                    _id: '67ce9c88ac7e7bbe6c537d7a',
                  },
                  {
                    word: 'flow',
                    timestamp_start: '00:01:19.173',
                    timestamp_end: '00:01:19.341',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99786,
                    _id: '67ce9c88ac7e7bbe6c537d7b',
                  },
                  {
                    word: 'in',
                    timestamp_start: '00:01:19.373',
                    timestamp_end: '00:01:19.565',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99755,
                    _id: '67ce9c88ac7e7bbe6c537d7c',
                  },
                  {
                    word: 'cities,',
                    timestamp_start: '00:01:19.605',
                    timestamp_end: '00:01:20.137',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99972,
                    _id: '67ce9c88ac7e7bbe6c537d7d',
                  },
                  {
                    word: 'you',
                    timestamp_start: '00:01:20.261',
                    timestamp_end: '00:01:20.497',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98497,
                    _id: '67ce9c88ac7e7bbe6c537d7e',
                  },
                  {
                    word: 'name',
                    timestamp_start: '00:01:20.521',
                    timestamp_end: '00:01:20.633',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99408,
                    _id: '67ce9c88ac7e7bbe6c537d7f',
                  },
                  {
                    word: 'it.',
                    timestamp_start: '00:01:20.649',
                    timestamp_end: '00:01:20.945',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99177,
                    _id: '67ce9c88ac7e7bbe6c537d80',
                  },
                ],
                segment_text: 'traffic flow in cities, you name it.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15d9',
            timestamp_start: '00:01:22.505',
            timestamp_end: '00:01:25.601',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:21.025',
                timestamp_end: '00:01:23.177',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda1',
                words: [
                  {
                    word: 'So,',
                    timestamp_start: '00:01:21.025',
                    timestamp_end: '00:01:21.361',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98876,
                    _id: '67ce9c88ac7e7bbe6c537d81',
                  },
                  {
                    word: 'high',
                    timestamp_start: '00:01:21.433',
                    timestamp_end: '00:01:21.665',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9834,
                    _id: '67ce9c88ac7e7bbe6c537d82',
                  },
                  {
                    word: 'stakes',
                    timestamp_start: '00:01:21.705',
                    timestamp_end: '00:01:21.977',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.93155,
                    _id: '67ce9c88ac7e7bbe6c537d83',
                  },
                  {
                    word: 'stuff.',
                    timestamp_start: '00:01:22.041',
                    timestamp_end: '00:01:22.425',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99476,
                    _id: '67ce9c88ac7e7bbe6c537d84',
                  },
                  {
                    word: 'And',
                    timestamp_start: '00:01:22.505',
                    timestamp_end: '00:01:22.721',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97822,
                    _id: '67ce9c88ac7e7bbe6c537d85',
                  },
                  {
                    word: 'speaking',
                    timestamp_start: '00:01:22.753',
                    timestamp_end: '00:01:23.017',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99978,
                    _id: '67ce9c88ac7e7bbe6c537d86',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:01:23.041',
                    timestamp_end: '00:01:23.177',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99924,
                    _id: '67ce9c88ac7e7bbe6c537d87',
                  },
                ],
                segment_text: 'So, high stakes stuff. And speaking of',
              },
              {
                timestamp_start: '00:01:23.201',
                timestamp_end: '00:01:24.513',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda2',
                words: [
                  {
                    word: 'high',
                    timestamp_start: '00:01:23.201',
                    timestamp_end: '00:01:23.361',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97564,
                    _id: '67ce9c88ac7e7bbe6c537d88',
                  },
                  {
                    word: 'stakes,',
                    timestamp_start: '00:01:23.393',
                    timestamp_end: '00:01:23.585',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98782,
                    _id: '67ce9c88ac7e7bbe6c537d89',
                  },
                  {
                    word: 'did',
                    timestamp_start: '00:01:23.625',
                    timestamp_end: '00:01:23.753',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99469,
                    _id: '67ce9c88ac7e7bbe6c537d8a',
                  },
                  {
                    word: 'you',
                    timestamp_start: '00:01:23.769',
                    timestamp_end: '00:01:23.873',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9997,
                    _id: '67ce9c88ac7e7bbe6c537d8b',
                  },
                  {
                    word: 'see',
                    timestamp_start: '00:01:23.889',
                    timestamp_end: '00:01:24.017',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99928,
                    _id: '67ce9c88ac7e7bbe6c537d8c',
                  },
                  {
                    word: 'that',
                    timestamp_start: '00:01:24.041',
                    timestamp_end: '00:01:24.225',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98309,
                    _id: '67ce9c88ac7e7bbe6c537d8d',
                  },
                  {
                    word: 'article',
                    timestamp_start: '00:01:24.265',
                    timestamp_end: '00:01:24.513',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99987,
                    _id: '67ce9c88ac7e7bbe6c537d8e',
                  },
                ],
                segment_text: 'high stakes, did you see that article',
              },
              {
                timestamp_start: '00:01:24.569',
                timestamp_end: '00:01:27.745',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda3',
                words: [
                  {
                    word: 'about',
                    timestamp_start: '00:01:24.569',
                    timestamp_end: '00:01:24.737',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99902,
                    _id: '67ce9c88ac7e7bbe6c537d8f',
                  },
                  {
                    word: 'deavu?',
                    timestamp_start: '00:01:24.761',
                    timestamp_end: '00:01:25.601',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.20979,
                    _id: '67ce9c88ac7e7bbe6c537d90',
                  },
                ],
                segment_text: 'about deavu?',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15da',
            timestamp_start: '00:01:25.753',
            timestamp_end: '00:01:31.137',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:24.569',
                timestamp_end: '00:01:27.745',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda3',
                words: [
                  {
                    word: 'about',
                    timestamp_start: '00:01:24.569',
                    timestamp_end: '00:01:24.737',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99902,
                    _id: '67ce9c88ac7e7bbe6c537d8f',
                  },
                  {
                    word: 'deavu?',
                    timestamp_start: '00:01:24.761',
                    timestamp_end: '00:01:25.601',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.20979,
                    _id: '67ce9c88ac7e7bbe6c537d90',
                  },
                  {
                    word: "They're",
                    timestamp_start: '00:01:25.753',
                    timestamp_end: '00:01:26.145',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.94591,
                    _id: '67ce9c88ac7e7bbe6c537d91',
                  },
                  {
                    word: 'using',
                    timestamp_start: '00:01:26.185',
                    timestamp_end: '00:01:26.409',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99955,
                    _id: '67ce9c88ac7e7bbe6c537d92',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:01:26.457',
                    timestamp_end: '00:01:26.817',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98894,
                    _id: '67ce9c88ac7e7bbe6c537d93',
                  },
                  {
                    word: 'to',
                    timestamp_start: '00:01:26.881',
                    timestamp_end: '00:01:27.201',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99964,
                    _id: '67ce9c88ac7e7bbe6c537d94',
                  },
                  {
                    word: 'analyze',
                    timestamp_start: '00:01:27.273',
                    timestamp_end: '00:01:27.745',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97217,
                    _id: '67ce9c88ac7e7bbe6c537d95',
                  },
                ],
                segment_text: "about deavu? They're using AI to analyze",
              },
              {
                timestamp_start: '00:01:27.825',
                timestamp_end: '00:01:30.321',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda4',
                words: [
                  {
                    word: 'CCTV',
                    timestamp_start: '00:01:27.825',
                    timestamp_end: '00:01:28.489',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99481,
                    _id: '67ce9c88ac7e7bbe6c537d96',
                  },
                  {
                    word: 'footage',
                    timestamp_start: '00:01:28.537',
                    timestamp_end: '00:01:28.889',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99971,
                    _id: '67ce9c88ac7e7bbe6c537d97',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:01:28.937',
                    timestamp_end: '00:01:29.193',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99983,
                    _id: '67ce9c88ac7e7bbe6c537d98',
                  },
                  {
                    word: 'actually',
                    timestamp_start: '00:01:29.249',
                    timestamp_end: '00:01:29.465',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99883,
                    _id: '67ce9c88ac7e7bbe6c537d99',
                  },
                  {
                    word: 'predict',
                    timestamp_start: '00:01:29.505',
                    timestamp_end: '00:01:29.873',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9993,
                    _id: '67ce9c88ac7e7bbe6c537d9a',
                  },
                  {
                    word: 'crimes',
                    timestamp_start: '00:01:29.929',
                    timestamp_end: '00:01:30.321',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99736,
                    _id: '67ce9c88ac7e7bbe6c537d9b',
                  },
                ],
                segment_text: 'CCTV footage and actually predict crimes',
              },
              {
                timestamp_start: '00:01:30.393',
                timestamp_end: '00:01:31.137',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda5',
                words: [
                  {
                    word: 'before',
                    timestamp_start: '00:01:30.393',
                    timestamp_end: '00:01:30.601',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99987,
                    _id: '67ce9c88ac7e7bbe6c537d9c',
                  },
                  {
                    word: 'they',
                    timestamp_start: '00:01:30.633',
                    timestamp_end: '00:01:30.753',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99913,
                    _id: '67ce9c88ac7e7bbe6c537d9d',
                  },
                  {
                    word: 'happen.',
                    timestamp_start: '00:01:30.769',
                    timestamp_end: '00:01:31.137',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99747,
                    _id: '67ce9c88ac7e7bbe6c537d9e',
                  },
                ],
                segment_text: 'before they happen.',
              },
            ],
          },
        ],
      },
      {
        _id: '67ce9647dc45e3fda27decb2',
        timestamp_start: '00:01:31.241',
        timestamp_end: '00:02:05.639',
        version: 0,
        sentences: [
          {
            _id: '67d7a9141f6692c4fb5d15d8',
            timestamp_start: '00:01:121.025',
            timestamp_end: '00:01:22.425',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:12.197',
                timestamp_end: '00:01:14.133',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9d',
                words: [
                  {
                    word: 'future',
                    timestamp_start: '00:01:12.197',
                    timestamp_end: '00:01:12.381',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99885,
                    _id: '67ce9c88ac7e7bbe6c537d67',
                  },
                  {
                    word: 'where',
                    timestamp_start: '00:01:12.413',
                    timestamp_end: '00:01:12.581',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99891,
                    _id: '67ce9c88ac7e7bbe6c537d68',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:01:12.613',
                    timestamp_end: '00:01:12.925',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98554,
                    _id: '67ce9c88ac7e7bbe6c537d69',
                  },
                  {
                    word: 'can',
                    timestamp_start: '00:01:12.965',
                    timestamp_end: '00:01:13.117',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9988,
                    _id: '67ce9c88ac7e7bbe6c537d6a',
                  },
                  {
                    word: 'handle',
                    timestamp_start: '00:01:13.141',
                    timestamp_end: '00:01:13.421',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9998,
                    _id: '67ce9c88ac7e7bbe6c537d6b',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:01:13.453',
                    timestamp_end: '00:01:13.645',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99951,
                    _id: '67ce9c88ac7e7bbe6c537d6c',
                  },
                  {
                    word: 'seriously',
                    timestamp_start: '00:01:13.685',
                    timestamp_end: '00:01:14.133',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99853,
                    _id: '67ce9c88ac7e7bbe6c537d6d',
                  },
                ],
                segment_text: 'future where AI can handle some seriously',
              },
              {
                timestamp_start: '00:01:14.189',
                timestamp_end: '00:01:16.397',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9e',
                words: [
                  {
                    word: 'complex',
                    timestamp_start: '00:01:14.189',
                    timestamp_end: '00:01:14.613',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99594,
                    _id: '67ce9c88ac7e7bbe6c537d6e',
                  },
                  {
                    word: 'tasks.',
                    timestamp_start: '00:01:14.669',
                    timestamp_end: '00:01:15.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98943,
                    _id: '67ce9c88ac7e7bbe6c537d6f',
                  },
                  {
                    word: 'We',
                    timestamp_start: '00:01:15.581',
                    timestamp_end: '00:01:15.829',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99945,
                    _id: '67ce9c88ac7e7bbe6c537d70',
                  },
                  {
                    word: 'could',
                    timestamp_start: '00:01:15.837',
                    timestamp_end: '00:01:15.933',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.67812,
                    _id: '67ce9c88ac7e7bbe6c537d71',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:01:15.949',
                    timestamp_end: '00:01:16.053',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98942,
                    _id: '67ce9c88ac7e7bbe6c537d72',
                  },
                  {
                    word: 'talking',
                    timestamp_start: '00:01:16.069',
                    timestamp_end: '00:01:16.237',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98164,
                    _id: '67ce9c88ac7e7bbe6c537d73',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:01:16.261',
                    timestamp_end: '00:01:16.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99927,
                    _id: '67ce9c88ac7e7bbe6c537d74',
                  },
                ],
                segment_text: 'complex tasks. We could be talking about',
              },
              {
                timestamp_start: '00:01:16.421',
                timestamp_end: '00:01:18.789',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9f',
                words: [
                  {
                    word: 'AI',
                    timestamp_start: '00:01:16.421',
                    timestamp_end: '00:01:16.757',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99331,
                    _id: '67ce9c88ac7e7bbe6c537d75',
                  },
                  {
                    word: 'designing',
                    timestamp_start: '00:01:16.821',
                    timestamp_end: '00:01:17.101',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d76',
                  },
                  {
                    word: 'new',
                    timestamp_start: '00:01:17.133',
                    timestamp_end: '00:01:17.301',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99882,
                    _id: '67ce9c88ac7e7bbe6c537d77',
                  },
                  {
                    word: 'drugs,',
                    timestamp_start: '00:01:17.333',
                    timestamp_end: '00:01:17.965',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d78',
                  },
                  {
                    word: 'optimizing',
                    timestamp_start: '00:01:18.125',
                    timestamp_end: '00:01:18.789',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99392,
                    _id: '67ce9c88ac7e7bbe6c537d79',
                  },
                ],
                segment_text: 'AI designing new drugs, optimizing',
              },
              {
                timestamp_start: '00:01:18.837',
                timestamp_end: '00:01:20.945',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda0',
                words: [
                  {
                    word: 'traffic',
                    timestamp_start: '00:01:18.837',
                    timestamp_end: '00:01:19.141',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99979,
                    _id: '67ce9c88ac7e7bbe6c537d7a',
                  },
                  {
                    word: 'flow',
                    timestamp_start: '00:01:19.173',
                    timestamp_end: '00:01:19.341',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99786,
                    _id: '67ce9c88ac7e7bbe6c537d7b',
                  },
                  {
                    word: 'in',
                    timestamp_start: '00:01:19.373',
                    timestamp_end: '00:01:19.565',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99755,
                    _id: '67ce9c88ac7e7bbe6c537d7c',
                  },
                  {
                    word: 'cities,',
                    timestamp_start: '00:01:19.605',
                    timestamp_end: '00:01:20.137',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99972,
                    _id: '67ce9c88ac7e7bbe6c537d7d',
                  },
                  {
                    word: 'you',
                    timestamp_start: '00:01:20.261',
                    timestamp_end: '00:01:20.497',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98497,
                    _id: '67ce9c88ac7e7bbe6c537d7e',
                  },
                  {
                    word: 'name',
                    timestamp_start: '00:01:20.521',
                    timestamp_end: '00:01:20.633',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99408,
                    _id: '67ce9c88ac7e7bbe6c537d7f',
                  },
                  {
                    word: 'it.',
                    timestamp_start: '00:01:20.649',
                    timestamp_end: '00:01:20.945',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99177,
                    _id: '67ce9c88ac7e7bbe6c537d80',
                  },
                ],
                segment_text: 'traffic flow in cities, you name it.',
              },
              {
                timestamp_start: '00:01:21.025',
                timestamp_end: '00:01:23.177',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda1',
                words: [
                  {
                    word: 'So,',
                    timestamp_start: '00:01:21.025',
                    timestamp_end: '00:01:21.361',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98876,
                    _id: '67ce9c88ac7e7bbe6c537d81',
                  },
                  {
                    word: 'high',
                    timestamp_start: '00:01:21.433',
                    timestamp_end: '00:01:21.665',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9834,
                    _id: '67ce9c88ac7e7bbe6c537d82',
                  },
                  {
                    word: 'stakes',
                    timestamp_start: '00:01:21.705',
                    timestamp_end: '00:01:21.977',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.93155,
                    _id: '67ce9c88ac7e7bbe6c537d83',
                  },
                  {
                    word: 'stuff.',
                    timestamp_start: '00:01:22.041',
                    timestamp_end: '00:01:22.425',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99476,
                    _id: '67ce9c88ac7e7bbe6c537d84',
                  },
                ],
                segment_text: 'So, high stakes stuff.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15db',
            timestamp_start: '00:01:31.241',
            timestamp_end: '00:01:33.289',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:31.241',
                timestamp_end: '00:01:33.289',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda6',
                words: [
                  {
                    word: 'Yeah,',
                    timestamp_start: '00:01:31.241',
                    timestamp_end: '00:01:31.497',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.93413,
                    _id: '67ce9c88ac7e7bbe6c537d9f',
                  },
                  {
                    word: 'Dihu',
                    timestamp_start: '00:01:31.521',
                    timestamp_end: '00:01:32.001',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.25253,
                    _id: '67ce9c88ac7e7bbe6c537da0',
                  },
                  {
                    word: 'definitely',
                    timestamp_start: '00:01:32.033',
                    timestamp_end: '00:01:32.361',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.67764,
                    _id: '67ce9c88ac7e7bbe6c537da1',
                  },
                  {
                    word: 'caught',
                    timestamp_start: '00:01:32.393',
                    timestamp_end: '00:01:32.617',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99614,
                    _id: '67ce9c88ac7e7bbe6c537da2',
                  },
                  {
                    word: 'my',
                    timestamp_start: '00:01:32.641',
                    timestamp_end: '00:01:32.801',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99848,
                    _id: '67ce9c88ac7e7bbe6c537da3',
                  },
                  {
                    word: 'eye.',
                    timestamp_start: '00:01:32.833',
                    timestamp_end: '00:01:33.289',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9907,
                    _id: '67ce9c88ac7e7bbe6c537da4',
                  },
                ],
                segment_text: 'Yeah, Dihu definitely caught my eye.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15dc',
            timestamp_start: '00:01:33.417',
            timestamp_end: '00:01:36.057',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:33.417',
                timestamp_end: '00:01:36.057',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda7',
                words: [
                  {
                    word: "It's",
                    timestamp_start: '00:01:33.417',
                    timestamp_end: '00:01:33.673',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.95974,
                    _id: '67ce9c88ac7e7bbe6c537da5',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:01:33.689',
                    timestamp_end: '00:01:33.817',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99881,
                    _id: '67ce9c88ac7e7bbe6c537da6',
                  },
                  {
                    word: 'fascinating',
                    timestamp_start: '00:01:33.841',
                    timestamp_end: '00:01:34.433',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.96331,
                    _id: '67ce9c88ac7e7bbe6c537da7',
                  },
                  {
                    word: 'but',
                    timestamp_start: '00:01:34.489',
                    timestamp_end: '00:01:34.729',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99908,
                    _id: '67ce9c88ac7e7bbe6c537da8',
                  },
                  {
                    word: 'tricky',
                    timestamp_start: '00:01:34.777',
                    timestamp_end: '00:01:35.081',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99923,
                    _id: '67ce9c88ac7e7bbe6c537da9',
                  },
                  {
                    word: 'use',
                    timestamp_start: '00:01:35.113',
                    timestamp_end: '00:01:35.281',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99895,
                    _id: '67ce9c88ac7e7bbe6c537daa',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:01:35.313',
                    timestamp_end: '00:01:35.457',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99911,
                    _id: '67ce9c88ac7e7bbe6c537dab',
                  },
                  {
                    word: 'AI.',
                    timestamp_start: '00:01:35.481',
                    timestamp_end: '00:01:36.057',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98413,
                    _id: '67ce9c88ac7e7bbe6c537dac',
                  },
                ],
                segment_text: "It's a fascinating but tricky use of AI.",
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15dd',
            timestamp_start: '00:01:36.201',
            timestamp_end: '00:01:42.633',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:36.201',
                timestamp_end: '00:01:38.121',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda8',
                words: [
                  {
                    word: 'Basically,',
                    timestamp_start: '00:01:36.201',
                    timestamp_end: '00:01:36.585',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99809,
                    _id: '67ce9c88ac7e7bbe6c537dad',
                  },
                  {
                    word: "they're",
                    timestamp_start: '00:01:36.625',
                    timestamp_end: '00:01:36.857',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.91186,
                    _id: '67ce9c88ac7e7bbe6c537dae',
                  },
                  {
                    word: 'combining',
                    timestamp_start: '00:01:36.881',
                    timestamp_end: '00:01:37.409',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99907,
                    _id: '67ce9c88ac7e7bbe6c537daf',
                  },
                  {
                    word: 'live',
                    timestamp_start: '00:01:37.497',
                    timestamp_end: '00:01:37.841',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99935,
                    _id: '67ce9c88ac7e7bbe6c537db0',
                  },
                  {
                    word: 'video',
                    timestamp_start: '00:01:37.913',
                    timestamp_end: '00:01:38.121',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99959,
                    _id: '67ce9c88ac7e7bbe6c537db1',
                  },
                ],
                segment_text: "Basically, they're combining live video",
              },
              {
                timestamp_start: '00:01:38.153',
                timestamp_end: '00:01:40.241',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda9',
                words: [
                  {
                    word: 'feeds',
                    timestamp_start: '00:01:38.153',
                    timestamp_end: '00:01:38.409',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98056,
                    _id: '67ce9c88ac7e7bbe6c537db2',
                  },
                  {
                    word: 'with',
                    timestamp_start: '00:01:38.457',
                    timestamp_end: '00:01:38.617',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99988,
                    _id: '67ce9c88ac7e7bbe6c537db3',
                  },
                  {
                    word: 'historical',
                    timestamp_start: '00:01:38.641',
                    timestamp_end: '00:01:39.113',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99884,
                    _id: '67ce9c88ac7e7bbe6c537db4',
                  },
                  {
                    word: 'crime',
                    timestamp_start: '00:01:39.169',
                    timestamp_end: '00:01:39.433',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99973,
                    _id: '67ce9c88ac7e7bbe6c537db5',
                  },
                  {
                    word: 'data',
                    timestamp_start: '00:01:39.489',
                    timestamp_end: '00:01:39.897',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99938,
                    _id: '67ce9c88ac7e7bbe6c537db6',
                  },
                  {
                    word: 'to',
                    timestamp_start: '00:01:40.001',
                    timestamp_end: '00:01:40.241',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99966,
                    _id: '67ce9c88ac7e7bbe6c537db7',
                  },
                ],
                segment_text: 'feeds with historical crime data to',
              },
              {
                timestamp_start: '00:01:40.273',
                timestamp_end: '00:01:42.633',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdaa',
                words: [
                  {
                    word: 'identify',
                    timestamp_start: '00:01:40.273',
                    timestamp_end: '00:01:40.649',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99959,
                    _id: '67ce9c88ac7e7bbe6c537db8',
                  },
                  {
                    word: 'patterns',
                    timestamp_start: '00:01:40.697',
                    timestamp_end: '00:01:41.041',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99622,
                    _id: '67ce9c88ac7e7bbe6c537db9',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:01:41.073',
                    timestamp_end: '00:01:41.265',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99023,
                    _id: '67ce9c88ac7e7bbe6c537dba',
                  },
                  {
                    word: 'flag',
                    timestamp_start: '00:01:41.305',
                    timestamp_end: '00:01:41.553',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99898,
                    _id: '67ce9c88ac7e7bbe6c537dbb',
                  },
                  {
                    word: 'potential',
                    timestamp_start: '00:01:41.609',
                    timestamp_end: '00:01:42.025',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99941,
                    _id: '67ce9c88ac7e7bbe6c537dbc',
                  },
                  {
                    word: 'risks.',
                    timestamp_start: '00:01:42.065',
                    timestamp_end: '00:01:42.633',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99526,
                    _id: '67ce9c88ac7e7bbe6c537dbd',
                  },
                ],
                segment_text: 'identify patterns and flag potential risks.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15de',
            timestamp_start: '00:01:42.769',
            timestamp_end: '00:01:44.121',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:42.769',
                timestamp_end: '00:01:45.281',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdab',
                words: [
                  {
                    word: '82.8%',
                    timestamp_start: '00:01:42.769',
                    timestamp_end: '00:01:44.121',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9932,
                    _id: '67ce9c88ac7e7bbe6c537dbe',
                  },
                ],
                segment_text: '82.8%',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15df',
            timestamp_start: '00:01:44.193',
            timestamp_end: '00:01:44.697',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:42.769',
                timestamp_end: '00:01:45.281',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdab',
                words: [
                  {
                    word: '82.8%',
                    timestamp_start: '00:01:42.769',
                    timestamp_end: '00:01:44.121',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9932,
                    _id: '67ce9c88ac7e7bbe6c537dbe',
                  },
                  {
                    word: 'accuracy.',
                    timestamp_start: '00:01:44.193',
                    timestamp_end: '00:01:44.697',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99905,
                    _id: '67ce9c88ac7e7bbe6c537dbf',
                  },
                ],
                segment_text: '82.8% accuracy.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e0',
            timestamp_start: '00:01:44.761',
            timestamp_end: '00:01:45.769',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:42.769',
                timestamp_end: '00:01:45.281',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdab',
                words: [
                  {
                    word: '82.8%',
                    timestamp_start: '00:01:42.769',
                    timestamp_end: '00:01:44.121',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9932,
                    _id: '67ce9c88ac7e7bbe6c537dbe',
                  },
                  {
                    word: 'accuracy.',
                    timestamp_start: '00:01:44.193',
                    timestamp_end: '00:01:44.697',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99905,
                    _id: '67ce9c88ac7e7bbe6c537dbf',
                  },
                  {
                    word: "That's",
                    timestamp_start: '00:01:44.761',
                    timestamp_end: '00:01:44.953',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97755,
                    _id: '67ce9c88ac7e7bbe6c537dc0',
                  },
                  {
                    word: 'what',
                    timestamp_start: '00:01:44.969',
                    timestamp_end: '00:01:45.073',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99952,
                    _id: '67ce9c88ac7e7bbe6c537dc1',
                  },
                  {
                    word: "they're",
                    timestamp_start: '00:01:45.089',
                    timestamp_end: '00:01:45.281',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96925,
                    _id: '67ce9c88ac7e7bbe6c537dc2',
                  },
                ],
                segment_text: "82.8% accuracy. That's what they're",
              },
              {
                timestamp_start: '00:01:45.313',
                timestamp_end: '00:01:46.993',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdac',
                words: [
                  {
                    word: 'claiming.',
                    timestamp_start: '00:01:45.313',
                    timestamp_end: '00:01:45.769',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99446,
                    _id: '67ce9c88ac7e7bbe6c537dc3',
                  },
                ],
                segment_text: 'claiming.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e1',
            timestamp_start: '00:01:45.857',
            timestamp_end: '00:01:48.489',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:45.313',
                timestamp_end: '00:01:46.993',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdac',
                words: [
                  {
                    word: 'claiming.',
                    timestamp_start: '00:01:45.313',
                    timestamp_end: '00:01:45.769',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99446,
                    _id: '67ce9c88ac7e7bbe6c537dc3',
                  },
                  {
                    word: 'Part',
                    timestamp_start: '00:01:45.857',
                    timestamp_end: '00:01:46.057',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99894,
                    _id: '67ce9c88ac7e7bbe6c537dc4',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:01:46.081',
                    timestamp_end: '00:01:46.169',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99712,
                    _id: '67ce9c88ac7e7bbe6c537dc5',
                  },
                  {
                    word: 'me',
                    timestamp_start: '00:01:46.177',
                    timestamp_end: '00:01:46.273',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99465,
                    _id: '67ce9c88ac7e7bbe6c537dc6',
                  },
                  {
                    word: 'is',
                    timestamp_start: '00:01:46.289',
                    timestamp_end: '00:01:46.393',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98865,
                    _id: '67ce9c88ac7e7bbe6c537dc7',
                  },
                  {
                    word: 'like,',
                    timestamp_start: '00:01:46.409',
                    timestamp_end: '00:01:46.561',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99018,
                    _id: '67ce9c88ac7e7bbe6c537dc8',
                  },
                  {
                    word: 'wow,',
                    timestamp_start: '00:01:46.593',
                    timestamp_end: '00:01:46.809',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9978,
                    _id: '67ce9c88ac7e7bbe6c537dc9',
                  },
                  {
                    word: 'that',
                    timestamp_start: '00:01:46.857',
                    timestamp_end: '00:01:46.993',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99883,
                    _id: '67ce9c88ac7e7bbe6c537dca',
                  },
                ],
                segment_text: 'claiming. Part of me is like, wow, that',
              },
              {
                timestamp_start: '00:01:47.009',
                timestamp_end: '00:01:48.817',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdad',
                words: [
                  {
                    word: 'could',
                    timestamp_start: '00:01:47.009',
                    timestamp_end: '00:01:47.137',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95304,
                    _id: '67ce9c88ac7e7bbe6c537dcb',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:01:47.161',
                    timestamp_end: '00:01:47.297',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99942,
                    _id: '67ce9c88ac7e7bbe6c537dcc',
                  },
                  {
                    word: 'huge',
                    timestamp_start: '00:01:47.321',
                    timestamp_end: '00:01:47.569',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98657,
                    _id: '67ce9c88ac7e7bbe6c537dcd',
                  },
                  {
                    word: 'for',
                    timestamp_start: '00:01:47.617',
                    timestamp_end: '00:01:47.873',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99967,
                    _id: '67ce9c88ac7e7bbe6c537dce',
                  },
                  {
                    word: 'public',
                    timestamp_start: '00:01:47.929',
                    timestamp_end: '00:01:48.097',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99992,
                    _id: '67ce9c88ac7e7bbe6c537dcf',
                  },
                  {
                    word: 'safety.',
                    timestamp_start: '00:01:48.121',
                    timestamp_end: '00:01:48.489',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    _id: '67ce9c88ac7e7bbe6c537dd0',
                  },
                ],
                segment_text: 'could be huge for public safety.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e2',
            timestamp_start: '00:01:48.537',
            timestamp_end: '00:01:49.569',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:47.009',
                timestamp_end: '00:01:48.817',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdad',
                words: [
                  {
                    word: 'could',
                    timestamp_start: '00:01:47.009',
                    timestamp_end: '00:01:47.137',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95304,
                    _id: '67ce9c88ac7e7bbe6c537dcb',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:01:47.161',
                    timestamp_end: '00:01:47.297',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99942,
                    _id: '67ce9c88ac7e7bbe6c537dcc',
                  },
                  {
                    word: 'huge',
                    timestamp_start: '00:01:47.321',
                    timestamp_end: '00:01:47.569',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98657,
                    _id: '67ce9c88ac7e7bbe6c537dcd',
                  },
                  {
                    word: 'for',
                    timestamp_start: '00:01:47.617',
                    timestamp_end: '00:01:47.873',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99967,
                    _id: '67ce9c88ac7e7bbe6c537dce',
                  },
                  {
                    word: 'public',
                    timestamp_start: '00:01:47.929',
                    timestamp_end: '00:01:48.097',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99992,
                    _id: '67ce9c88ac7e7bbe6c537dcf',
                  },
                  {
                    word: 'safety.',
                    timestamp_start: '00:01:48.121',
                    timestamp_end: '00:01:48.489',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    _id: '67ce9c88ac7e7bbe6c537dd0',
                  },
                  {
                    word: 'But',
                    timestamp_start: '00:01:48.537',
                    timestamp_end: '00:01:48.673',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99678,
                    _id: '67ce9c88ac7e7bbe6c537dd1',
                  },
                  {
                    word: 'then',
                    timestamp_start: '00:01:48.689',
                    timestamp_end: '00:01:48.817',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99757,
                    _id: '67ce9c88ac7e7bbe6c537dd2',
                  },
                ],
                segment_text: 'could be huge for public safety. But then',
              },
              {
                timestamp_start: '00:01:48.841',
                timestamp_end: '00:01:49.569',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdae',
                words: [
                  {
                    word: "there's",
                    timestamp_start: '00:01:48.841',
                    timestamp_end: '00:01:49.017',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97737,
                    _id: '67ce9c88ac7e7bbe6c537dd3',
                  },
                  {
                    word: 'that',
                    timestamp_start: '00:01:49.041',
                    timestamp_end: '00:01:49.201',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99704,
                    _id: '67ce9c88ac7e7bbe6c537dd4',
                  },
                  {
                    word: 'other',
                    timestamp_start: '00:01:49.233',
                    timestamp_end: '00:01:49.353',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99916,
                    _id: '67ce9c88ac7e7bbe6c537dd5',
                  },
                  {
                    word: 'part.',
                    timestamp_start: '00:01:49.369',
                    timestamp_end: '00:01:49.569',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98517,
                    _id: '67ce9c88ac7e7bbe6c537dd6',
                  },
                ],
                segment_text: "there's that other part.",
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e3',
            timestamp_start: '00:01:49.617',
            timestamp_end: '00:01:50.985',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:49.617',
                timestamp_end: '00:01:50.985',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdaf',
                words: [
                  {
                    word: 'The',
                    timestamp_start: '00:01:49.617',
                    timestamp_end: '00:01:49.753',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.45895,
                    _id: '67ce9c88ac7e7bbe6c537dd7',
                  },
                  {
                    word: 'minority',
                    timestamp_start: '00:01:49.769',
                    timestamp_end: '00:01:50.241',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98982,
                    _id: '67ce9c88ac7e7bbe6c537dd8',
                  },
                  {
                    word: 'report',
                    timestamp_start: '00:01:50.313',
                    timestamp_end: '00:01:50.569',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99304,
                    _id: '67ce9c88ac7e7bbe6c537dd9',
                  },
                  {
                    word: 'aspect.',
                    timestamp_start: '00:01:50.617',
                    timestamp_end: '00:01:50.985',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.88648,
                    _id: '67ce9c88ac7e7bbe6c537dda',
                  },
                ],
                segment_text: 'The minority report aspect.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e4',
            timestamp_start: '00:01:51.025',
            timestamp_end: '00:01:51.729',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:51.025',
                timestamp_end: '00:01:53.247',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb0',
                words: [
                  {
                    word: 'Right,',
                    timestamp_start: '00:01:51.025',
                    timestamp_end: '00:01:51.297',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97359,
                    _id: '67ce9c88ac7e7bbe6c537ddb',
                  },
                  {
                    word: 'Exactly.',
                    timestamp_start: '00:01:51.361',
                    timestamp_end: '00:01:51.729',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98274,
                    _id: '67ce9c88ac7e7bbe6c537ddc',
                  },
                ],
                segment_text: 'Right, Exactly.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e5',
            timestamp_start: '00:01:51.777',
            timestamp_end: '00:01:54.871',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:51.025',
                timestamp_end: '00:01:53.247',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb0',
                words: [
                  {
                    word: 'Right,',
                    timestamp_start: '00:01:51.025',
                    timestamp_end: '00:01:51.297',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97359,
                    _id: '67ce9c88ac7e7bbe6c537ddb',
                  },
                  {
                    word: 'Exactly.',
                    timestamp_start: '00:01:51.361',
                    timestamp_end: '00:01:51.729',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98274,
                    _id: '67ce9c88ac7e7bbe6c537ddc',
                  },
                  {
                    word: 'Does',
                    timestamp_start: '00:01:51.777',
                    timestamp_end: '00:01:51.889',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.69982,
                    _id: '67ce9c88ac7e7bbe6c537ddd',
                  },
                  {
                    word: 'it',
                    timestamp_start: '00:01:51.897',
                    timestamp_end: '00:01:52.251',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.60387,
                    _id: '67ce9c88ac7e7bbe6c537dde',
                  },
                  {
                    word: 'stop',
                    timestamp_start: '00:01:52.353',
                    timestamp_end: '00:01:52.639',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99662,
                    _id: '67ce9c88ac7e7bbe6c537ddf',
                  },
                  {
                    word: 'crime',
                    timestamp_start: '00:01:52.687',
                    timestamp_end: '00:01:52.991',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99102,
                    _id: '67ce9c88ac7e7bbe6c537de0',
                  },
                  {
                    word: 'or',
                    timestamp_start: '00:01:53.063',
                    timestamp_end: '00:01:53.247',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99947,
                    _id: '67ce9c88ac7e7bbe6c537de1',
                  },
                ],
                segment_text: 'Right, Exactly. Does it stop crime or',
              },
              {
                timestamp_start: '00:01:53.271',
                timestamp_end: '00:01:55.279',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb1',
                words: [
                  {
                    word: 'just',
                    timestamp_start: '00:01:53.271',
                    timestamp_end: '00:01:53.599',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99829,
                    _id: '67ce9c88ac7e7bbe6c537de2',
                  },
                  {
                    word: 'shift',
                    timestamp_start: '00:01:53.687',
                    timestamp_end: '00:01:53.959',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99915,
                    _id: '67ce9c88ac7e7bbe6c537de3',
                  },
                  {
                    word: 'who',
                    timestamp_start: '00:01:54.007',
                    timestamp_end: '00:01:54.191',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99775,
                    _id: '67ce9c88ac7e7bbe6c537de4',
                  },
                  {
                    word: 'gets',
                    timestamp_start: '00:01:54.223',
                    timestamp_end: '00:01:54.455',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99878,
                    _id: '67ce9c88ac7e7bbe6c537de5',
                  },
                  {
                    word: 'targeted?',
                    timestamp_start: '00:01:54.495',
                    timestamp_end: '00:01:54.871',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99732,
                    _id: '67ce9c88ac7e7bbe6c537de6',
                  },
                ],
                segment_text: 'just shift who gets targeted?',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e6',
            timestamp_start: '00:01:54.903',
            timestamp_end: '00:01:56.415',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:53.271',
                timestamp_end: '00:01:55.279',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb1',
                words: [
                  {
                    word: 'just',
                    timestamp_start: '00:01:53.271',
                    timestamp_end: '00:01:53.599',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99829,
                    _id: '67ce9c88ac7e7bbe6c537de2',
                  },
                  {
                    word: 'shift',
                    timestamp_start: '00:01:53.687',
                    timestamp_end: '00:01:53.959',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99915,
                    _id: '67ce9c88ac7e7bbe6c537de3',
                  },
                  {
                    word: 'who',
                    timestamp_start: '00:01:54.007',
                    timestamp_end: '00:01:54.191',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99775,
                    _id: '67ce9c88ac7e7bbe6c537de4',
                  },
                  {
                    word: 'gets',
                    timestamp_start: '00:01:54.223',
                    timestamp_end: '00:01:54.455',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99878,
                    _id: '67ce9c88ac7e7bbe6c537de5',
                  },
                  {
                    word: 'targeted?',
                    timestamp_start: '00:01:54.495',
                    timestamp_end: '00:01:54.871',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99732,
                    _id: '67ce9c88ac7e7bbe6c537de6',
                  },
                  {
                    word: 'We',
                    timestamp_start: '00:01:54.903',
                    timestamp_end: '00:01:55.047',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99917,
                    _id: '67ce9c88ac7e7bbe6c537de7',
                  },
                  {
                    word: 'got',
                    timestamp_start: '00:01:55.071',
                    timestamp_end: '00:01:55.183',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99762,
                    _id: '67ce9c88ac7e7bbe6c537de8',
                  },
                  {
                    word: 'to',
                    timestamp_start: '00:01:55.199',
                    timestamp_end: '00:01:55.279',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.75965,
                    _id: '67ce9c88ac7e7bbe6c537de9',
                  },
                ],
                segment_text: 'just shift who gets targeted? We got to',
              },
              {
                timestamp_start: '00:01:55.287',
                timestamp_end: '00:01:56.415',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb2',
                words: [
                  {
                    word: 'be',
                    timestamp_start: '00:01:55.287',
                    timestamp_end: '00:01:55.407',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99965,
                    _id: '67ce9c88ac7e7bbe6c537dea',
                  },
                  {
                    word: 'careful',
                    timestamp_start: '00:01:55.431',
                    timestamp_end: '00:01:55.711',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99978,
                    _id: '67ce9c88ac7e7bbe6c537deb',
                  },
                  {
                    word: 'with',
                    timestamp_start: '00:01:55.743',
                    timestamp_end: '00:01:55.863',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99701,
                    _id: '67ce9c88ac7e7bbe6c537dec',
                  },
                  {
                    word: 'this',
                    timestamp_start: '00:01:55.879',
                    timestamp_end: '00:01:56.031',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99853,
                    _id: '67ce9c88ac7e7bbe6c537ded',
                  },
                  {
                    word: 'stuff.',
                    timestamp_start: '00:01:56.063',
                    timestamp_end: '00:01:56.415',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99284,
                    _id: '67ce9c88ac7e7bbe6c537dee',
                  },
                ],
                segment_text: 'be careful with this stuff.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e7',
            timestamp_start: '00:01:56.495',
            timestamp_end: '00:01:57.239',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:56.495',
                timestamp_end: '00:01:58.479',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb3',
                words: [
                  {
                    word: 'Could',
                    timestamp_start: '00:01:56.495',
                    timestamp_end: '00:01:56.759',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99263,
                    _id: '67ce9c88ac7e7bbe6c537def',
                  },
                  {
                    word: 'agree',
                    timestamp_start: '00:01:56.807',
                    timestamp_end: '00:01:56.991',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99941,
                    _id: '67ce9c88ac7e7bbe6c537df0',
                  },
                  {
                    word: 'more.',
                    timestamp_start: '00:01:57.023',
                    timestamp_end: '00:01:57.239',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99785,
                    _id: '67ce9c88ac7e7bbe6c537df1',
                  },
                ],
                segment_text: 'Could agree more.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e8',
            timestamp_start: '00:01:57.287',
            timestamp_end: '00:02:02.015',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:56.495',
                timestamp_end: '00:01:58.479',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb3',
                words: [
                  {
                    word: 'Could',
                    timestamp_start: '00:01:56.495',
                    timestamp_end: '00:01:56.759',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99263,
                    _id: '67ce9c88ac7e7bbe6c537def',
                  },
                  {
                    word: 'agree',
                    timestamp_start: '00:01:56.807',
                    timestamp_end: '00:01:56.991',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99941,
                    _id: '67ce9c88ac7e7bbe6c537df0',
                  },
                  {
                    word: 'more.',
                    timestamp_start: '00:01:57.023',
                    timestamp_end: '00:01:57.239',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99785,
                    _id: '67ce9c88ac7e7bbe6c537df1',
                  },
                  {
                    word: "It's",
                    timestamp_start: '00:01:57.287',
                    timestamp_end: '00:01:57.487',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98973,
                    _id: '67ce9c88ac7e7bbe6c537df2',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:01:57.511',
                    timestamp_end: '00:01:57.647',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99966,
                    _id: '67ce9c88ac7e7bbe6c537df3',
                  },
                  {
                    word: 'powerful',
                    timestamp_start: '00:01:57.671',
                    timestamp_end: '00:01:58.079',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99986,
                    _id: '67ce9c88ac7e7bbe6c537df4',
                  },
                  {
                    word: 'tool,',
                    timestamp_start: '00:01:58.127',
                    timestamp_end: '00:01:58.479',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99992,
                    _id: '67ce9c88ac7e7bbe6c537df5',
                  },
                ],
                segment_text: "Could agree more. It's a powerful tool,",
              },
              {
                timestamp_start: '00:01:58.567',
                timestamp_end: '00:02:00.783',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb4',
                words: [
                  {
                    word: 'but',
                    timestamp_start: '00:01:58.567',
                    timestamp_end: '00:01:58.791',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99932,
                    _id: '67ce9c88ac7e7bbe6c537df6',
                  },
                  {
                    word: 'any',
                    timestamp_start: '00:01:58.823',
                    timestamp_end: '00:01:59.183',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99975,
                    _id: '67ce9c88ac7e7bbe6c537df7',
                  },
                  {
                    word: 'technology',
                    timestamp_start: '00:01:59.279',
                    timestamp_end: '00:01:59.559',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99984,
                    _id: '67ce9c88ac7e7bbe6c537df8',
                  },
                  {
                    word: 'that',
                    timestamp_start: '00:01:59.607',
                    timestamp_end: '00:01:59.791',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99934,
                    _id: '67ce9c88ac7e7bbe6c537df9',
                  },
                  {
                    word: 'powerful',
                    timestamp_start: '00:01:59.823',
                    timestamp_end: '00:02:00.223',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99904,
                    _id: '67ce9c88ac7e7bbe6c537dfa',
                  },
                  {
                    word: 'raises',
                    timestamp_start: '00:02:00.279',
                    timestamp_end: '00:02:00.783',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9998,
                    _id: '67ce9c88ac7e7bbe6c537dfb',
                  },
                ],
                segment_text: 'but any technology that powerful raises',
              },
              {
                timestamp_start: '00:02:00.919',
                timestamp_end: '00:02:03.695',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb5',
                words: [
                  {
                    word: 'ethical',
                    timestamp_start: '00:02:00.919',
                    timestamp_end: '00:02:01.407',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.91133,
                    _id: '67ce9c88ac7e7bbe6c537dfc',
                  },
                  {
                    word: 'questions.',
                    timestamp_start: '00:02:01.471',
                    timestamp_end: '00:02:02.015',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.77354,
                    _id: '67ce9c88ac7e7bbe6c537dfd',
                  },
                ],
                segment_text: 'ethical questions.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15e9',
            timestamp_start: '00:02:02.135',
            timestamp_end: '00:02:05.639',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:00.919',
                timestamp_end: '00:02:03.695',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb5',
                words: [
                  {
                    word: 'ethical',
                    timestamp_start: '00:02:00.919',
                    timestamp_end: '00:02:01.407',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.91133,
                    _id: '67ce9c88ac7e7bbe6c537dfc',
                  },
                  {
                    word: 'questions.',
                    timestamp_start: '00:02:01.471',
                    timestamp_end: '00:02:02.015',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.77354,
                    _id: '67ce9c88ac7e7bbe6c537dfd',
                  },
                  {
                    word: 'Privacy,',
                    timestamp_start: '00:02:02.135',
                    timestamp_end: '00:02:02.759',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99964,
                    _id: '67ce9c88ac7e7bbe6c537dfe',
                  },
                  {
                    word: 'surveillance,',
                    timestamp_start: '00:02:02.887',
                    timestamp_end: '00:02:03.695',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99949,
                    _id: '67ce9c88ac7e7bbe6c537dff',
                  },
                ],
                segment_text: 'ethical questions. Privacy, surveillance,',
              },
              {
                timestamp_start: '00:02:03.815',
                timestamp_end: '00:02:06.007',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb6',
                words: [
                  {
                    word: 'bias',
                    timestamp_start: '00:02:03.815',
                    timestamp_end: '00:02:04.175',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99725,
                    _id: '67ce9c88ac7e7bbe6c537e00',
                  },
                  {
                    word: 'in',
                    timestamp_start: '00:02:04.215',
                    timestamp_end: '00:02:04.343',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9181,
                    _id: '67ce9c88ac7e7bbe6c537e01',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:02:04.359',
                    timestamp_end: '00:02:04.487',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99896,
                    _id: '67ce9c88ac7e7bbe6c537e02',
                  },
                  {
                    word: 'algorithms',
                    timestamp_start: '00:02:04.511',
                    timestamp_end: '00:02:05.015',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99167,
                    _id: '67ce9c88ac7e7bbe6c537e03',
                  },
                  {
                    word: 'themselves.',
                    timestamp_start: '00:02:05.055',
                    timestamp_end: '00:02:05.639',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.999,
                    _id: '67ce9c88ac7e7bbe6c537e04',
                  },
                ],
                segment_text: 'bias in the algorithms themselves.',
              },
            ],
          },
        ],
      },
      {
        _id: '67ce9647dc45e3fda27decb3',
        timestamp_start: '00:02:05.767',
        timestamp_end: '00:02:34.991',
        version: 0,
        sentences: [
          {
            _id: '67d7a9141f6692c4fb5d15d8',
            timestamp_start: '00:01:121.025',
            timestamp_end: '00:01:22.425',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:12.197',
                timestamp_end: '00:01:14.133',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9d',
                words: [
                  {
                    word: 'future',
                    timestamp_start: '00:01:12.197',
                    timestamp_end: '00:01:12.381',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99885,
                    _id: '67ce9c88ac7e7bbe6c537d67',
                  },
                  {
                    word: 'where',
                    timestamp_start: '00:01:12.413',
                    timestamp_end: '00:01:12.581',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99891,
                    _id: '67ce9c88ac7e7bbe6c537d68',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:01:12.613',
                    timestamp_end: '00:01:12.925',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98554,
                    _id: '67ce9c88ac7e7bbe6c537d69',
                  },
                  {
                    word: 'can',
                    timestamp_start: '00:01:12.965',
                    timestamp_end: '00:01:13.117',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9988,
                    _id: '67ce9c88ac7e7bbe6c537d6a',
                  },
                  {
                    word: 'handle',
                    timestamp_start: '00:01:13.141',
                    timestamp_end: '00:01:13.421',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9998,
                    _id: '67ce9c88ac7e7bbe6c537d6b',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:01:13.453',
                    timestamp_end: '00:01:13.645',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99951,
                    _id: '67ce9c88ac7e7bbe6c537d6c',
                  },
                  {
                    word: 'seriously',
                    timestamp_start: '00:01:13.685',
                    timestamp_end: '00:01:14.133',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99853,
                    _id: '67ce9c88ac7e7bbe6c537d6d',
                  },
                ],
                segment_text: 'future where AI can handle some seriously',
              },
              {
                timestamp_start: '00:01:14.189',
                timestamp_end: '00:01:16.397',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9e',
                words: [
                  {
                    word: 'complex',
                    timestamp_start: '00:01:14.189',
                    timestamp_end: '00:01:14.613',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99594,
                    _id: '67ce9c88ac7e7bbe6c537d6e',
                  },
                  {
                    word: 'tasks.',
                    timestamp_start: '00:01:14.669',
                    timestamp_end: '00:01:15.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98943,
                    _id: '67ce9c88ac7e7bbe6c537d6f',
                  },
                  {
                    word: 'We',
                    timestamp_start: '00:01:15.581',
                    timestamp_end: '00:01:15.829',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99945,
                    _id: '67ce9c88ac7e7bbe6c537d70',
                  },
                  {
                    word: 'could',
                    timestamp_start: '00:01:15.837',
                    timestamp_end: '00:01:15.933',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.67812,
                    _id: '67ce9c88ac7e7bbe6c537d71',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:01:15.949',
                    timestamp_end: '00:01:16.053',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98942,
                    _id: '67ce9c88ac7e7bbe6c537d72',
                  },
                  {
                    word: 'talking',
                    timestamp_start: '00:01:16.069',
                    timestamp_end: '00:01:16.237',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98164,
                    _id: '67ce9c88ac7e7bbe6c537d73',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:01:16.261',
                    timestamp_end: '00:01:16.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99927,
                    _id: '67ce9c88ac7e7bbe6c537d74',
                  },
                ],
                segment_text: 'complex tasks. We could be talking about',
              },
              {
                timestamp_start: '00:01:16.421',
                timestamp_end: '00:01:18.789',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9f',
                words: [
                  {
                    word: 'AI',
                    timestamp_start: '00:01:16.421',
                    timestamp_end: '00:01:16.757',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99331,
                    _id: '67ce9c88ac7e7bbe6c537d75',
                  },
                  {
                    word: 'designing',
                    timestamp_start: '00:01:16.821',
                    timestamp_end: '00:01:17.101',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d76',
                  },
                  {
                    word: 'new',
                    timestamp_start: '00:01:17.133',
                    timestamp_end: '00:01:17.301',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99882,
                    _id: '67ce9c88ac7e7bbe6c537d77',
                  },
                  {
                    word: 'drugs,',
                    timestamp_start: '00:01:17.333',
                    timestamp_end: '00:01:17.965',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d78',
                  },
                  {
                    word: 'optimizing',
                    timestamp_start: '00:01:18.125',
                    timestamp_end: '00:01:18.789',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99392,
                    _id: '67ce9c88ac7e7bbe6c537d79',
                  },
                ],
                segment_text: 'AI designing new drugs, optimizing',
              },
              {
                timestamp_start: '00:01:18.837',
                timestamp_end: '00:01:20.945',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda0',
                words: [
                  {
                    word: 'traffic',
                    timestamp_start: '00:01:18.837',
                    timestamp_end: '00:01:19.141',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99979,
                    _id: '67ce9c88ac7e7bbe6c537d7a',
                  },
                  {
                    word: 'flow',
                    timestamp_start: '00:01:19.173',
                    timestamp_end: '00:01:19.341',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99786,
                    _id: '67ce9c88ac7e7bbe6c537d7b',
                  },
                  {
                    word: 'in',
                    timestamp_start: '00:01:19.373',
                    timestamp_end: '00:01:19.565',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99755,
                    _id: '67ce9c88ac7e7bbe6c537d7c',
                  },
                  {
                    word: 'cities,',
                    timestamp_start: '00:01:19.605',
                    timestamp_end: '00:01:20.137',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99972,
                    _id: '67ce9c88ac7e7bbe6c537d7d',
                  },
                  {
                    word: 'you',
                    timestamp_start: '00:01:20.261',
                    timestamp_end: '00:01:20.497',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98497,
                    _id: '67ce9c88ac7e7bbe6c537d7e',
                  },
                  {
                    word: 'name',
                    timestamp_start: '00:01:20.521',
                    timestamp_end: '00:01:20.633',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99408,
                    _id: '67ce9c88ac7e7bbe6c537d7f',
                  },
                  {
                    word: 'it.',
                    timestamp_start: '00:01:20.649',
                    timestamp_end: '00:01:20.945',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99177,
                    _id: '67ce9c88ac7e7bbe6c537d80',
                  },
                ],
                segment_text: 'traffic flow in cities, you name it.',
              },
              {
                timestamp_start: '00:01:21.025',
                timestamp_end: '00:01:23.177',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda1',
                words: [
                  {
                    word: 'So,',
                    timestamp_start: '00:01:21.025',
                    timestamp_end: '00:01:21.361',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98876,
                    _id: '67ce9c88ac7e7bbe6c537d81',
                  },
                  {
                    word: 'high',
                    timestamp_start: '00:01:21.433',
                    timestamp_end: '00:01:21.665',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9834,
                    _id: '67ce9c88ac7e7bbe6c537d82',
                  },
                  {
                    word: 'stakes',
                    timestamp_start: '00:01:21.705',
                    timestamp_end: '00:01:21.977',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.93155,
                    _id: '67ce9c88ac7e7bbe6c537d83',
                  },
                  {
                    word: 'stuff.',
                    timestamp_start: '00:01:22.041',
                    timestamp_end: '00:01:22.425',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99476,
                    _id: '67ce9c88ac7e7bbe6c537d84',
                  },
                ],
                segment_text: 'So, high stakes stuff.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15ea',
            timestamp_start: '00:02:05.767',
            timestamp_end: '00:02:08.207',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:03.815',
                timestamp_end: '00:02:06.007',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb6',
                words: [
                  {
                    word: 'bias',
                    timestamp_start: '00:02:03.815',
                    timestamp_end: '00:02:04.175',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99725,
                    _id: '67ce9c88ac7e7bbe6c537e00',
                  },
                  {
                    word: 'in',
                    timestamp_start: '00:02:04.215',
                    timestamp_end: '00:02:04.343',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9181,
                    _id: '67ce9c88ac7e7bbe6c537e01',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:02:04.359',
                    timestamp_end: '00:02:04.487',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99896,
                    _id: '67ce9c88ac7e7bbe6c537e02',
                  },
                  {
                    word: 'algorithms',
                    timestamp_start: '00:02:04.511',
                    timestamp_end: '00:02:05.015',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99167,
                    _id: '67ce9c88ac7e7bbe6c537e03',
                  },
                  {
                    word: 'themselves.',
                    timestamp_start: '00:02:05.055',
                    timestamp_end: '00:02:05.639',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.999,
                    _id: '67ce9c88ac7e7bbe6c537e04',
                  },
                  {
                    word: 'Those',
                    timestamp_start: '00:02:05.767',
                    timestamp_end: '00:02:06.007',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99892,
                    _id: '67ce9c88ac7e7bbe6c537e05',
                  },
                ],
                segment_text: 'bias in the algorithms themselves. Those',
              },
              {
                timestamp_start: '00:02:06.031',
                timestamp_end: '00:02:08.207',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb7',
                words: [
                  {
                    word: 'are',
                    timestamp_start: '00:02:06.031',
                    timestamp_end: '00:02:06.191',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9996,
                    _id: '67ce9c88ac7e7bbe6c537e06',
                  },
                  {
                    word: 'conversations',
                    timestamp_start: '00:02:06.223',
                    timestamp_end: '00:02:06.735',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99962,
                    _id: '67ce9c88ac7e7bbe6c537e07',
                  },
                  {
                    word: 'we',
                    timestamp_start: '00:02:06.815',
                    timestamp_end: '00:02:07.007',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99983,
                    _id: '67ce9c88ac7e7bbe6c537e08',
                  },
                  {
                    word: "can't",
                    timestamp_start: '00:02:07.031',
                    timestamp_end: '00:02:07.159',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.89507,
                    _id: '67ce9c88ac7e7bbe6c537e09',
                  },
                  {
                    word: 'afford',
                    timestamp_start: '00:02:07.167',
                    timestamp_end: '00:02:07.415',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.97765,
                    _id: '67ce9c88ac7e7bbe6c537e0a',
                  },
                  {
                    word: 'to',
                    timestamp_start: '00:02:07.455',
                    timestamp_end: '00:02:07.583',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99953,
                    _id: '67ce9c88ac7e7bbe6c537e0b',
                  },
                  {
                    word: 'ignore.',
                    timestamp_start: '00:02:07.599',
                    timestamp_end: '00:02:08.207',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.94166,
                    _id: '67ce9c88ac7e7bbe6c537e0c',
                  },
                ],
                segment_text: "are conversations we can't afford to ignore.",
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15eb',
            timestamp_start: '00:02:08.351',
            timestamp_end: '00:02:09.743',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:08.351',
                timestamp_end: '00:02:10.959',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb8',
                words: [
                  {
                    word: 'Heavy',
                    timestamp_start: '00:02:08.351',
                    timestamp_end: '00:02:09.047',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98053,
                    _id: '67ce9c88ac7e7bbe6c537e0d',
                  },
                  {
                    word: 'stuff.',
                    timestamp_start: '00:02:09.151',
                    timestamp_end: '00:02:09.743',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99441,
                    _id: '67ce9c88ac7e7bbe6c537e0e',
                  },
                ],
                segment_text: 'Heavy stuff.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15ec',
            timestamp_start: '00:02:09.879',
            timestamp_end: '00:02:11.599',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:08.351',
                timestamp_end: '00:02:10.959',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb8',
                words: [
                  {
                    word: 'Heavy',
                    timestamp_start: '00:02:08.351',
                    timestamp_end: '00:02:09.047',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98053,
                    _id: '67ce9c88ac7e7bbe6c537e0d',
                  },
                  {
                    word: 'stuff.',
                    timestamp_start: '00:02:09.151',
                    timestamp_end: '00:02:09.743',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99441,
                    _id: '67ce9c88ac7e7bbe6c537e0e',
                  },
                  {
                    word: 'Okay,',
                    timestamp_start: '00:02:09.879',
                    timestamp_end: '00:02:10.319',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.93399,
                    _id: '67ce9c88ac7e7bbe6c537e0f',
                  },
                  {
                    word: "let's",
                    timestamp_start: '00:02:10.367',
                    timestamp_end: '00:02:10.591',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99544,
                    _id: '67ce9c88ac7e7bbe6c537e10',
                  },
                  {
                    word: 'lighten',
                    timestamp_start: '00:02:10.623',
                    timestamp_end: '00:02:10.847',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99783,
                    _id: '67ce9c88ac7e7bbe6c537e11',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:02:10.871',
                    timestamp_end: '00:02:10.959',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99975,
                    _id: '67ce9c88ac7e7bbe6c537e12',
                  },
                ],
                segment_text: "Heavy stuff. Okay, let's lighten the",
              },
              {
                timestamp_start: '00:02:10.967',
                timestamp_end: '00:02:12.207',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb9',
                words: [
                  {
                    word: 'mood',
                    timestamp_start: '00:02:10.967',
                    timestamp_end: '00:02:11.135',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99983,
                    _id: '67ce9c88ac7e7bbe6c537e13',
                  },
                  {
                    word: 'for',
                    timestamp_start: '00:02:11.175',
                    timestamp_end: '00:02:11.279',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9999,
                    _id: '67ce9c88ac7e7bbe6c537e14',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:02:11.287',
                    timestamp_end: '00:02:11.383',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99988,
                    _id: '67ce9c88ac7e7bbe6c537e15',
                  },
                  {
                    word: 'second.',
                    timestamp_start: '00:02:11.399',
                    timestamp_end: '00:02:11.599',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99938,
                    _id: '67ce9c88ac7e7bbe6c537e16',
                  },
                ],
                segment_text: 'mood for a second.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15ed',
            timestamp_start: '00:02:11.647',
            timestamp_end: '00:02:12.999',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:10.967',
                timestamp_end: '00:02:12.207',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdb9',
                words: [
                  {
                    word: 'mood',
                    timestamp_start: '00:02:10.967',
                    timestamp_end: '00:02:11.135',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99983,
                    _id: '67ce9c88ac7e7bbe6c537e13',
                  },
                  {
                    word: 'for',
                    timestamp_start: '00:02:11.175',
                    timestamp_end: '00:02:11.279',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9999,
                    _id: '67ce9c88ac7e7bbe6c537e14',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:02:11.287',
                    timestamp_end: '00:02:11.383',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99988,
                    _id: '67ce9c88ac7e7bbe6c537e15',
                  },
                  {
                    word: 'second.',
                    timestamp_start: '00:02:11.399',
                    timestamp_end: '00:02:11.599',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99938,
                    _id: '67ce9c88ac7e7bbe6c537e16',
                  },
                  {
                    word: "You're",
                    timestamp_start: '00:02:11.647',
                    timestamp_end: '00:02:11.823',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99011,
                    _id: '67ce9c88ac7e7bbe6c537e17',
                  },
                  {
                    word: 'not',
                    timestamp_start: '00:02:11.839',
                    timestamp_end: '00:02:11.967',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99982,
                    _id: '67ce9c88ac7e7bbe6c537e18',
                  },
                  {
                    word: 'going',
                    timestamp_start: '00:02:11.991',
                    timestamp_end: '00:02:12.079',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.72133,
                    _id: '67ce9c88ac7e7bbe6c537e19',
                  },
                  {
                    word: 'to',
                    timestamp_start: '00:02:12.087',
                    timestamp_end: '00:02:12.207',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.68528,
                    _id: '67ce9c88ac7e7bbe6c537e1a',
                  },
                ],
                segment_text: "mood for a second. You're not going to",
              },
              {
                timestamp_start: '00:02:12.231',
                timestamp_end: '00:02:14.207',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdba',
                words: [
                  {
                    word: 'believe',
                    timestamp_start: '00:02:12.231',
                    timestamp_end: '00:02:12.367',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99969,
                    _id: '67ce9c88ac7e7bbe6c537e1b',
                  },
                  {
                    word: 'this',
                    timestamp_start: '00:02:12.391',
                    timestamp_end: '00:02:12.527',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99979,
                    _id: '67ce9c88ac7e7bbe6c537e1c',
                  },
                  {
                    word: 'one.',
                    timestamp_start: '00:02:12.551',
                    timestamp_end: '00:02:12.999',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99763,
                    _id: '67ce9c88ac7e7bbe6c537e1d',
                  },
                ],
                segment_text: 'believe this one.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15ee',
            timestamp_start: '00:02:13.127',
            timestamp_end: '00:02:17.935',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:12.231',
                timestamp_end: '00:02:14.207',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdba',
                words: [
                  {
                    word: 'believe',
                    timestamp_start: '00:02:12.231',
                    timestamp_end: '00:02:12.367',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99969,
                    _id: '67ce9c88ac7e7bbe6c537e1b',
                  },
                  {
                    word: 'this',
                    timestamp_start: '00:02:12.391',
                    timestamp_end: '00:02:12.527',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99979,
                    _id: '67ce9c88ac7e7bbe6c537e1c',
                  },
                  {
                    word: 'one.',
                    timestamp_start: '00:02:12.551',
                    timestamp_end: '00:02:12.999',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99763,
                    _id: '67ce9c88ac7e7bbe6c537e1d',
                  },
                  {
                    word: 'I',
                    timestamp_start: '00:02:13.127',
                    timestamp_end: '00:02:13.391',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99981,
                    _id: '67ce9c88ac7e7bbe6c537e1e',
                  },
                  {
                    word: 'saw',
                    timestamp_start: '00:02:13.423',
                    timestamp_end: '00:02:13.543',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99986,
                    _id: '67ce9c88ac7e7bbe6c537e1f',
                  },
                  {
                    word: 'an',
                    timestamp_start: '00:02:13.559',
                    timestamp_end: '00:02:13.735',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99976,
                    _id: '67ce9c88ac7e7bbe6c537e20',
                  },
                  {
                    word: 'article',
                    timestamp_start: '00:02:13.775',
                    timestamp_end: '00:02:13.999',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99995,
                    _id: '67ce9c88ac7e7bbe6c537e21',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:02:14.047',
                    timestamp_end: '00:02:14.207',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9998,
                    _id: '67ce9c88ac7e7bbe6c537e22',
                  },
                ],
                segment_text: 'believe this one. I saw an article about',
              },
              {
                timestamp_start: '00:02:14.231',
                timestamp_end: '00:02:17.279',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdbb',
                words: [
                  {
                    word: 'an',
                    timestamp_start: '00:02:14.231',
                    timestamp_end: '00:02:14.415',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9983,
                    _id: '67ce9c88ac7e7bbe6c537e23',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:02:14.455',
                    timestamp_end: '00:02:14.951',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98843,
                    _id: '67ce9c88ac7e7bbe6c537e24',
                  },
                  {
                    word: 'dating',
                    timestamp_start: '00:02:15.063',
                    timestamp_end: '00:02:15.415',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99966,
                    _id: '67ce9c88ac7e7bbe6c537e25',
                  },
                  {
                    word: 'app',
                    timestamp_start: '00:02:15.455',
                    timestamp_end: '00:02:15.655',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99918,
                    _id: '67ce9c88ac7e7bbe6c537e26',
                  },
                  {
                    word: 'assistant',
                    timestamp_start: '00:02:15.695',
                    timestamp_end: '00:02:16.087',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99916,
                    _id: '67ce9c88ac7e7bbe6c537e27',
                  },
                  {
                    word: 'called',
                    timestamp_start: '00:02:16.151',
                    timestamp_end: '00:02:16.423',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99889,
                    _id: '67ce9c88ac7e7bbe6c537e28',
                  },
                  {
                    word: 'Riz',
                    timestamp_start: '00:02:16.479',
                    timestamp_end: '00:02:16.887',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.83466,
                    _id: '67ce9c88ac7e7bbe6c537e29',
                  },
                  {
                    word: 'Riz',
                    timestamp_start: '00:02:16.991',
                    timestamp_end: '00:02:17.279',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.64235,
                    _id: '67ce9c88ac7e7bbe6c537e2a',
                  },
                ],
                segment_text: 'an AI dating app assistant called Riz Riz',
              },
              {
                timestamp_start: '00:02:17.327',
                timestamp_end: '00:02:19.183',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdbc',
                words: [
                  {
                    word: 'huh?',
                    timestamp_start: '00:02:17.327',
                    timestamp_end: '00:02:17.607',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.88771,
                    _id: '67ce9c88ac7e7bbe6c537e2b',
                  },
                  {
                    word: 'Yeah,',
                    timestamp_start: '00:02:17.671',
                    timestamp_end: '00:02:17.935',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95354,
                    _id: '67ce9c88ac7e7bbe6c537e2c',
                  },
                ],
                segment_text: 'huh? Yeah,',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15ef',
            timestamp_start: '00:02:17.671',
            timestamp_end: '00:02:19.183',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:17.327',
                timestamp_end: '00:02:19.183',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdbc',
                words: [
                  {
                    word: 'huh?',
                    timestamp_start: '00:02:17.327',
                    timestamp_end: '00:02:17.607',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.88771,
                    _id: '67ce9c88ac7e7bbe6c537e2b',
                  },
                  {
                    word: 'Yeah,',
                    timestamp_start: '00:02:17.671',
                    timestamp_end: '00:02:17.935',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95354,
                    _id: '67ce9c88ac7e7bbe6c537e2c',
                  },
                  {
                    word: 'like,',
                    timestamp_start: '00:02:17.975',
                    timestamp_end: '00:02:18.127',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95993,
                    _id: '67ce9c88ac7e7bbe6c537e2d',
                  },
                  {
                    word: 'give',
                    timestamp_start: '00:02:18.151',
                    timestamp_end: '00:02:18.287',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95701,
                    _id: '67ce9c88ac7e7bbe6c537e2e',
                  },
                  {
                    word: 'me',
                    timestamp_start: '00:02:18.311',
                    timestamp_end: '00:02:18.423',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98393,
                    _id: '67ce9c88ac7e7bbe6c537e2f',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:02:18.439',
                    timestamp_end: '00:02:18.567',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99807,
                    _id: '67ce9c88ac7e7bbe6c537e30',
                  },
                  {
                    word: 'Riz.',
                    timestamp_start: '00:02:18.591',
                    timestamp_end: '00:02:19.183',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.82885,
                    _id: '67ce9c88ac7e7bbe6c537e31',
                  },
                ],
                segment_text: 'huh? Yeah, like, give me some Riz.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f0',
            timestamp_start: '00:02:19.359',
            timestamp_end: '00:02:25.999',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:19.359',
                timestamp_end: '00:02:21.543',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdbd',
                words: [
                  {
                    word: 'Basically,',
                    timestamp_start: '00:02:19.359',
                    timestamp_end: '00:02:20.031',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.999,
                    _id: '67ce9c88ac7e7bbe6c537e32',
                  },
                  {
                    word: 'you',
                    timestamp_start: '00:02:20.143',
                    timestamp_end: '00:02:20.415',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99962,
                    _id: '67ce9c88ac7e7bbe6c537e33',
                  },
                  {
                    word: 'feed',
                    timestamp_start: '00:02:20.455',
                    timestamp_end: '00:02:20.607',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99826,
                    _id: '67ce9c88ac7e7bbe6c537e34',
                  },
                  {
                    word: 'it',
                    timestamp_start: '00:02:20.631',
                    timestamp_end: '00:02:20.839',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97967,
                    _id: '67ce9c88ac7e7bbe6c537e35',
                  },
                  {
                    word: 'screenshots',
                    timestamp_start: '00:02:20.887',
                    timestamp_end: '00:02:21.375',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96476,
                    _id: '67ce9c88ac7e7bbe6c537e36',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:02:21.415',
                    timestamp_end: '00:02:21.543',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    _id: '67ce9c88ac7e7bbe6c537e37',
                  },
                ],
                segment_text: 'Basically, you feed it screenshots of',
              },
              {
                timestamp_start: '00:02:21.559',
                timestamp_end: '00:02:23.263',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdbe',
                words: [
                  {
                    word: 'your',
                    timestamp_start: '00:02:21.559',
                    timestamp_end: '00:02:21.687',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9978,
                    _id: '67ce9c88ac7e7bbe6c537e38',
                  },
                  {
                    word: 'dating',
                    timestamp_start: '00:02:21.711',
                    timestamp_end: '00:02:21.927',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99987,
                    _id: '67ce9c88ac7e7bbe6c537e39',
                  },
                  {
                    word: 'app',
                    timestamp_start: '00:02:21.951',
                    timestamp_end: '00:02:22.135',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99813,
                    _id: '67ce9c88ac7e7bbe6c537e3a',
                  },
                  {
                    word: 'conversations,',
                    timestamp_start: '00:02:22.175',
                    timestamp_end: '00:02:22.719',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99567,
                    _id: '67ce9c88ac7e7bbe6c537e3b',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:02:22.807',
                    timestamp_end: '00:02:23.007',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99754,
                    _id: '67ce9c88ac7e7bbe6c537e3c',
                  },
                  {
                    word: 'it',
                    timestamp_start: '00:02:23.031',
                    timestamp_end: '00:02:23.263',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99939,
                    _id: '67ce9c88ac7e7bbe6c537e3d',
                  },
                ],
                segment_text: 'your dating app conversations, and it',
              },
              {
                timestamp_start: '00:02:23.319',
                timestamp_end: '00:02:25.999',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdbf',
                words: [
                  {
                    word: 'suggests',
                    timestamp_start: '00:02:23.319',
                    timestamp_end: '00:02:23.767',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99934,
                    _id: '67ce9c88ac7e7bbe6c537e3e',
                  },
                  {
                    word: 'witty',
                    timestamp_start: '00:02:23.871',
                    timestamp_end: '00:02:24.263',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97514,
                    _id: '67ce9c88ac7e7bbe6c537e3f',
                  },
                  {
                    word: 'or',
                    timestamp_start: '00:02:24.319',
                    timestamp_end: '00:02:24.727',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99751,
                    _id: '67ce9c88ac7e7bbe6c537e40',
                  },
                  {
                    word: 'engaging',
                    timestamp_start: '00:02:24.831',
                    timestamp_end: '00:02:25.375',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99852,
                    _id: '67ce9c88ac7e7bbe6c537e41',
                  },
                  {
                    word: 'responses.',
                    timestamp_start: '00:02:25.455',
                    timestamp_end: '00:02:25.999',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99574,
                    _id: '67ce9c88ac7e7bbe6c537e42',
                  },
                ],
                segment_text: 'suggests witty or engaging responses.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f1',
            timestamp_start: '00:02:26.087',
            timestamp_end: '00:02:29.679',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:26.087',
                timestamp_end: '00:02:28.159',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc0',
                words: [
                  {
                    word: 'So',
                    timestamp_start: '00:02:26.087',
                    timestamp_end: '00:02:26.263',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99263,
                    _id: '67ce9c88ac7e7bbe6c537e43',
                  },
                  {
                    word: 'is',
                    timestamp_start: '00:02:26.279',
                    timestamp_end: '00:02:26.407',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99302,
                    _id: '67ce9c88ac7e7bbe6c537e44',
                  },
                  {
                    word: 'this',
                    timestamp_start: '00:02:26.431',
                    timestamp_end: '00:02:26.567',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99908,
                    _id: '67ce9c88ac7e7bbe6c537e45',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:02:26.591',
                    timestamp_end: '00:02:26.775',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99929,
                    _id: '67ce9c88ac7e7bbe6c537e46',
                  },
                  {
                    word: 'end',
                    timestamp_start: '00:02:26.815',
                    timestamp_end: '00:02:27.111',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9997,
                    _id: '67ce9c88ac7e7bbe6c537e47',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:02:27.183',
                    timestamp_end: '00:02:27.439',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99931,
                    _id: '67ce9c88ac7e7bbe6c537e48',
                  },
                  {
                    word: 'awkward',
                    timestamp_start: '00:02:27.487',
                    timestamp_end: '00:02:27.879',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99856,
                    _id: '67ce9c88ac7e7bbe6c537e49',
                  },
                  {
                    word: 'first',
                    timestamp_start: '00:02:27.927',
                    timestamp_end: '00:02:28.159',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99721,
                    _id: '67ce9c88ac7e7bbe6c537e4a',
                  },
                ],
                segment_text: 'So is this the end of awkward first',
              },
              {
                timestamp_start: '00:02:28.207',
                timestamp_end: '00:02:29.679',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc1',
                words: [
                  {
                    word: 'messages',
                    timestamp_start: '00:02:28.207',
                    timestamp_end: '00:02:28.583',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99674,
                    _id: '67ce9c88ac7e7bbe6c537e4b',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:02:28.639',
                    timestamp_end: '00:02:28.855',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.62122,
                    _id: '67ce9c88ac7e7bbe6c537e4c',
                  },
                  {
                    word: 'ghosting?',
                    timestamp_start: '00:02:28.895',
                    timestamp_end: '00:02:29.679',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99716,
                    _id: '67ce9c88ac7e7bbe6c537e4d',
                  },
                ],
                segment_text: 'messages and ghosting?',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f2',
            timestamp_start: '00:02:29.847',
            timestamp_end: '00:02:30.687',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:29.847',
                timestamp_end: '00:02:32.335',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc2',
                words: [
                  {
                    word: 'Maybe.',
                    timestamp_start: '00:02:29.847',
                    timestamp_end: '00:02:30.687',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98309,
                    _id: '67ce9c88ac7e7bbe6c537e4e',
                  },
                ],
                segment_text: 'Maybe.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f3',
            timestamp_start: '00:02:30.053',
            timestamp_end: '00:02:34.991',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:29.847',
                timestamp_end: '00:02:32.335',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc2',
                words: [
                  {
                    word: 'Maybe.',
                    timestamp_start: '00:02:29.847',
                    timestamp_end: '00:02:30.687',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98309,
                    _id: '67ce9c88ac7e7bbe6c537e4e',
                  },
                  {
                    word: 'But',
                    timestamp_start: '00:02:30.831',
                    timestamp_end: '00:02:31.135',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99609,
                    _id: '67ce9c88ac7e7bbe6c537e4f',
                  },
                  {
                    word: 'seriously,',
                    timestamp_start: '00:02:31.175',
                    timestamp_end: '00:02:31.551',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99845,
                    _id: '67ce9c88ac7e7bbe6c537e50',
                  },
                  {
                    word: 'it',
                    timestamp_start: '00:02:31.583',
                    timestamp_end: '00:02:31.703',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99763,
                    _id: '67ce9c88ac7e7bbe6c537e51',
                  },
                  {
                    word: 'just',
                    timestamp_start: '00:02:31.719',
                    timestamp_end: '00:02:31.871',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.998,
                    _id: '67ce9c88ac7e7bbe6c537e52',
                  },
                  {
                    word: 'shows',
                    timestamp_start: '00:02:31.903',
                    timestamp_end: '00:02:32.111',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99887,
                    _id: '67ce9c88ac7e7bbe6c537e53',
                  },
                  {
                    word: 'how',
                    timestamp_start: '00:02:32.143',
                    timestamp_end: '00:02:32.335',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99968,
                    _id: '67ce9c88ac7e7bbe6c537e54',
                  },
                ],
                segment_text: 'Maybe. But seriously, it just shows how',
              },
              {
                timestamp_start: '00:02:32.375',
                timestamp_end: '00:02:34.455',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc3',
                words: [
                  {
                    word: 'AI',
                    timestamp_start: '00:02:32.375',
                    timestamp_end: '00:02:32.671',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98975,
                    _id: '67ce9c88ac7e7bbe6c537e55',
                  },
                  {
                    word: 'Is',
                    timestamp_start: '00:02:32.703',
                    timestamp_end: '00:02:32.871',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99384,
                    _id: '67ce9c88ac7e7bbe6c537e56',
                  },
                  {
                    word: 'popping',
                    timestamp_start: '00:02:32.903',
                    timestamp_end: '00:02:33.167',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9527,
                    _id: '67ce9c88ac7e7bbe6c537e57',
                  },
                  {
                    word: 'up',
                    timestamp_start: '00:02:33.191',
                    timestamp_end: '00:02:33.303',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99935,
                    _id: '67ce9c88ac7e7bbe6c537e58',
                  },
                  {
                    word: 'in',
                    timestamp_start: '00:02:33.319',
                    timestamp_end: '00:02:33.423',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99868,
                    _id: '67ce9c88ac7e7bbe6c537e59',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:02:33.439',
                    timestamp_end: '00:02:33.543',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9983,
                    _id: '67ce9c88ac7e7bbe6c537e5a',
                  },
                  {
                    word: 'most',
                    timestamp_start: '00:02:33.559',
                    timestamp_end: '00:02:33.807',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99967,
                    _id: '67ce9c88ac7e7bbe6c537e5b',
                  },
                  {
                    word: 'unexpected',
                    timestamp_start: '00:02:33.871',
                    timestamp_end: '00:02:34.455',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9874,
                    _id: '67ce9c88ac7e7bbe6c537e5c',
                  },
                ],
                segment_text: 'AI Is popping up in the most unexpected',
              },
              {
                timestamp_start: '00:02:34.535',
                timestamp_end: '00:02:36.199',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc4',
                words: [
                  {
                    word: 'places.',
                    timestamp_start: '00:02:34.535',
                    timestamp_end: '00:02:34.991',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99798,
                    _id: '67ce9c88ac7e7bbe6c537e5d',
                  },
                ],
                segment_text: 'places.',
              },
            ],
          },
        ],
      },
      {
        _id: '67ce9647dc45e3fda27decb4',
        timestamp_start: '00:02:35.063',
        timestamp_end: '00:03:00.025',
        version: 0,
        sentences: [
          {
            _id: '67d7a9141f6692c4fb5d15d8',
            timestamp_start: '00:01:121.025',
            timestamp_end: '00:01:22.425',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:12.197',
                timestamp_end: '00:01:14.133',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9d',
                words: [
                  {
                    word: 'future',
                    timestamp_start: '00:01:12.197',
                    timestamp_end: '00:01:12.381',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99885,
                    _id: '67ce9c88ac7e7bbe6c537d67',
                  },
                  {
                    word: 'where',
                    timestamp_start: '00:01:12.413',
                    timestamp_end: '00:01:12.581',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99891,
                    _id: '67ce9c88ac7e7bbe6c537d68',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:01:12.613',
                    timestamp_end: '00:01:12.925',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98554,
                    _id: '67ce9c88ac7e7bbe6c537d69',
                  },
                  {
                    word: 'can',
                    timestamp_start: '00:01:12.965',
                    timestamp_end: '00:01:13.117',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9988,
                    _id: '67ce9c88ac7e7bbe6c537d6a',
                  },
                  {
                    word: 'handle',
                    timestamp_start: '00:01:13.141',
                    timestamp_end: '00:01:13.421',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9998,
                    _id: '67ce9c88ac7e7bbe6c537d6b',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:01:13.453',
                    timestamp_end: '00:01:13.645',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99951,
                    _id: '67ce9c88ac7e7bbe6c537d6c',
                  },
                  {
                    word: 'seriously',
                    timestamp_start: '00:01:13.685',
                    timestamp_end: '00:01:14.133',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99853,
                    _id: '67ce9c88ac7e7bbe6c537d6d',
                  },
                ],
                segment_text: 'future where AI can handle some seriously',
              },
              {
                timestamp_start: '00:01:14.189',
                timestamp_end: '00:01:16.397',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9e',
                words: [
                  {
                    word: 'complex',
                    timestamp_start: '00:01:14.189',
                    timestamp_end: '00:01:14.613',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99594,
                    _id: '67ce9c88ac7e7bbe6c537d6e',
                  },
                  {
                    word: 'tasks.',
                    timestamp_start: '00:01:14.669',
                    timestamp_end: '00:01:15.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98943,
                    _id: '67ce9c88ac7e7bbe6c537d6f',
                  },
                  {
                    word: 'We',
                    timestamp_start: '00:01:15.581',
                    timestamp_end: '00:01:15.829',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99945,
                    _id: '67ce9c88ac7e7bbe6c537d70',
                  },
                  {
                    word: 'could',
                    timestamp_start: '00:01:15.837',
                    timestamp_end: '00:01:15.933',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.67812,
                    _id: '67ce9c88ac7e7bbe6c537d71',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:01:15.949',
                    timestamp_end: '00:01:16.053',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98942,
                    _id: '67ce9c88ac7e7bbe6c537d72',
                  },
                  {
                    word: 'talking',
                    timestamp_start: '00:01:16.069',
                    timestamp_end: '00:01:16.237',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98164,
                    _id: '67ce9c88ac7e7bbe6c537d73',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:01:16.261',
                    timestamp_end: '00:01:16.397',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99927,
                    _id: '67ce9c88ac7e7bbe6c537d74',
                  },
                ],
                segment_text: 'complex tasks. We could be talking about',
              },
              {
                timestamp_start: '00:01:16.421',
                timestamp_end: '00:01:18.789',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcd9f',
                words: [
                  {
                    word: 'AI',
                    timestamp_start: '00:01:16.421',
                    timestamp_end: '00:01:16.757',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99331,
                    _id: '67ce9c88ac7e7bbe6c537d75',
                  },
                  {
                    word: 'designing',
                    timestamp_start: '00:01:16.821',
                    timestamp_end: '00:01:17.101',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d76',
                  },
                  {
                    word: 'new',
                    timestamp_start: '00:01:17.133',
                    timestamp_end: '00:01:17.301',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99882,
                    _id: '67ce9c88ac7e7bbe6c537d77',
                  },
                  {
                    word: 'drugs,',
                    timestamp_start: '00:01:17.333',
                    timestamp_end: '00:01:17.965',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99844,
                    _id: '67ce9c88ac7e7bbe6c537d78',
                  },
                  {
                    word: 'optimizing',
                    timestamp_start: '00:01:18.125',
                    timestamp_end: '00:01:18.789',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99392,
                    _id: '67ce9c88ac7e7bbe6c537d79',
                  },
                ],
                segment_text: 'AI designing new drugs, optimizing',
              },
              {
                timestamp_start: '00:01:18.837',
                timestamp_end: '00:01:20.945',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcda0',
                words: [
                  {
                    word: 'traffic',
                    timestamp_start: '00:01:18.837',
                    timestamp_end: '00:01:19.141',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99979,
                    _id: '67ce9c88ac7e7bbe6c537d7a',
                  },
                  {
                    word: 'flow',
                    timestamp_start: '00:01:19.173',
                    timestamp_end: '00:01:19.341',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99786,
                    _id: '67ce9c88ac7e7bbe6c537d7b',
                  },
                  {
                    word: 'in',
                    timestamp_start: '00:01:19.373',
                    timestamp_end: '00:01:19.565',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99755,
                    _id: '67ce9c88ac7e7bbe6c537d7c',
                  },
                  {
                    word: 'cities,',
                    timestamp_start: '00:01:19.605',
                    timestamp_end: '00:01:20.137',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99972,
                    _id: '67ce9c88ac7e7bbe6c537d7d',
                  },
                  {
                    word: 'you',
                    timestamp_start: '00:01:20.261',
                    timestamp_end: '00:01:20.497',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98497,
                    _id: '67ce9c88ac7e7bbe6c537d7e',
                  },
                  {
                    word: 'name',
                    timestamp_start: '00:01:20.521',
                    timestamp_end: '00:01:20.633',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99408,
                    _id: '67ce9c88ac7e7bbe6c537d7f',
                  },
                  {
                    word: 'it.',
                    timestamp_start: '00:01:20.649',
                    timestamp_end: '00:01:20.945',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99177,
                    _id: '67ce9c88ac7e7bbe6c537d80',
                  },
                ],
                segment_text: 'traffic flow in cities, you name it.',
              },
              {
                timestamp_start: '00:01:21.025',
                timestamp_end: '00:01:23.177',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcda1',
                words: [
                  {
                    word: 'So,',
                    timestamp_start: '00:01:21.025',
                    timestamp_end: '00:01:21.361',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98876,
                    _id: '67ce9c88ac7e7bbe6c537d81',
                  },
                  {
                    word: 'high',
                    timestamp_start: '00:01:21.433',
                    timestamp_end: '00:01:21.665',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9834,
                    _id: '67ce9c88ac7e7bbe6c537d82',
                  },
                  {
                    word: 'stakes',
                    timestamp_start: '00:01:21.705',
                    timestamp_end: '00:01:21.977',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.93155,
                    _id: '67ce9c88ac7e7bbe6c537d83',
                  },
                  {
                    word: 'stuff.',
                    timestamp_start: '00:01:22.041',
                    timestamp_end: '00:01:22.425',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99476,
                    _id: '67ce9c88ac7e7bbe6c537d84',
                  },
                ],
                segment_text: 'So, high stakes stuff.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f4',
            timestamp_start: '00:02:35.063',
            timestamp_end: '00:02:36.199',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:34.535',
                timestamp_end: '00:02:36.199',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc4',
                words: [
                  {
                    word: 'places.',
                    timestamp_start: '00:02:34.535',
                    timestamp_end: '00:02:34.991',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99798,
                    _id: '67ce9c88ac7e7bbe6c537e5d',
                  },
                  {
                    word: 'Even',
                    timestamp_start: '00:02:35.063',
                    timestamp_end: '00:02:35.247',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99814,
                    _id: '67ce9c88ac7e7bbe6c537e5e',
                  },
                  {
                    word: 'our',
                    timestamp_start: '00:02:35.271',
                    timestamp_end: '00:02:35.455',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99943,
                    _id: '67ce9c88ac7e7bbe6c537e5f',
                  },
                  {
                    word: 'love',
                    timestamp_start: '00:02:35.495',
                    timestamp_end: '00:02:35.695',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99856,
                    _id: '67ce9c88ac7e7bbe6c537e60',
                  },
                  {
                    word: 'lives.',
                    timestamp_start: '00:02:35.735',
                    timestamp_end: '00:02:36.199',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99237,
                    _id: '67ce9c88ac7e7bbe6c537e61',
                  },
                ],
                segment_text: 'places. Even our love lives.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f5',
            timestamp_start: '00:02:36.327',
            timestamp_end: '00:02:37.047',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:36.327',
                timestamp_end: '00:02:38.063',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc5',
                words: [
                  {
                    word: "It's",
                    timestamp_start: '00:02:36.327',
                    timestamp_end: '00:02:36.631',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.97178,
                    _id: '67ce9c88ac7e7bbe6c537e62',
                  },
                  {
                    word: 'true.',
                    timestamp_start: '00:02:36.663',
                    timestamp_end: '00:02:37.047',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99877,
                    _id: '67ce9c88ac7e7bbe6c537e63',
                  },
                ],
                segment_text: "It's true.",
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f6',
            timestamp_start: '00:02:37.151',
            timestamp_end: '00:02:41.927',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:36.327',
                timestamp_end: '00:02:38.063',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc5',
                words: [
                  {
                    word: "It's",
                    timestamp_start: '00:02:36.327',
                    timestamp_end: '00:02:36.631',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.97178,
                    _id: '67ce9c88ac7e7bbe6c537e62',
                  },
                  {
                    word: 'true.',
                    timestamp_start: '00:02:36.663',
                    timestamp_end: '00:02:37.047',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99877,
                    _id: '67ce9c88ac7e7bbe6c537e63',
                  },
                  {
                    word: 'And',
                    timestamp_start: '00:02:37.151',
                    timestamp_end: '00:02:37.343',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99106,
                    _id: '67ce9c88ac7e7bbe6c537e64',
                  },
                  {
                    word: 'while',
                    timestamp_start: '00:02:37.359',
                    timestamp_end: '00:02:37.535',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99944,
                    _id: '67ce9c88ac7e7bbe6c537e65',
                  },
                  {
                    word: 'Riz',
                    timestamp_start: '00:02:37.575',
                    timestamp_end: '00:02:37.751',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.88525,
                    _id: '67ce9c88ac7e7bbe6c537e66',
                  },
                  {
                    word: 'might',
                    timestamp_start: '00:02:37.783',
                    timestamp_end: '00:02:37.927',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99678,
                    _id: '67ce9c88ac7e7bbe6c537e67',
                  },
                  {
                    word: 'be',
                    timestamp_start: '00:02:37.951',
                    timestamp_end: '00:02:38.063',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99955,
                    _id: '67ce9c88ac7e7bbe6c537e68',
                  },
                ],
                segment_text: "It's true. And while Riz might be",
              },
              {
                timestamp_start: '00:02:38.079',
                timestamp_end: '00:02:39.623',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc6',
                words: [
                  {
                    word: 'getting',
                    timestamp_start: '00:02:38.079',
                    timestamp_end: '00:02:38.231',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99907,
                    _id: '67ce9c88ac7e7bbe6c537e69',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:02:38.263',
                    timestamp_end: '00:02:38.383',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99647,
                    _id: '67ce9c88ac7e7bbe6c537e6a',
                  },
                  {
                    word: 'laughs,',
                    timestamp_start: '00:02:38.399',
                    timestamp_end: '00:02:38.775',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.79104,
                    _id: '67ce9c88ac7e7bbe6c537e6b',
                  },
                  {
                    word: "there's",
                    timestamp_start: '00:02:38.855',
                    timestamp_end: '00:02:39.127',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.8726,
                    _id: '67ce9c88ac7e7bbe6c537e6c',
                  },
                  {
                    word: 'some',
                    timestamp_start: '00:02:39.151',
                    timestamp_end: '00:02:39.335',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99944,
                    _id: '67ce9c88ac7e7bbe6c537e6d',
                  },
                  {
                    word: 'really',
                    timestamp_start: '00:02:39.375',
                    timestamp_end: '00:02:39.623',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99866,
                    _id: '67ce9c88ac7e7bbe6c537e6e',
                  },
                ],
                segment_text: "getting the laughs, there's some really",
              },
              {
                timestamp_start: '00:02:39.679',
                timestamp_end: '00:02:40.983',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc7',
                words: [
                  {
                    word: 'groundbreaking',
                    timestamp_start: '00:02:39.679',
                    timestamp_end: '00:02:40.255',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.75675,
                    _id: '67ce9c88ac7e7bbe6c537e6f',
                  },
                  {
                    word: 'stuff',
                    timestamp_start: '00:02:40.295',
                    timestamp_end: '00:02:40.487',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99897,
                    _id: '67ce9c88ac7e7bbe6c537e70',
                  },
                  {
                    word: 'happening',
                    timestamp_start: '00:02:40.511',
                    timestamp_end: '00:02:40.767',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99885,
                    _id: '67ce9c88ac7e7bbe6c537e71',
                  },
                  {
                    word: 'on',
                    timestamp_start: '00:02:40.791',
                    timestamp_end: '00:02:40.879',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99841,
                    _id: '67ce9c88ac7e7bbe6c537e72',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:02:40.887',
                    timestamp_end: '00:02:40.983',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99668,
                    _id: '67ce9c88ac7e7bbe6c537e73',
                  },
                ],
                segment_text: 'groundbreaking stuff happening on the',
              },
              {
                timestamp_start: '00:02:40.999',
                timestamp_end: '00:02:43.151',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc8',
                words: [
                  {
                    word: 'data',
                    timestamp_start: '00:02:40.999',
                    timestamp_end: '00:02:41.151',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99949,
                    _id: '67ce9c88ac7e7bbe6c537e74',
                  },
                  {
                    word: 'front,',
                    timestamp_start: '00:02:41.183',
                    timestamp_end: '00:02:41.375',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.8127,
                    _id: '67ce9c88ac7e7bbe6c537e75',
                  },
                  {
                    word: 'too.',
                    timestamp_start: '00:02:41.415',
                    timestamp_end: '00:02:41.927',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.87126,
                    _id: '67ce9c88ac7e7bbe6c537e76',
                  },
                ],
                segment_text: 'data front, too.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f7',
            timestamp_start: '00:02:42.071',
            timestamp_end: '00:02:47.959',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:40.999',
                timestamp_end: '00:02:43.151',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc8',
                words: [
                  {
                    word: 'data',
                    timestamp_start: '00:02:40.999',
                    timestamp_end: '00:02:41.151',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99949,
                    _id: '67ce9c88ac7e7bbe6c537e74',
                  },
                  {
                    word: 'front,',
                    timestamp_start: '00:02:41.183',
                    timestamp_end: '00:02:41.375',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.8127,
                    _id: '67ce9c88ac7e7bbe6c537e75',
                  },
                  {
                    word: 'too.',
                    timestamp_start: '00:02:41.415',
                    timestamp_end: '00:02:41.927',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.87126,
                    _id: '67ce9c88ac7e7bbe6c537e76',
                  },
                  {
                    word: 'Hugging',
                    timestamp_start: '00:02:42.071',
                    timestamp_end: '00:02:42.495',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9971,
                    _id: '67ce9c88ac7e7bbe6c537e77',
                  },
                  {
                    word: 'Face',
                    timestamp_start: '00:02:42.535',
                    timestamp_end: '00:02:42.783',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.61398,
                    _id: '67ce9c88ac7e7bbe6c537e78',
                  },
                  {
                    word: 'just',
                    timestamp_start: '00:02:42.839',
                    timestamp_end: '00:02:43.151',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99892,
                    _id: '67ce9c88ac7e7bbe6c537e79',
                  },
                ],
                segment_text: 'data front, too. Hugging Face just',
              },
              {
                timestamp_start: '00:02:43.223',
                timestamp_end: '00:02:45.503',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdc9',
                words: [
                  {
                    word: 'released',
                    timestamp_start: '00:02:43.223',
                    timestamp_end: '00:02:43.527',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.82515,
                    _id: '67ce9c88ac7e7bbe6c537e7a',
                  },
                  {
                    word: 'something',
                    timestamp_start: '00:02:43.591',
                    timestamp_end: '00:02:43.767',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99948,
                    _id: '67ce9c88ac7e7bbe6c537e7b',
                  },
                  {
                    word: 'called',
                    timestamp_start: '00:02:43.791',
                    timestamp_end: '00:02:44.095',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9992,
                    _id: '67ce9c88ac7e7bbe6c537e7c',
                  },
                  {
                    word: 'Find',
                    timestamp_start: '00:02:44.175',
                    timestamp_end: '00:02:44.631',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.72823,
                    _id: '67ce9c88ac7e7bbe6c537e7d',
                  },
                  {
                    word: 'Video,',
                    timestamp_start: '00:02:44.743',
                    timestamp_end: '00:02:45.207',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.97901,
                    _id: '67ce9c88ac7e7bbe6c537e7e',
                  },
                  {
                    word: 'and',
                    timestamp_start: '00:02:45.311',
                    timestamp_end: '00:02:45.503',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99627,
                    _id: '67ce9c88ac7e7bbe6c537e7f',
                  },
                ],
                segment_text: 'released something called Find Video, and',
              },
              {
                timestamp_start: '00:02:45.519',
                timestamp_end: '00:02:47.959',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdca',
                words: [
                  {
                    word: "it's",
                    timestamp_start: '00:02:45.519',
                    timestamp_end: '00:02:45.831',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.97248,
                    _id: '67ce9c88ac7e7bbe6c537e80',
                  },
                  {
                    word: 'huge',
                    timestamp_start: '00:02:45.903',
                    timestamp_end: '00:02:46.231',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99858,
                    _id: '67ce9c88ac7e7bbe6c537e81',
                  },
                  {
                    word: 'for',
                    timestamp_start: '00:02:46.303',
                    timestamp_end: '00:02:46.511',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9995,
                    _id: '67ce9c88ac7e7bbe6c537e82',
                  },
                  {
                    word: 'AI',
                    timestamp_start: '00:02:46.543',
                    timestamp_end: '00:02:46.959',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98883,
                    _id: '67ce9c88ac7e7bbe6c537e83',
                  },
                  {
                    word: 'Understanding',
                    timestamp_start: '00:02:47.047',
                    timestamp_end: '00:02:47.327',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99843,
                    _id: '67ce9c88ac7e7bbe6c537e84',
                  },
                  {
                    word: 'emotions.',
                    timestamp_start: '00:02:47.351',
                    timestamp_end: '00:02:47.959',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9907,
                    _id: '67ce9c88ac7e7bbe6c537e85',
                  },
                ],
                segment_text: "it's huge for AI Understanding emotions.",
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f8',
            timestamp_start: '00:02:48.087',
            timestamp_end: '00:02:48.839',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:48.087',
                timestamp_end: '00:02:50.737',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdcb',
                words: [
                  {
                    word: 'Finde',
                    timestamp_start: '00:02:48.087',
                    timestamp_end: '00:02:48.495',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.379,
                    _id: '67ce9c88ac7e7bbe6c537e86',
                  },
                  {
                    word: 'Video.',
                    timestamp_start: '00:02:48.575',
                    timestamp_end: '00:02:48.839',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99666,
                    _id: '67ce9c88ac7e7bbe6c537e87',
                  },
                ],
                segment_text: 'Finde Video.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15f9',
            timestamp_start: '00:02:48.887',
            timestamp_end: '00:02:49.469',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:48.087',
                timestamp_end: '00:02:50.737',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdcb',
                words: [
                  {
                    word: 'Finde',
                    timestamp_start: '00:02:48.087',
                    timestamp_end: '00:02:48.495',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.379,
                    _id: '67ce9c88ac7e7bbe6c537e86',
                  },
                  {
                    word: 'Video.',
                    timestamp_start: '00:02:48.575',
                    timestamp_end: '00:02:48.839',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99666,
                    _id: '67ce9c88ac7e7bbe6c537e87',
                  },
                  {
                    word: 'Okay.',
                    timestamp_start: '00:02:48.887',
                    timestamp_end: '00:02:49.469',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.82347,
                    _id: '67ce9c88ac7e7bbe6c537e88',
                  },
                ],
                segment_text: 'Finde Video. Okay.',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15fa',
            timestamp_start: '00:02:49.607',
            timestamp_end: '00:02:50.481',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:48.087',
                timestamp_end: '00:02:50.737',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdcb',
                words: [
                  {
                    word: 'Finde',
                    timestamp_start: '00:02:48.087',
                    timestamp_end: '00:02:48.495',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.379,
                    _id: '67ce9c88ac7e7bbe6c537e86',
                  },
                  {
                    word: 'Video.',
                    timestamp_start: '00:02:48.575',
                    timestamp_end: '00:02:48.839',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99666,
                    _id: '67ce9c88ac7e7bbe6c537e87',
                  },
                  {
                    word: 'Okay.',
                    timestamp_start: '00:02:48.887',
                    timestamp_end: '00:02:49.469',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.82347,
                    _id: '67ce9c88ac7e7bbe6c537e88',
                  },
                  {
                    word: 'Emotions,',
                    timestamp_start: '00:02:49.607',
                    timestamp_end: '00:02:50.129',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95375,
                    _id: '67ce9c88ac7e7bbe6c537e89',
                  },
                  {
                    word: 'huh?',
                    timestamp_start: '00:02:50.177',
                    timestamp_end: '00:02:50.481',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.81111,
                    _id: '67ce9c88ac7e7bbe6c537e8a',
                  },
                ],
                segment_text: 'Finde Video. Okay. Emotions, huh?',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15fb',
            timestamp_start: '00:02:50.553',
            timestamp_end: '00:02:53.753',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:48.087',
                timestamp_end: '00:02:50.737',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdcb',
                words: [
                  {
                    word: 'Finde',
                    timestamp_start: '00:02:48.087',
                    timestamp_end: '00:02:48.495',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.379,
                    _id: '67ce9c88ac7e7bbe6c537e86',
                  },
                  {
                    word: 'Video.',
                    timestamp_start: '00:02:48.575',
                    timestamp_end: '00:02:48.839',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99666,
                    _id: '67ce9c88ac7e7bbe6c537e87',
                  },
                  {
                    word: 'Okay.',
                    timestamp_start: '00:02:48.887',
                    timestamp_end: '00:02:49.469',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.82347,
                    _id: '67ce9c88ac7e7bbe6c537e88',
                  },
                  {
                    word: 'Emotions,',
                    timestamp_start: '00:02:49.607',
                    timestamp_end: '00:02:50.129',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95375,
                    _id: '67ce9c88ac7e7bbe6c537e89',
                  },
                  {
                    word: 'huh?',
                    timestamp_start: '00:02:50.177',
                    timestamp_end: '00:02:50.481',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.81111,
                    _id: '67ce9c88ac7e7bbe6c537e8a',
                  },
                  {
                    word: 'Tell',
                    timestamp_start: '00:02:50.553',
                    timestamp_end: '00:02:50.737',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99942,
                    _id: '67ce9c88ac7e7bbe6c537e8b',
                  },
                ],
                segment_text: 'Finde Video. Okay. Emotions, huh? Tell',
              },
              {
                timestamp_start: '00:02:50.761',
                timestamp_end: '00:02:52.297',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdcc',
                words: [
                  {
                    word: 'me',
                    timestamp_start: '00:02:50.761',
                    timestamp_end: '00:02:50.849',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99851,
                    _id: '67ce9c88ac7e7bbe6c537e8c',
                  },
                  {
                    word: 'more',
                    timestamp_start: '00:02:50.857',
                    timestamp_end: '00:02:51.001',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99823,
                    _id: '67ce9c88ac7e7bbe6c537e8d',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:02:51.033',
                    timestamp_end: '00:02:51.177',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9984,
                    _id: '67ce9c88ac7e7bbe6c537e8e',
                  },
                  {
                    word: 'that.',
                    timestamp_start: '00:02:51.201',
                    timestamp_end: '00:02:51.505',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9919,
                    _id: '67ce9c88ac7e7bbe6c537e8f',
                  },
                  {
                    word: 'How',
                    timestamp_start: '00:02:51.585',
                    timestamp_end: '00:02:51.753',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99892,
                    _id: '67ce9c88ac7e7bbe6c537e90',
                  },
                  {
                    word: 'do',
                    timestamp_start: '00:02:51.769',
                    timestamp_end: '00:02:51.825',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9947,
                    _id: '67ce9c88ac7e7bbe6c537e91',
                  },
                  {
                    word: 'you',
                    timestamp_start: '00:02:51.825',
                    timestamp_end: '00:02:51.961',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.60005,
                    _id: '67ce9c88ac7e7bbe6c537e92',
                  },
                  {
                    word: 'even',
                    timestamp_start: '00:02:51.993',
                    timestamp_end: '00:02:52.137',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99532,
                    _id: '67ce9c88ac7e7bbe6c537e93',
                  },
                  {
                    word: 'teach',
                    timestamp_start: '00:02:52.161',
                    timestamp_end: '00:02:52.297',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99896,
                    _id: '67ce9c88ac7e7bbe6c537e94',
                  },
                ],
                segment_text: 'me more about that. How do you even teach',
              },
              {
                timestamp_start: '00:02:52.321',
                timestamp_end: '00:02:53.753',
                speaker: 'A',
                version: 0,
                _id: '67ce7d0e151de86a550fcdcd',
                words: [
                  {
                    word: 'your',
                    timestamp_start: '00:02:52.321',
                    timestamp_end: '00:02:52.481',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99232,
                    _id: '67ce9c88ac7e7bbe6c537e95',
                  },
                  {
                    word: 'computer',
                    timestamp_start: '00:02:52.513',
                    timestamp_end: '00:02:52.905',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    _id: '67ce9c88ac7e7bbe6c537e96',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:02:52.945',
                    timestamp_end: '00:02:53.121',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9993,
                    _id: '67ce9c88ac7e7bbe6c537e97',
                  },
                  {
                    word: 'feelings?',
                    timestamp_start: '00:02:53.153',
                    timestamp_end: '00:02:53.753',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99505,
                    _id: '67ce9c88ac7e7bbe6c537e98',
                  },
                ],
                segment_text: 'your computer about feelings?',
              },
            ],
          },
          {
            _id: '67d7a9141f6692c4fb5d15fc',
            timestamp_start: '00:02:53.889',
            timestamp_end: '00:03:00.025',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:53.889',
                timestamp_end: '00:02:56.313',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdce',
                words: [
                  {
                    word: "That's",
                    timestamp_start: '00:02:53.889',
                    timestamp_end: '00:02:54.217',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.80894,
                    _id: '67ce9c88ac7e7bbe6c537e99',
                  },
                  {
                    word: 'the',
                    timestamp_start: '00:02:54.241',
                    timestamp_end: '00:02:54.353',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99923,
                    _id: '67ce9c88ac7e7bbe6c537e9a',
                  },
                  {
                    word: 'really',
                    timestamp_start: '00:02:54.369',
                    timestamp_end: '00:02:54.545',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99864,
                    _id: '67ce9c88ac7e7bbe6c537e9b',
                  },
                  {
                    word: 'cool',
                    timestamp_start: '00:02:54.585',
                    timestamp_end: '00:02:54.809',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9994,
                    _id: '67ce9c88ac7e7bbe6c537e9c',
                  },
                  {
                    word: 'part.',
                    timestamp_start: '00:02:54.857',
                    timestamp_end: '00:02:55.521',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.98533,
                    _id: '67ce9c88ac7e7bbe6c537e9d',
                  },
                  {
                    word: 'Find',
                    timestamp_start: '00:02:55.713',
                    timestamp_end: '00:02:56.113',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.94493,
                    _id: '67ce9c88ac7e7bbe6c537e9e',
                  },
                  {
                    word: 'Video',
                    timestamp_start: '00:02:56.169',
                    timestamp_end: '00:02:56.313',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.95211,
                    _id: '67ce9c88ac7e7bbe6c537e9f',
                  },
                ],
                segment_text: "That's the really cool part. Find Video",
              },
              {
                timestamp_start: '00:02:56.329',
                timestamp_end: '00:02:58.649',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdcf',
                words: [
                  {
                    word: 'is',
                    timestamp_start: '00:02:56.329',
                    timestamp_end: '00:02:56.457',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.997,
                    _id: '67ce9c88ac7e7bbe6c537ea0',
                  },
                  {
                    word: 'a',
                    timestamp_start: '00:02:56.481',
                    timestamp_end: '00:02:56.641',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99948,
                    _id: '67ce9c88ac7e7bbe6c537ea1',
                  },
                  {
                    word: 'massive',
                    timestamp_start: '00:02:56.673',
                    timestamp_end: '00:02:56.985',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99952,
                    _id: '67ce9c88ac7e7bbe6c537ea2',
                  },
                  {
                    word: 'dataset',
                    timestamp_start: '00:02:57.025',
                    timestamp_end: '00:02:57.441',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.31317,
                    _id: '67ce9c88ac7e7bbe6c537ea3',
                  },
                  {
                    word: 'of',
                    timestamp_start: '00:02:57.473',
                    timestamp_end: '00:02:57.641',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99954,
                    _id: '67ce9c88ac7e7bbe6c537ea4',
                  },
                  {
                    word: 'YouTube',
                    timestamp_start: '00:02:57.673',
                    timestamp_end: '00:02:58.073',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99447,
                    _id: '67ce9c88ac7e7bbe6c537ea5',
                  },
                  {
                    word: 'videos,',
                    timestamp_start: '00:02:58.129',
                    timestamp_end: '00:02:58.649',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99914,
                    _id: '67ce9c88ac7e7bbe6c537ea6',
                  },
                ],
                segment_text: 'is a massive dataset of YouTube videos,',
              },
              {
                timestamp_start: '00:02:58.777',
                timestamp_end: '00:03:00.025',
                speaker: 'B',
                version: 0,
                _id: '67ce7d0e151de86a550fcdd0',
                words: [
                  {
                    word: 'but',
                    timestamp_start: '00:02:58.777',
                    timestamp_end: '00:02:58.993',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99894,
                    _id: '67ce9c88ac7e7bbe6c537ea7',
                  },
                  {
                    word: "it's",
                    timestamp_start: '00:02:59.009',
                    timestamp_end: '00:02:59.177',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.7131,
                    _id: '67ce9c88ac7e7bbe6c537ea8',
                  },
                  {
                    word: 'not',
                    timestamp_start: '00:02:59.201',
                    timestamp_end: '00:02:59.361',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.9997,
                    _id: '67ce9c88ac7e7bbe6c537ea9',
                  },
                  {
                    word: 'just',
                    timestamp_start: '00:02:59.393',
                    timestamp_end: '00:02:59.585',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99904,
                    _id: '67ce9c88ac7e7bbe6c537eaa',
                  },
                  {
                    word: 'about',
                    timestamp_start: '00:02:59.625',
                    timestamp_end: '00:02:59.753',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99865,
                    _id: '67ce9c88ac7e7bbe6c537eab',
                  },
                  {
                    word: 'what',
                    timestamp_start: '00:02:59.769',
                    timestamp_end: '00:02:59.921',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99747,
                    _id: '67ce9c88ac7e7bbe6c537eac',
                  },
                  {
                    word: 'people.',
                    timestamp_start: '00:02:59.953',
                    timestamp_end: '00:03:00.025',
                    version: 0,
                    speaker: 'B',
                    confidence: 0.99239,
                    _id: '67ce9c88ac7e7bbe6c537ead',
                  },
                ],
                segment_text: "but it's not just about what people.",
              },
            ],
          },
        ],
      },
    ],
    metadata: {
      total: 6,
      page: 1,
      limit: 10,
      total_pages: 1,
      from_: 1,
      to: 6,
    },
  };

  useEffect(() => {
    if (
      !transcriptParagraphs ||
      transcriptParagraphs?.pages[0].data.length === 0
    ) {
      // setCallParagraph(false);
      return;
    }

    const data = transcriptParagraphs.pages
      .flatMap((queryPage) => queryPage.data)
      .map((item) => {
        return {
          language_code: '',
          segments: item.segments,
          timestamp_text: item.text,
        };
      });

    const currentPage = transcriptParagraphs.pages
      .map((page) => page.metadata.page)
      .at(-1);

    const totalPage = transcriptParagraphs.pages[0].metadata.total_pages;

    const combinedData = [...initalTranscript, ...data];

    persistVideoTranscriptIDB(id!, false, currentPage!, combinedData);

    setStatus('complete');

    setTranscription(combinedData);

    if (currentPage && Number(currentPage!) === totalPage) {
      // setCallParagraph(false);
      persistVideoTranscriptIDB(id!, true, currentPage!, combinedData);
      setisTranscriptionComplete(true);
      return;
    }

    if (isParagraphHasNextPage) {
      fetchNextPageParagraphs();
    }
  }, [transcriptParagraphs]);

  useEffect(() => {
    const populatedData = populateWords(testData.data);

    console.log({ populatedData });

    const segments = populatedData
      .map((item) => item.sentences.map((sentence) => sentence.segments))
      .flat(2);

    console.log({ segments });

    const sentences = populatedData.map((item) => item.sentences).flat(1);

    console.log({ sentences });

    const populatedSegments = populateSegments(segments);
    console.log({ populatedSegments });

    setTranscriptByParagraphs(populatedData);
    setTranscriptBySegments(populatedSegments);
    setCloseCaptionDetails(populatedSegments);

    const data = paragraphData?.pages.flatMap((queryPage) => queryPage.data);

    if (!data) return;

    // const populatedData = populateWords(data);

    // console.log({ populatedData });

    // const segments = populatedData
    //   .map((item) => item.sentences.map((sentence) => sentence.segments))
    //   .flat(2);

    // console.log({ segments });

    // const populatedSegments = populateSegments(segments);
    // console.log({ populatedSegments });

    // setTranscriptByParagraphs(populatedData);
    // setTranscriptBySegments(populatedSegments);
    // setCloseCaptionDetails(populatedSegments);

    if (isParagraphHasNextPage1) {
      fetchNextPageParagraphs1();
    }
  }, [paragraphData]);

  useEffect(() => {
    if (!user?.salina_walkthrough && fileId) {
      if (translationLanguage !== null || translationService !== null) {
        setIsTourOpen(false);
      } else {
        setIsTourOpen(true);
      }
    }
  }, [user?.salina_walkthrough, fileId]);

  // if (
  //   (!audioVideoLinks && !isLoadingGetVideoApi) ||
  //   ((fileId === null ||
  //     fileId === '' ||
  //     fileId === undefined ||
  //     fileId === 'null') &&
  //     !isInTranscriptionRoute)
  // )
  //   return <ErrorPage />;
  if (isTranscriptionApiError && isInTranscriptionRoute) {
    return <ErrorPage />;
  }

  return (
    <div className="w-full h-full bg-red-500/0" ref={parentRef}>
      {/* <VideoTranscriptionHeader /> */}
      <TranscriptionsHeader />
      <div className="flex flex-col bg-red-500/0 h-[calc(100svh-3rem)]">
        <ResizablePanelGroup direction="horizontal" className="">
          <ResizablePanel minSize={50}>
            <VideoTranscriptionContainer
              transcription={transcription}
              parsedCloseCaption={parsedCloseCaption}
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
              className={cn(
                'bg-stroke-card z-50',
                !showVideo &&
                  !showChatroom &&
                  !showNotes &&
                  !showTranscriptWithCC &&
                  'sr-only',
              )}
            />
          )}

          <ResizablePanel
            className={cn('', !showVideo && 'sr-only')}
            defaultSize={resizablePanelWidth({ sizeContainer: 'default' })}
            minSize={resizablePanelWidth({ sizeContainer: 'min' })}
            maxSize={resizablePanelWidth({ sizeContainer: 'max' })}
          >
            <SidebarComponent className="w-full h-full" isVisible={showVideo}>
              <TranscriptVideoUpload />
            </SidebarComponent>
          </ResizablePanel>

          {showChatroom && (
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
              <div
                className={cn(
                  'w-full h-full',
                  !isNotesClicked && 'border-l border-stroke-card',
                )}
              >
                <SidebarComponent>
                  <TranscriptNotes />
                </SidebarComponent>
              </div>
            </ResizablePanel>
          )}
          {showTranscriptWithCC && makewithsalinaroute && (
            <ResizablePanel defaultSize={30} minSize={33} maxSize={40}>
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
      {showOnboardingVideo && !fileId && (
        <Modal
          rootClassName="!bg-transparent fixed left-[5%] bottom-[5%] flex justify-start items-end"
          className="border shadow-xl border-stroke-card"
          open={showOnboardingVideo}
          onClose={() => setShowOnboardingVideo(false)}
          children={<VideoPipModal />}
        />
      )}
      {isFindAndReplaceModalOpen && (
        <FindAndReplaceModal parentRef={parentRef} />
      )}
    </div>
  );
};

export default memo(VideoTranscription);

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
    setVersionHistory,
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
    'setVersionHistory',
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
  const { getInfiniteTranscripts, getVersionHistory } = syncTranscript();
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
      process_id: '67da454a6c58acbdec705ae4',
      page: 1,
      per_page: 10,
    },
  });

  const {
    data: segmentData,
    hasNextPage: isSegmentHasNextPage,
    fetchNextPage: fetchNextPageSegments,
    refetch: refetchSegments,
  } = getInfiniteSegments({
    payload: {
      process_id: '67da454a6c58acbdec705ae4',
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

  useEffect(() => {
    const fetchVersionHistory = async () => {
      if (paragraphData) {
        const transcriptVersion = await getVersionHistory({
          process_id: '67da454a6c58acbdec705ae4',
        });

        setVersionHistory(transcriptVersion.data.reverse());
      }
    };

    fetchVersionHistory();
  }, [paragraphData]);

  const testData = {
    success: true,
    server_response: 'ok',
    data: [
      {
        _id: '67da4576ee6bb1199427c3a0',
        timestamp_start: '00:00:07.255',
        timestamp_end: '00:00:53.095',
        version: 0,
        sentences: [
          {
            _id: '67da4576ee6bb1199427c3a7',
            timestamp_start: '00:00:07.255',
            timestamp_end: '00:00:14.035',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:07.255',
                timestamp_end: '00:00:10.871',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c089',
                words: [
                  {
                    timestamp_start: '00:00:07.255',
                    timestamp_end: '00:00:07.535',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99857,
                    timestamp_text: 'In',
                    _id: '67da456cee6bb1199427c0f5',
                  },
                  {
                    timestamp_start: '00:00:07.615',
                    timestamp_end: '00:00:07.927',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99909,
                    timestamp_text: 'April',
                    _id: '67da456cee6bb1199427c0f6',
                  },
                  {
                    timestamp_start: '00:00:07.991',
                    timestamp_end: '00:00:09.343',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99897,
                    timestamp_text: '1961,',
                    _id: '67da456cee6bb1199427c0f7',
                  },
                  {
                    timestamp_start: '00:00:09.439',
                    timestamp_end: '00:00:09.719',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99954,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c0f8',
                  },
                  {
                    timestamp_start: '00:00:09.767',
                    timestamp_end: '00:00:10.231',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99418,
                    timestamp_text: 'sixth',
                    _id: '67da456cee6bb1199427c0f9',
                  },
                  {
                    timestamp_start: '00:00:10.343',
                    timestamp_end: '00:00:10.871',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99854,
                    timestamp_text: 'Soviet',
                    _id: '67da456cee6bb1199427c0fa',
                  },
                ],
                timestamp_text: 'In April 1961, the sixth Soviet',
              },
              {
                timestamp_start: '00:00:10.943',
                timestamp_end: '00:00:13.383',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08a',
                words: [
                  {
                    timestamp_start: '00:00:10.943',
                    timestamp_end: '00:00:11.671',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9983,
                    timestamp_text: 'Antarctic',
                    _id: '67da456cee6bb1199427c0fb',
                  },
                  {
                    timestamp_start: '00:00:11.743',
                    timestamp_end: '00:00:12.351',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99923,
                    timestamp_text: 'Expedition',
                    _id: '67da456cee6bb1199427c0fc',
                  },
                  {
                    timestamp_start: '00:00:12.463',
                    timestamp_end: '00:00:12.687',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99985,
                    timestamp_text: 'took',
                    _id: '67da456cee6bb1199427c0fd',
                  },
                  {
                    timestamp_start: '00:00:12.711',
                    timestamp_end: '00:00:12.895',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99943,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c0fe',
                  },
                  {
                    timestamp_start: '00:00:12.935',
                    timestamp_end: '00:00:13.383',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99842,
                    timestamp_text: 'harrowing',
                    _id: '67da456cee6bb1199427c0ff',
                  },
                ],
                timestamp_text: 'Antarctic Expedition took a harrowing',
              },
              {
                timestamp_start: '00:00:13.439',
                timestamp_end: '00:00:17.759',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08b',
                words: [
                  {
                    timestamp_start: '00:00:13.439',
                    timestamp_end: '00:00:14.035',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95908,
                    timestamp_text: 'turn.',
                    _id: '67da456cee6bb1199427c100',
                  },
                ],
                timestamp_text: 'turn.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3a8',
            timestamp_start: '00:00:14.455',
            timestamp_end: '00:00:14.959',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:13.439',
                timestamp_end: '00:00:17.759',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08b',
                words: [
                  {
                    timestamp_start: '00:00:14.455',
                    timestamp_end: '00:00:14.959',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99724,
                    timestamp_text: 'Dr.',
                    _id: '67da456cee6bb1199427c101',
                  },
                ],
                timestamp_text: 'Dr.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3a9',
            timestamp_start: '00:00:15.007',
            timestamp_end: '00:00:24.955',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:13.439',
                timestamp_end: '00:00:17.759',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08b',
                words: [
                  {
                    timestamp_start: '00:00:15.007',
                    timestamp_end: '00:00:15.503',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.93016,
                    timestamp_text: 'Leonid',
                    _id: '67da456cee6bb1199427c102',
                  },
                  {
                    timestamp_start: '00:00:15.559',
                    timestamp_end: '00:00:16.431',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.28299,
                    timestamp_text: 'Rozov,',
                    _id: '67da456cee6bb1199427c103',
                  },
                  {
                    timestamp_start: '00:00:16.583',
                    timestamp_end: '00:00:16.847',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99699,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c104',
                  },
                  {
                    timestamp_start: '00:00:16.871',
                    timestamp_end: '00:00:17.367',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.41669,
                    timestamp_text: "team's",
                    _id: '67da456cee6bb1199427c105',
                  },
                  {
                    timestamp_start: '00:00:17.471',
                    timestamp_end: '00:00:17.759',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9998,
                    timestamp_text: 'only',
                    _id: '67da456cee6bb1199427c106',
                  },
                ],
                timestamp_text: "Leonid Rozov, the team's only",
              },
              {
                timestamp_start: '00:00:17.807',
                timestamp_end: '00:00:20.503',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08c',
                words: [
                  {
                    timestamp_start: '00:00:17.807',
                    timestamp_end: '00:00:18.543',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99815,
                    timestamp_text: 'physician,',
                    _id: '67da456cee6bb1199427c107',
                  },
                  {
                    timestamp_start: '00:00:18.679',
                    timestamp_end: '00:00:19.127',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99801,
                    timestamp_text: 'began',
                    _id: '67da456cee6bb1199427c108',
                  },
                  {
                    timestamp_start: '00:00:19.191',
                    timestamp_end: '00:00:19.607',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99894,
                    timestamp_text: 'feeling',
                    _id: '67da456cee6bb1199427c109',
                  },
                  {
                    timestamp_start: '00:00:19.671',
                    timestamp_end: '00:00:20.087',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99964,
                    timestamp_text: 'weak',
                    _id: '67da456cee6bb1199427c10a',
                  },
                  {
                    timestamp_start: '00:00:20.191',
                    timestamp_end: '00:00:20.503',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99981,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c10b',
                  },
                ],
                timestamp_text: 'physician, began feeling weak and',
              },
              {
                timestamp_start: '00:00:20.559',
                timestamp_end: '00:00:23.999',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08d',
                words: [
                  {
                    timestamp_start: '00:00:20.559',
                    timestamp_end: '00:00:21.303',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99985,
                    timestamp_text: 'feverish',
                    _id: '67da456cee6bb1199427c10c',
                  },
                  {
                    timestamp_start: '00:00:21.439',
                    timestamp_end: '00:00:21.687',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99958,
                    timestamp_text: 'with',
                    _id: '67da456cee6bb1199427c10d',
                  },
                  {
                    timestamp_start: '00:00:21.711',
                    timestamp_end: '00:00:21.895',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99095,
                    timestamp_text: 'an',
                    _id: '67da456cee6bb1199427c10e',
                  },
                  {
                    timestamp_start: '00:00:21.935',
                    timestamp_end: '00:00:22.831',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.52075,
                    timestamp_text: 'excruciating',
                    _id: '67da456cee6bb1199427c10f',
                  },
                  {
                    timestamp_start: '00:00:22.903',
                    timestamp_end: '00:00:23.375',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9999,
                    timestamp_text: 'pain',
                    _id: '67da456cee6bb1199427c110',
                  },
                  {
                    timestamp_start: '00:00:23.495',
                    timestamp_end: '00:00:23.751',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99907,
                    timestamp_text: 'in',
                    _id: '67da456cee6bb1199427c111',
                  },
                  {
                    timestamp_start: '00:00:23.783',
                    timestamp_end: '00:00:23.999',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9993,
                    timestamp_text: 'his',
                    _id: '67da456cee6bb1199427c112',
                  },
                ],
                timestamp_text: 'feverish with an excruciating pain in his',
              },
              {
                timestamp_start: '00:00:24.047',
                timestamp_end: '00:00:28.195',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08e',
                words: [
                  {
                    timestamp_start: '00:00:24.047',
                    timestamp_end: '00:00:24.303',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99905,
                    timestamp_text: 'right',
                    _id: '67da456cee6bb1199427c113',
                  },
                  {
                    timestamp_start: '00:00:24.359',
                    timestamp_end: '00:00:24.955',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99898,
                    timestamp_text: 'side.',
                    _id: '67da456cee6bb1199427c114',
                  },
                ],
                timestamp_text: 'right side.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3aa',
            timestamp_start: '00:00:26.275',
            timestamp_end: '00:00:34.535',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:24.047',
                timestamp_end: '00:00:28.195',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08e',
                words: [
                  {
                    timestamp_start: '00:00:26.275',
                    timestamp_end: '00:00:26.587',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99958,
                    timestamp_text: 'After',
                    _id: '67da456cee6bb1199427c115',
                  },
                  {
                    timestamp_start: '00:00:26.611',
                    timestamp_end: '00:00:26.723',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99898,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c116',
                  },
                  {
                    timestamp_start: '00:00:26.739',
                    timestamp_end: '00:00:26.915',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9997,
                    timestamp_text: 'few',
                    _id: '67da456cee6bb1199427c117',
                  },
                  {
                    timestamp_start: '00:00:26.955',
                    timestamp_end: '00:00:27.395',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'days',
                    _id: '67da456cee6bb1199427c118',
                  },
                  {
                    timestamp_start: '00:00:27.515',
                    timestamp_end: '00:00:27.747',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99955,
                    timestamp_text: 'it',
                    _id: '67da456cee6bb1199427c119',
                  },
                  {
                    timestamp_start: '00:00:27.771',
                    timestamp_end: '00:00:28.195',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99827,
                    timestamp_text: 'became',
                    _id: '67da456cee6bb1199427c11a',
                  },
                ],
                timestamp_text: 'After a few days it became',
              },
              {
                timestamp_start: '00:00:28.275',
                timestamp_end: '00:00:31.051',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c08f',
                words: [
                  {
                    timestamp_start: '00:00:28.275',
                    timestamp_end: '00:00:28.659',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99991,
                    timestamp_text: 'clear',
                    _id: '67da456cee6bb1199427c11b',
                  },
                  {
                    timestamp_start: '00:00:28.747',
                    timestamp_end: '00:00:28.947',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99497,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c11c',
                  },
                  {
                    timestamp_start: '00:00:28.971',
                    timestamp_end: '00:00:29.131',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99948,
                    timestamp_text: 'he',
                    _id: '67da456cee6bb1199427c11d',
                  },
                  {
                    timestamp_start: '00:00:29.163',
                    timestamp_end: '00:00:29.475',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99892,
                    timestamp_text: 'had',
                    _id: '67da456cee6bb1199427c11e',
                  },
                  {
                    timestamp_start: '00:00:29.555',
                    timestamp_end: '00:00:30.659',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98102,
                    timestamp_text: 'appendicitis,',
                    _id: '67da456cee6bb1199427c11f',
                  },
                  {
                    timestamp_start: '00:00:30.787',
                    timestamp_end: '00:00:31.051',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99219,
                    timestamp_text: 'an',
                    _id: '67da456cee6bb1199427c120',
                  },
                ],
                timestamp_text: 'clear that he had appendicitis, an',
              },
              {
                timestamp_start: '00:00:31.083',
                timestamp_end: '00:00:33.859',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c090',
                words: [
                  {
                    timestamp_start: '00:00:31.083',
                    timestamp_end: '00:00:31.539',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99983,
                    timestamp_text: 'infection',
                    _id: '67da456cee6bb1199427c121',
                  },
                  {
                    timestamp_start: '00:00:31.627',
                    timestamp_end: '00:00:31.851',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99862,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c122',
                  },
                  {
                    timestamp_start: '00:00:31.883',
                    timestamp_end: '00:00:32.099',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98429,
                    timestamp_text: 'can',
                    _id: '67da456cee6bb1199427c123',
                  },
                  {
                    timestamp_start: '00:00:32.147',
                    timestamp_end: '00:00:32.419',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9917,
                    timestamp_text: 'cause',
                    _id: '67da456cee6bb1199427c124',
                  },
                  {
                    timestamp_start: '00:00:32.467',
                    timestamp_end: '00:00:32.699',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99894,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c125',
                  },
                  {
                    timestamp_start: '00:00:32.747',
                    timestamp_end: '00:00:33.451',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c126',
                  },
                  {
                    timestamp_start: '00:00:33.563',
                    timestamp_end: '00:00:33.859',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99786,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c127',
                  },
                ],
                timestamp_text: 'infection that can cause the appendix to',
              },
              {
                timestamp_start: '00:00:33.907',
                timestamp_end: '00:00:37.355',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c091',
                words: [
                  {
                    timestamp_start: '00:00:33.907',
                    timestamp_end: '00:00:34.535',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9988,
                    timestamp_text: 'burst.',
                    _id: '67da456cee6bb1199427c128',
                  },
                ],
                timestamp_text: 'burst.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3ab',
            timestamp_start: '00:00:35.035',
            timestamp_end: '00:00:40.735',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:33.907',
                timestamp_end: '00:00:37.355',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c091',
                words: [
                  {
                    timestamp_start: '00:00:35.035',
                    timestamp_end: '00:00:35.467',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99204,
                    timestamp_text: 'And',
                    _id: '67da456cee6bb1199427c129',
                  },
                  {
                    timestamp_start: '00:00:35.531',
                    timestamp_end: '00:00:36.123',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.35664,
                    timestamp_text: 'Rogozov',
                    _id: '67da456cee6bb1199427c12a',
                  },
                  {
                    timestamp_start: '00:00:36.179',
                    timestamp_end: '00:00:36.651',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96224,
                    timestamp_text: 'knew',
                    _id: '67da456cee6bb1199427c12b',
                  },
                  {
                    timestamp_start: '00:00:36.763',
                    timestamp_end: '00:00:36.987',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99714,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c12c',
                  },
                  {
                    timestamp_start: '00:00:37.011',
                    timestamp_end: '00:00:37.147',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99966,
                    timestamp_text: 'if',
                    _id: '67da456cee6bb1199427c12d',
                  },
                  {
                    timestamp_start: '00:00:37.171',
                    timestamp_end: '00:00:37.355',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99876,
                    timestamp_text: 'his',
                    _id: '67da456cee6bb1199427c12e',
                  },
                ],
                timestamp_text: 'And Rogozov knew that if his',
              },
              {
                timestamp_start: '00:00:37.395',
                timestamp_end: '00:00:39.723',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c092',
                words: [
                  {
                    timestamp_start: '00:00:37.395',
                    timestamp_end: '00:00:37.955',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99989,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c12f',
                  },
                  {
                    timestamp_start: '00:00:38.035',
                    timestamp_end: '00:00:38.299',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99666,
                    timestamp_text: 'did',
                    _id: '67da456cee6bb1199427c130',
                  },
                  {
                    timestamp_start: '00:00:38.347',
                    timestamp_end: '00:00:38.859',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99429,
                    timestamp_text: 'rupture,',
                    _id: '67da456cee6bb1199427c131',
                  },
                  {
                    timestamp_start: '00:00:38.947',
                    timestamp_end: '00:00:39.147',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99949,
                    timestamp_text: 'it',
                    _id: '67da456cee6bb1199427c132',
                  },
                  {
                    timestamp_start: '00:00:39.171',
                    timestamp_end: '00:00:39.331',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99615,
                    timestamp_text: 'would',
                    _id: '67da456cee6bb1199427c133',
                  },
                  {
                    timestamp_start: '00:00:39.363',
                    timestamp_end: '00:00:39.723',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99922,
                    timestamp_text: 'likely',
                    _id: '67da456cee6bb1199427c134',
                  },
                ],
                timestamp_text: 'appendix did rupture, it would likely',
              },
              {
                timestamp_start: '00:00:39.819',
                timestamp_end: '00:00:43.571',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c093',
                words: [
                  {
                    timestamp_start: '00:00:39.819',
                    timestamp_end: '00:00:40.099',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99905,
                    timestamp_text: 'kill',
                    _id: '67da456cee6bb1199427c135',
                  },
                  {
                    timestamp_start: '00:00:40.147',
                    timestamp_end: '00:00:40.735',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99402,
                    timestamp_text: 'him.',
                    _id: '67da456cee6bb1199427c136',
                  },
                ],
                timestamp_text: 'kill him.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3ac',
            timestamp_start: '00:00:41.315',
            timestamp_end: '00:00:48.775',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:39.819',
                timestamp_end: '00:00:43.571',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c093',
                words: [
                  {
                    timestamp_start: '00:00:41.315',
                    timestamp_end: '00:00:41.723',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99976,
                    timestamp_text: 'Outside',
                    _id: '67da456cee6bb1199427c137',
                  },
                  {
                    timestamp_start: '00:00:41.779',
                    timestamp_end: '00:00:41.971',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99495,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c138',
                  },
                  {
                    timestamp_start: '00:00:42.003',
                    timestamp_end: '00:00:42.451',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.94493,
                    timestamp_text: 'blizzard',
                    _id: '67da456cee6bb1199427c139',
                  },
                  {
                    timestamp_start: '00:00:42.523',
                    timestamp_end: '00:00:43.115',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98637,
                    timestamp_text: 'raged',
                    _id: '67da456cee6bb1199427c13a',
                  },
                  {
                    timestamp_start: '00:00:43.275',
                    timestamp_end: '00:00:43.571',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99808,
                    timestamp_text: 'making',
                    _id: '67da456cee6bb1199427c13b',
                  },
                ],
                timestamp_text: 'Outside a blizzard raged making',
              },
              {
                timestamp_start: '00:00:43.603',
                timestamp_end: '00:00:45.867',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c094',
                words: [
                  {
                    timestamp_start: '00:00:43.603',
                    timestamp_end: '00:00:43.795',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9997,
                    timestamp_text: 'it',
                    _id: '67da456cee6bb1199427c13c',
                  },
                  {
                    timestamp_start: '00:00:43.835',
                    timestamp_end: '00:00:44.259',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99959,
                    timestamp_text: 'dangerous',
                    _id: '67da456cee6bb1199427c13d',
                  },
                  {
                    timestamp_start: '00:00:44.307',
                    timestamp_end: '00:00:44.443',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99657,
                    timestamp_text: 'for',
                    _id: '67da456cee6bb1199427c13e',
                  },
                  {
                    timestamp_start: '00:00:44.459',
                    timestamp_end: '00:00:44.611',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99794,
                    timestamp_text: 'him',
                    _id: '67da456cee6bb1199427c13f',
                  },
                  {
                    timestamp_start: '00:00:44.643',
                    timestamp_end: '00:00:44.787',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99703,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c140',
                  },
                  {
                    timestamp_start: '00:00:44.811',
                    timestamp_end: '00:00:44.995',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99879,
                    timestamp_text: 'leave',
                    _id: '67da456cee6bb1199427c141',
                  },
                  {
                    timestamp_start: '00:00:45.035',
                    timestamp_end: '00:00:45.211',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99064,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c142',
                  },
                  {
                    timestamp_start: '00:00:45.243',
                    timestamp_end: '00:00:45.867',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9995,
                    timestamp_text: 'station',
                    _id: '67da456cee6bb1199427c143',
                  },
                ],
                timestamp_text: 'it dangerous for him to leave the station',
              },
              {
                timestamp_start: '00:00:46.011',
                timestamp_end: '00:00:49.731',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c095',
                words: [
                  {
                    timestamp_start: '00:00:46.011',
                    timestamp_end: '00:00:46.291',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9989,
                    timestamp_text: 'or',
                    _id: '67da456cee6bb1199427c144',
                  },
                  {
                    timestamp_start: '00:00:46.323',
                    timestamp_end: '00:00:46.467',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95715,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c145',
                  },
                  {
                    timestamp_start: '00:00:46.491',
                    timestamp_end: '00:00:46.699',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99809,
                    timestamp_text: 'have',
                    _id: '67da456cee6bb1199427c146',
                  },
                  {
                    timestamp_start: '00:00:46.747',
                    timestamp_end: '00:00:47.099',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99459,
                    timestamp_text: 'anyone',
                    _id: '67da456cee6bb1199427c147',
                  },
                  {
                    timestamp_start: '00:00:47.147',
                    timestamp_end: '00:00:47.611',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99284,
                    timestamp_text: 'else',
                    _id: '67da456cee6bb1199427c148',
                  },
                  {
                    timestamp_start: '00:00:47.723',
                    timestamp_end: '00:00:48.139',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9988,
                    timestamp_text: 'travel',
                    _id: '67da456cee6bb1199427c149',
                  },
                  {
                    timestamp_start: '00:00:48.187',
                    timestamp_end: '00:00:48.775',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99744,
                    timestamp_text: 'in.',
                    _id: '67da456cee6bb1199427c14a',
                  },
                ],
                timestamp_text: 'or to have anyone else travel in.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3ad',
            timestamp_start: '00:00:49.155',
            timestamp_end: '00:00:53.095',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:46.011',
                timestamp_end: '00:00:49.731',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c095',
                words: [
                  {
                    timestamp_start: '00:00:49.155',
                    timestamp_end: '00:00:49.731',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99579,
                    timestamp_text: 'So',
                    _id: '67da456cee6bb1199427c14b',
                  },
                ],
                timestamp_text: 'So',
              },
              {
                timestamp_start: '00:00:49.843',
                timestamp_end: '00:00:53.885',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c096',
                words: [
                  {
                    timestamp_start: '00:00:49.843',
                    timestamp_end: '00:00:50.531',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.40827,
                    timestamp_text: 'Rozov',
                    _id: '67da456cee6bb1199427c14c',
                  },
                  {
                    timestamp_start: '00:00:50.603',
                    timestamp_end: '00:00:50.987',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99837,
                    timestamp_text: 'faced',
                    _id: '67da456cee6bb1199427c14d',
                  },
                  {
                    timestamp_start: '00:00:51.051',
                    timestamp_end: '00:00:51.299',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99758,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c14e',
                  },
                  {
                    timestamp_start: '00:00:51.347',
                    timestamp_end: '00:00:51.675',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9937,
                    timestamp_text: 'gut',
                    _id: '67da456cee6bb1199427c14f',
                  },
                  {
                    timestamp_start: '00:00:51.755',
                    timestamp_end: '00:00:52.363',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9917,
                    timestamp_text: 'wrenching',
                    _id: '67da456cee6bb1199427c150',
                  },
                  {
                    timestamp_start: '00:00:52.459',
                    timestamp_end: '00:00:53.095',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.86142,
                    timestamp_text: 'choice.',
                    _id: '67da456cee6bb1199427c151',
                  },
                ],
                timestamp_text: 'Rozov faced a gut wrenching choice.',
              },
            ],
          },
        ],
      },
      {
        _id: '67da4576ee6bb1199427c3a1',
        timestamp_start: '00:00:53.525',
        timestamp_end: '00:01:39.539',
        version: 0,
        sentences: [
          {
            _id: '67da4576ee6bb1199427c3ae',
            timestamp_start: '00:00:53.525',
            timestamp_end: '00:01:00.825',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:49.843',
                timestamp_end: '00:00:53.885',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c096',
                words: [
                  {
                    timestamp_start: '00:00:53.525',
                    timestamp_end: '00:00:53.885',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99864,
                    timestamp_text: 'Wait',
                    _id: '67da456cee6bb1199427c152',
                  },
                ],
                timestamp_text: 'Wait',
              },
              {
                timestamp_start: '00:00:53.925',
                timestamp_end: '00:00:56.949',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c097',
                words: [
                  {
                    timestamp_start: '00:00:53.925',
                    timestamp_end: '00:00:54.101',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99976,
                    timestamp_text: 'for',
                    _id: '67da456cee6bb1199427c153',
                  },
                  {
                    timestamp_start: '00:00:54.133',
                    timestamp_end: '00:00:54.349',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99987,
                    timestamp_text: 'help',
                    _id: '67da456cee6bb1199427c154',
                  },
                  {
                    timestamp_start: '00:00:54.397',
                    timestamp_end: '00:00:54.581',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99973,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c155',
                  },
                  {
                    timestamp_start: '00:00:54.613',
                    timestamp_end: '00:00:54.853',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99912,
                    timestamp_text: 'may',
                    _id: '67da456cee6bb1199427c156',
                  },
                  {
                    timestamp_start: '00:00:54.909',
                    timestamp_end: '00:00:55.197',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99965,
                    timestamp_text: 'never',
                    _id: '67da456cee6bb1199427c157',
                  },
                  {
                    timestamp_start: '00:00:55.261',
                    timestamp_end: '00:00:55.773',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99975,
                    timestamp_text: 'come',
                    _id: '67da456cee6bb1199427c158',
                  },
                  {
                    timestamp_start: '00:00:55.909',
                    timestamp_end: '00:00:56.229',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99804,
                    timestamp_text: 'or',
                    _id: '67da456cee6bb1199427c159',
                  },
                  {
                    timestamp_start: '00:00:56.277',
                    timestamp_end: '00:00:56.605',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99986,
                    timestamp_text: 'cut',
                    _id: '67da456cee6bb1199427c15a',
                  },
                  {
                    timestamp_start: '00:00:56.685',
                    timestamp_end: '00:00:56.949',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99925,
                    timestamp_text: 'open',
                    _id: '67da456cee6bb1199427c15b',
                  },
                ],
                timestamp_text: 'for help that may never come or cut open',
              },
              {
                timestamp_start: '00:00:56.997',
                timestamp_end: '00:00:59.861',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c098',
                words: [
                  {
                    timestamp_start: '00:00:56.997',
                    timestamp_end: '00:00:57.229',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99952,
                    timestamp_text: 'his',
                    _id: '67da456cee6bb1199427c15c',
                  },
                  {
                    timestamp_start: '00:00:57.277',
                    timestamp_end: '00:00:57.605',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99831,
                    timestamp_text: 'own',
                    _id: '67da456cee6bb1199427c15d',
                  },
                  {
                    timestamp_start: '00:00:57.685',
                    timestamp_end: '00:00:58.309',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99929,
                    timestamp_text: 'abdomen',
                    _id: '67da456cee6bb1199427c15e',
                  },
                  {
                    timestamp_start: '00:00:58.397',
                    timestamp_end: '00:00:58.645',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99928,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c15f',
                  },
                  {
                    timestamp_start: '00:00:58.685',
                    timestamp_end: '00:00:59.037',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    timestamp_text: 'remove',
                    _id: '67da456cee6bb1199427c160',
                  },
                  {
                    timestamp_start: '00:00:59.101',
                    timestamp_end: '00:00:59.277',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99932,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c161',
                  },
                  {
                    timestamp_start: '00:00:59.301',
                    timestamp_end: '00:00:59.861',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.83746,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c162',
                  },
                ],
                timestamp_text: 'his own abdomen and remove the appendix',
              },
              {
                timestamp_start: '00:00:59.933',
                timestamp_end: '00:01:04.021',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c099',
                words: [
                  {
                    timestamp_start: '00:00:59.933',
                    timestamp_end: '00:01:00.825',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99727,
                    timestamp_text: 'himself.',
                    _id: '67da456cee6bb1199427c163',
                  },
                ],
                timestamp_text: 'himself.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3af',
            timestamp_start: '00:01:01.525',
            timestamp_end: '00:01:08.053',
            version: 0,
            segments: [
              {
                timestamp_start: '00:00:59.933',
                timestamp_end: '00:01:04.021',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c099',
                words: [
                  {
                    timestamp_start: '00:01:01.525',
                    timestamp_end: '00:01:02.005',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    timestamp_text: 'While',
                    _id: '67da456cee6bb1199427c164',
                  },
                  {
                    timestamp_start: '00:01:02.085',
                    timestamp_end: '00:01:02.837',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.28103,
                    timestamp_text: 'Rgozovs',
                    _id: '67da456cee6bb1199427c165',
                  },
                  {
                    timestamp_start: '00:01:02.901',
                    timestamp_end: '00:01:03.693',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99878,
                    timestamp_text: 'predicament',
                    _id: '67da456cee6bb1199427c166',
                  },
                  {
                    timestamp_start: '00:01:03.789',
                    timestamp_end: '00:01:04.021',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99952,
                    timestamp_text: 'may',
                    _id: '67da456cee6bb1199427c167',
                  },
                ],
                timestamp_text: 'While Rgozovs predicament may',
              },
              {
                timestamp_start: '00:01:04.053',
                timestamp_end: '00:01:07.133',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c09a',
                words: [
                  {
                    timestamp_start: '00:01:04.053',
                    timestamp_end: '00:01:04.221',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99707,
                    timestamp_text: 'have',
                    _id: '67da456cee6bb1199427c168',
                  },
                  {
                    timestamp_start: '00:01:04.253',
                    timestamp_end: '00:01:04.469',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99952,
                    timestamp_text: 'been',
                    _id: '67da456cee6bb1199427c169',
                  },
                  {
                    timestamp_start: '00:01:04.517',
                    timestamp_end: '00:01:05.157',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99885,
                    timestamp_text: 'extreme,',
                    _id: '67da456cee6bb1199427c16a',
                  },
                  {
                    timestamp_start: '00:01:05.301',
                    timestamp_end: '00:01:06.429',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99739,
                    timestamp_text: 'appendicitis',
                    _id: '67da456cee6bb1199427c16b',
                  },
                  {
                    timestamp_start: '00:01:06.517',
                    timestamp_end: '00:01:06.813',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99941,
                    timestamp_text: 'is',
                    _id: '67da456cee6bb1199427c16c',
                  },
                  {
                    timestamp_start: '00:01:06.869',
                    timestamp_end: '00:01:07.133',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9993,
                    timestamp_text: 'not',
                    _id: '67da456cee6bb1199427c16d',
                  },
                ],
                timestamp_text: 'have been extreme, appendicitis is not',
              },
              {
                timestamp_start: '00:01:07.189',
                timestamp_end: '00:01:10.421',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c09b',
                words: [
                  {
                    timestamp_start: '00:01:07.189',
                    timestamp_end: '00:01:08.053',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95192,
                    timestamp_text: 'uncommon.',
                    _id: '67da456cee6bb1199427c16e',
                  },
                ],
                timestamp_text: 'uncommon.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b0',
            timestamp_start: '00:01:08.189',
            timestamp_end: '00:01:11.181',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:07.189',
                timestamp_end: '00:01:10.421',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c09b',
                words: [
                  {
                    timestamp_start: '00:01:08.189',
                    timestamp_end: '00:01:08.437',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99875,
                    timestamp_text: 'It',
                    _id: '67da456cee6bb1199427c16f',
                  },
                  {
                    timestamp_start: '00:01:08.461',
                    timestamp_end: '00:01:08.837',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.94238,
                    timestamp_text: 'affects',
                    _id: '67da456cee6bb1199427c170',
                  },
                  {
                    timestamp_start: '00:01:08.901',
                    timestamp_end: '00:01:09.333',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9977,
                    timestamp_text: 'roughly',
                    _id: '67da456cee6bb1199427c171',
                  },
                  {
                    timestamp_start: '00:01:09.389',
                    timestamp_end: '00:01:09.677',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99929,
                    timestamp_text: '1',
                    _id: '67da456cee6bb1199427c172',
                  },
                  {
                    timestamp_start: '00:01:09.741',
                    timestamp_end: '00:01:10.037',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99949,
                    timestamp_text: 'in',
                    _id: '67da456cee6bb1199427c173',
                  },
                  {
                    timestamp_start: '00:01:10.101',
                    timestamp_end: '00:01:10.421',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99979,
                    timestamp_text: '12',
                    _id: '67da456cee6bb1199427c174',
                  },
                ],
                timestamp_text: 'It affects roughly 1 in 12',
              },
              {
                timestamp_start: '00:01:10.493',
                timestamp_end: '00:01:14.997',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c09c',
                words: [
                  {
                    timestamp_start: '00:01:10.493',
                    timestamp_end: '00:01:11.181',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99698,
                    timestamp_text: 'people.',
                    _id: '67da456cee6bb1199427c175',
                  },
                ],
                timestamp_text: 'people.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b1',
            timestamp_start: '00:01:11.373',
            timestamp_end: '00:01:18.685',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:10.493',
                timestamp_end: '00:01:14.997',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c09c',
                words: [
                  {
                    timestamp_start: '00:01:11.373',
                    timestamp_end: '00:01:12.085',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99345,
                    timestamp_text: 'So',
                    _id: '67da456cee6bb1199427c176',
                  },
                  {
                    timestamp_start: '00:01:12.245',
                    timestamp_end: '00:01:12.613',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99945,
                    timestamp_text: 'what',
                    _id: '67da456cee6bb1199427c177',
                  },
                  {
                    timestamp_start: '00:01:12.669',
                    timestamp_end: '00:01:13.189',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99788,
                    timestamp_text: 'causes',
                    _id: '67da456cee6bb1199427c178',
                  },
                  {
                    timestamp_start: '00:01:13.277',
                    timestamp_end: '00:01:14.445',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99892,
                    timestamp_text: 'appendicitis',
                    _id: '67da456cee6bb1199427c179',
                  },
                  {
                    timestamp_start: '00:01:14.605',
                    timestamp_end: '00:01:14.997',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99574,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c17a',
                  },
                ],
                timestamp_text: 'So what causes appendicitis and',
              },
              {
                timestamp_start: '00:01:15.061',
                timestamp_end: '00:01:18.685',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c09d',
                words: [
                  {
                    timestamp_start: '00:01:15.061',
                    timestamp_end: '00:01:15.429',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99995,
                    timestamp_text: 'why',
                    _id: '67da456cee6bb1199427c17b',
                  },
                  {
                    timestamp_start: '00:01:15.517',
                    timestamp_end: '00:01:15.765',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9995,
                    timestamp_text: 'is',
                    _id: '67da456cee6bb1199427c17c',
                  },
                  {
                    timestamp_start: '00:01:15.805',
                    timestamp_end: '00:01:16.197',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99924,
                    timestamp_text: 'this',
                    _id: '67da456cee6bb1199427c17d',
                  },
                  {
                    timestamp_start: '00:01:16.301',
                    timestamp_end: '00:01:16.781',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99987,
                    timestamp_text: 'organ',
                    _id: '67da456cee6bb1199427c17e',
                  },
                  {
                    timestamp_start: '00:01:16.893',
                    timestamp_end: '00:01:17.261',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9996,
                    timestamp_text: 'so',
                    _id: '67da456cee6bb1199427c17f',
                  },
                  {
                    timestamp_start: '00:01:17.333',
                    timestamp_end: '00:01:17.661',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99996,
                    timestamp_text: 'prone',
                    _id: '67da456cee6bb1199427c180',
                  },
                  {
                    timestamp_start: '00:01:17.733',
                    timestamp_end: '00:01:17.941',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99975,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c181',
                  },
                  {
                    timestamp_start: '00:01:17.973',
                    timestamp_end: '00:01:18.685',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99786,
                    timestamp_text: 'bursting?',
                    _id: '67da456cee6bb1199427c182',
                  },
                ],
                timestamp_text: 'why is this organ so prone to bursting?',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b2',
            timestamp_start: '00:01:18.845',
            timestamp_end: '00:01:27.935',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:18.845',
                timestamp_end: '00:01:22.373',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c09e',
                words: [
                  {
                    timestamp_start: '00:01:18.845',
                    timestamp_end: '00:01:19.117',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99929,
                    timestamp_text: 'The',
                    _id: '67da456cee6bb1199427c183',
                  },
                  {
                    timestamp_start: '00:01:19.141',
                    timestamp_end: '00:01:19.701',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99992,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c184',
                  },
                  {
                    timestamp_start: '00:01:19.773',
                    timestamp_end: '00:01:19.981',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99951,
                    timestamp_text: 'is',
                    _id: '67da456cee6bb1199427c185',
                  },
                  {
                    timestamp_start: '00:01:20.013',
                    timestamp_end: '00:01:20.253',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99879,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c186',
                  },
                  {
                    timestamp_start: '00:01:20.309',
                    timestamp_end: '00:01:20.669',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99987,
                    timestamp_text: 'small',
                    _id: '67da456cee6bb1199427c187',
                  },
                  {
                    timestamp_start: '00:01:20.757',
                    timestamp_end: '00:01:21.141',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97476,
                    timestamp_text: 'worm',
                    _id: '67da456cee6bb1199427c188',
                  },
                  {
                    timestamp_start: '00:01:21.213',
                    timestamp_end: '00:01:21.621',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99519,
                    timestamp_text: 'shaped',
                    _id: '67da456cee6bb1199427c189',
                  },
                  {
                    timestamp_start: '00:01:21.693',
                    timestamp_end: '00:01:22.373',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99868,
                    timestamp_text: 'pouch',
                    _id: '67da456cee6bb1199427c18a',
                  },
                ],
                timestamp_text: 'The appendix is a small worm shaped pouch',
              },
              {
                timestamp_start: '00:01:22.549',
                timestamp_end: '00:01:25.371',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c09f',
                words: [
                  {
                    timestamp_start: '00:01:22.549',
                    timestamp_end: '00:01:23.037',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99859,
                    timestamp_text: 'attached',
                    _id: '67da456cee6bb1199427c18b',
                  },
                  {
                    timestamp_start: '00:01:23.101',
                    timestamp_end: '00:01:23.277',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99927,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c18c',
                  },
                  {
                    timestamp_start: '00:01:23.301',
                    timestamp_end: '00:01:23.461',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9963,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c18d',
                  },
                  {
                    timestamp_start: '00:01:23.493',
                    timestamp_end: '00:01:23.733',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99932,
                    timestamp_text: 'large',
                    _id: '67da456cee6bb1199427c18e',
                  },
                  {
                    timestamp_start: '00:01:23.789',
                    timestamp_end: '00:01:24.461',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97049,
                    timestamp_text: 'intestine',
                    _id: '67da456cee6bb1199427c18f',
                  },
                  {
                    timestamp_start: '00:01:24.533',
                    timestamp_end: '00:01:24.999',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.92977,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c190',
                  },
                  {
                    timestamp_start: '00:01:25.117',
                    timestamp_end: '00:01:25.371',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.69353,
                    timestamp_text: '###s',
                    _id: '67da456cee6bb1199427c191',
                  },
                ],
                timestamp_text: 'attached to the large intestine that ###s',
              },
              {
                timestamp_start: '00:01:25.403',
                timestamp_end: '00:01:29.147',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a0',
                words: [
                  {
                    timestamp_start: '00:01:25.403',
                    timestamp_end: '00:01:25.571',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97625,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c192',
                  },
                  {
                    timestamp_start: '00:01:25.603',
                    timestamp_end: '00:01:26.283',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99906,
                    timestamp_text: 'diversity',
                    _id: '67da456cee6bb1199427c193',
                  },
                  {
                    timestamp_start: '00:01:26.379',
                    timestamp_end: '00:01:26.635',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99979,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c194',
                  },
                  {
                    timestamp_start: '00:01:26.675',
                    timestamp_end: '00:01:26.971',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99935,
                    timestamp_text: 'gut',
                    _id: '67da456cee6bb1199427c195',
                  },
                  {
                    timestamp_start: '00:01:27.043',
                    timestamp_end: '00:01:27.935',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98487,
                    timestamp_text: 'microbes.',
                    _id: '67da456cee6bb1199427c196',
                  },
                ],
                timestamp_text: 'a diversity of gut microbes.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b3',
            timestamp_start: '00:01:28.395',
            timestamp_end: '00:01:33.175',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:25.403',
                timestamp_end: '00:01:29.147',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a0',
                words: [
                  {
                    timestamp_start: '00:01:28.395',
                    timestamp_end: '00:01:29.147',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99956,
                    timestamp_text: 'Scientists',
                    _id: '67da456cee6bb1199427c197',
                  },
                ],
                timestamp_text: 'Scientists',
              },
              {
                timestamp_start: '00:01:29.251',
                timestamp_end: '00:01:31.603',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a1',
                words: [
                  {
                    timestamp_start: '00:01:29.251',
                    timestamp_end: '00:01:29.635',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99978,
                    timestamp_text: 'long',
                    _id: '67da456cee6bb1199427c198',
                  },
                  {
                    timestamp_start: '00:01:29.715',
                    timestamp_end: '00:01:30.363',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99857,
                    timestamp_text: 'speculated',
                    _id: '67da456cee6bb1199427c199',
                  },
                  {
                    timestamp_start: '00:01:30.459',
                    timestamp_end: '00:01:30.643',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9953,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c19a',
                  },
                  {
                    timestamp_start: '00:01:30.659',
                    timestamp_end: '00:01:30.763',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9989,
                    timestamp_text: 'it',
                    _id: '67da456cee6bb1199427c19b',
                  },
                  {
                    timestamp_start: '00:01:30.779',
                    timestamp_end: '00:01:30.931',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99918,
                    timestamp_text: 'was',
                    _id: '67da456cee6bb1199427c19c',
                  },
                  {
                    timestamp_start: '00:01:30.963',
                    timestamp_end: '00:01:31.107',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99316,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c19d',
                  },
                  {
                    timestamp_start: '00:01:31.131',
                    timestamp_end: '00:01:31.603',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    timestamp_text: 'useless',
                    _id: '67da456cee6bb1199427c19e',
                  },
                ],
                timestamp_text: 'long speculated that it was a useless',
              },
              {
                timestamp_start: '00:01:31.659',
                timestamp_end: '00:01:34.651',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a2',
                words: [
                  {
                    timestamp_start: '00:01:31.659',
                    timestamp_end: '00:01:32.163',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96338,
                    timestamp_text: 'artifact',
                    _id: '67da456cee6bb1199427c19f',
                  },
                  {
                    timestamp_start: '00:01:32.219',
                    timestamp_end: '00:01:32.411',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99938,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c1a0',
                  },
                  {
                    timestamp_start: '00:01:32.443',
                    timestamp_end: '00:01:33.175',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99899,
                    timestamp_text: 'evolution.',
                    _id: '67da456cee6bb1199427c1a1',
                  },
                ],
                timestamp_text: 'artifact of evolution.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b4',
            timestamp_start: '00:01:33.835',
            timestamp_end: '00:01:39.539',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:31.659',
                timestamp_end: '00:01:34.651',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a2',
                words: [
                  {
                    timestamp_start: '00:01:33.835',
                    timestamp_end: '00:01:34.171',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99991,
                    timestamp_text: 'Recent',
                    _id: '67da456cee6bb1199427c1a2',
                  },
                  {
                    timestamp_start: '00:01:34.203',
                    timestamp_end: '00:01:34.651',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99996,
                    timestamp_text: 'evidence',
                    _id: '67da456cee6bb1199427c1a3',
                  },
                ],
                timestamp_text: 'Recent evidence',
              },
              {
                timestamp_start: '00:01:34.723',
                timestamp_end: '00:01:36.987',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a3',
                words: [
                  {
                    timestamp_start: '00:01:34.723',
                    timestamp_end: '00:01:35.043',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99836,
                    timestamp_text: 'shows',
                    _id: '67da456cee6bb1199427c1a4',
                  },
                  {
                    timestamp_start: '00:01:35.099',
                    timestamp_end: '00:01:35.291',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9987,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c1a5',
                  },
                  {
                    timestamp_start: '00:01:35.323',
                    timestamp_end: '00:01:35.635',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99905,
                    timestamp_text: 'this',
                    _id: '67da456cee6bb1199427c1a6',
                  },
                  {
                    timestamp_start: '00:01:35.715',
                    timestamp_end: '00:01:36.243',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99997,
                    timestamp_text: 'organ',
                    _id: '67da456cee6bb1199427c1a7',
                  },
                  {
                    timestamp_start: '00:01:36.379',
                    timestamp_end: '00:01:36.987',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9992,
                    timestamp_text: 'independently',
                    _id: '67da456cee6bb1199427c1a8',
                  },
                ],
                timestamp_text: 'shows that this organ independently',
              },
              {
                timestamp_start: '00:01:37.091',
                timestamp_end: '00:01:40.179',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a4',
                words: [
                  {
                    timestamp_start: '00:01:37.091',
                    timestamp_end: '00:01:37.675',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9994,
                    timestamp_text: 'evolved',
                    _id: '67da456cee6bb1199427c1a9',
                  },
                  {
                    timestamp_start: '00:01:37.755',
                    timestamp_end: '00:01:38.043',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99926,
                    timestamp_text: 'in',
                    _id: '67da456cee6bb1199427c1aa',
                  },
                  {
                    timestamp_start: '00:01:38.099',
                    timestamp_end: '00:01:38.411',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'many',
                    _id: '67da456cee6bb1199427c1ab',
                  },
                  {
                    timestamp_start: '00:01:38.483',
                    timestamp_end: '00:01:38.787',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99961,
                    timestamp_text: 'different',
                    _id: '67da456cee6bb1199427c1ac',
                  },
                  {
                    timestamp_start: '00:01:38.851',
                    timestamp_end: '00:01:39.539',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99937,
                    timestamp_text: 'mammals.',
                    _id: '67da456cee6bb1199427c1ad',
                  },
                ],
                timestamp_text: 'evolved in many different mammals.',
              },
            ],
          },
        ],
      },
      {
        _id: '67da4576ee6bb1199427c3a2',
        timestamp_start: '00:01:39.707',
        timestamp_end: '00:02:43.953',
        version: 0,
        sentences: [
          {
            _id: '67da4576ee6bb1199427c3b5',
            timestamp_start: '00:01:39.707',
            timestamp_end: '00:01:44.935',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:37.091',
                timestamp_end: '00:01:40.179',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a4',
                words: [
                  {
                    timestamp_start: '00:01:39.707',
                    timestamp_end: '00:01:40.179',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99925,
                    timestamp_text: 'This',
                    _id: '67da456cee6bb1199427c1ae',
                  },
                ],
                timestamp_text: 'This',
              },
              {
                timestamp_start: '00:01:40.267',
                timestamp_end: '00:01:42.427',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a5',
                words: [
                  {
                    timestamp_start: '00:01:40.267',
                    timestamp_end: '00:01:40.739',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99886,
                    timestamp_text: 'suggests',
                    _id: '67da456cee6bb1199427c1af',
                  },
                  {
                    timestamp_start: '00:01:40.827',
                    timestamp_end: '00:01:41.003',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99848,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c1b0',
                  },
                  {
                    timestamp_start: '00:01:41.019',
                    timestamp_end: '00:01:41.195',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99851,
                    timestamp_text: 'it',
                    _id: '67da456cee6bb1199427c1b1',
                  },
                  {
                    timestamp_start: '00:01:41.235',
                    timestamp_end: '00:01:41.563',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99799,
                    timestamp_text: 'probably',
                    _id: '67da456cee6bb1199427c1b2',
                  },
                  {
                    timestamp_start: '00:01:41.619',
                    timestamp_end: '00:01:41.931',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99815,
                    timestamp_text: 'has',
                    _id: '67da456cee6bb1199427c1b3',
                  },
                  {
                    timestamp_start: '00:01:42.003',
                    timestamp_end: '00:01:42.427',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'some',
                    _id: '67da456cee6bb1199427c1b4',
                  },
                ],
                timestamp_text: 'suggests that it probably has some',
              },
              {
                timestamp_start: '00:01:42.531',
                timestamp_end: '00:01:45.803',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a6',
                words: [
                  {
                    timestamp_start: '00:01:42.531',
                    timestamp_end: '00:01:43.147',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98045,
                    timestamp_text: 'function,',
                    _id: '67da456cee6bb1199427c1b5',
                  },
                  {
                    timestamp_start: '00:01:43.251',
                    timestamp_end: '00:01:43.467',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98787,
                    timestamp_text: 'though',
                    _id: '67da456cee6bb1199427c1b6',
                  },
                  {
                    timestamp_start: '00:01:43.491',
                    timestamp_end: '00:01:43.675',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.52286,
                    timestamp_text: 'its',
                    _id: '67da456cee6bb1199427c1b7',
                  },
                  {
                    timestamp_start: '00:01:43.715',
                    timestamp_end: '00:01:44.083',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99886,
                    timestamp_text: 'likely',
                    _id: '67da456cee6bb1199427c1b8',
                  },
                  {
                    timestamp_start: '00:01:44.179',
                    timestamp_end: '00:01:44.935',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99135,
                    timestamp_text: 'subtle.',
                    _id: '67da456cee6bb1199427c1b9',
                  },
                ],
                timestamp_text: 'function, though its likely subtle.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b6',
            timestamp_start: '00:01:45.395',
            timestamp_end: '00:01:51.155',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:42.531',
                timestamp_end: '00:01:45.803',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a6',
                words: [
                  {
                    timestamp_start: '00:01:45.395',
                    timestamp_end: '00:01:45.803',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99974,
                    timestamp_text: 'One',
                    _id: '67da456cee6bb1199427c1ba',
                  },
                ],
                timestamp_text: 'One',
              },
              {
                timestamp_start: '00:01:45.859',
                timestamp_end: '00:01:48.091',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a7',
                words: [
                  {
                    timestamp_start: '00:01:45.859',
                    timestamp_end: '00:01:46.435',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99921,
                    timestamp_text: 'possibility',
                    _id: '67da456cee6bb1199427c1bb',
                  },
                  {
                    timestamp_start: '00:01:46.555',
                    timestamp_end: '00:01:46.787',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99924,
                    timestamp_text: 'is',
                    _id: '67da456cee6bb1199427c1bc',
                  },
                  {
                    timestamp_start: '00:01:46.811',
                    timestamp_end: '00:01:46.947',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99906,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c1bd',
                  },
                  {
                    timestamp_start: '00:01:46.971',
                    timestamp_end: '00:01:47.107',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99835,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c1be',
                  },
                  {
                    timestamp_start: '00:01:47.131',
                    timestamp_end: '00:01:47.627',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99996,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c1bf',
                  },
                  {
                    timestamp_start: '00:01:47.691',
                    timestamp_end: '00:01:48.091',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99798,
                    timestamp_text: 'serves',
                    _id: '67da456cee6bb1199427c1c0',
                  },
                ],
                timestamp_text: 'possibility is that the appendix serves',
              },
              {
                timestamp_start: '00:01:48.163',
                timestamp_end: '00:01:51.155',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a8',
                words: [
                  {
                    timestamp_start: '00:01:48.163',
                    timestamp_end: '00:01:48.323',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9977,
                    timestamp_text: 'as',
                    _id: '67da456cee6bb1199427c1c1',
                  },
                  {
                    timestamp_start: '00:01:48.339',
                    timestamp_end: '00:01:48.491',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99721,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c1c2',
                  },
                  {
                    timestamp_start: '00:01:48.523',
                    timestamp_end: '00:01:49.091',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99946,
                    timestamp_text: 'reservoir',
                    _id: '67da456cee6bb1199427c1c3',
                  },
                  {
                    timestamp_start: '00:01:49.163',
                    timestamp_end: '00:01:49.395',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99956,
                    timestamp_text: 'for',
                    _id: '67da456cee6bb1199427c1c4',
                  },
                  {
                    timestamp_start: '00:01:49.435',
                    timestamp_end: '00:01:49.843',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9996,
                    timestamp_text: 'healthy',
                    _id: '67da456cee6bb1199427c1c5',
                  },
                  {
                    timestamp_start: '00:01:49.899',
                    timestamp_end: '00:01:50.163',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99964,
                    timestamp_text: 'gut',
                    _id: '67da456cee6bb1199427c1c6',
                  },
                  {
                    timestamp_start: '00:01:50.219',
                    timestamp_end: '00:01:51.155',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99495,
                    timestamp_text: 'bacteria.',
                    _id: '67da456cee6bb1199427c1c7',
                  },
                ],
                timestamp_text: 'as a reservoir for healthy gut bacteria.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b7',
            timestamp_start: '00:01:51.315',
            timestamp_end: '00:01:55.735',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:51.315',
                timestamp_end: '00:01:54.835',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0a9',
                words: [
                  {
                    timestamp_start: '00:01:51.315',
                    timestamp_end: '00:01:51.803',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99668,
                    timestamp_text: 'Or',
                    _id: '67da456cee6bb1199427c1c8',
                  },
                  {
                    timestamp_start: '00:01:51.899',
                    timestamp_end: '00:01:52.155',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99892,
                    timestamp_text: 'it',
                    _id: '67da456cee6bb1199427c1c9',
                  },
                  {
                    timestamp_start: '00:01:52.195',
                    timestamp_end: '00:01:52.419',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9992,
                    timestamp_text: 'may',
                    _id: '67da456cee6bb1199427c1ca',
                  },
                  {
                    timestamp_start: '00:01:52.467',
                    timestamp_end: '00:01:52.627',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99975,
                    timestamp_text: 'play',
                    _id: '67da456cee6bb1199427c1cb',
                  },
                  {
                    timestamp_start: '00:01:52.651',
                    timestamp_end: '00:01:52.787',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9995,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c1cc',
                  },
                  {
                    timestamp_start: '00:01:52.811',
                    timestamp_end: '00:01:53.259',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    timestamp_text: 'role',
                    _id: '67da456cee6bb1199427c1cd',
                  },
                  {
                    timestamp_start: '00:01:53.387',
                    timestamp_end: '00:01:53.699',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9992,
                    timestamp_text: 'in',
                    _id: '67da456cee6bb1199427c1ce',
                  },
                  {
                    timestamp_start: '00:01:53.747',
                    timestamp_end: '00:01:54.219',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99663,
                    timestamp_text: 'mounting',
                    _id: '67da456cee6bb1199427c1cf',
                  },
                  {
                    timestamp_start: '00:01:54.307',
                    timestamp_end: '00:01:54.835',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99607,
                    timestamp_text: 'immune',
                    _id: '67da456cee6bb1199427c1d0',
                  },
                ],
                timestamp_text: 'Or it may play a role in mounting immune',
              },
              {
                timestamp_start: '00:01:54.915',
                timestamp_end: '00:01:57.779',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0aa',
                words: [
                  {
                    timestamp_start: '00:01:54.915',
                    timestamp_end: '00:01:55.735',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99839,
                    timestamp_text: 'responses.',
                    _id: '67da456cee6bb1199427c1d1',
                  },
                ],
                timestamp_text: 'responses.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b8',
            timestamp_start: '00:01:56.035',
            timestamp_end: '00:02:01.215',
            version: 0,
            segments: [
              {
                timestamp_start: '00:01:54.915',
                timestamp_end: '00:01:57.779',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0aa',
                words: [
                  {
                    timestamp_start: '00:01:56.035',
                    timestamp_end: '00:01:56.347',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99919,
                    timestamp_text: 'What',
                    _id: '67da456cee6bb1199427c1d2',
                  },
                  {
                    timestamp_start: '00:01:56.371',
                    timestamp_end: '00:01:56.555',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99959,
                    timestamp_text: 'we',
                    _id: '67da456cee6bb1199427c1d3',
                  },
                  {
                    timestamp_start: '00:01:56.595',
                    timestamp_end: '00:01:56.771',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99729,
                    timestamp_text: 'do',
                    _id: '67da456cee6bb1199427c1d4',
                  },
                  {
                    timestamp_start: '00:01:56.803',
                    timestamp_end: '00:01:57.139',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99777,
                    timestamp_text: 'know',
                    _id: '67da456cee6bb1199427c1d5',
                  },
                  {
                    timestamp_start: '00:01:57.227',
                    timestamp_end: '00:01:57.499',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99831,
                    timestamp_text: 'is',
                    _id: '67da456cee6bb1199427c1d6',
                  },
                  {
                    timestamp_start: '00:01:57.547',
                    timestamp_end: '00:01:57.779',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99929,
                    timestamp_text: 'this',
                    _id: '67da456cee6bb1199427c1d7',
                  },
                ],
                timestamp_text: 'What we do know is this',
              },
              {
                timestamp_start: '00:01:57.827',
                timestamp_end: '00:02:00.291',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ab',
                words: [
                  {
                    timestamp_start: '00:01:57.827',
                    timestamp_end: '00:01:58.523',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.82996,
                    timestamp_text: 'puzzling',
                    _id: '67da456cee6bb1199427c1d8',
                  },
                  {
                    timestamp_start: '00:01:58.619',
                    timestamp_end: '00:01:58.995',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99966,
                    timestamp_text: 'organ',
                    _id: '67da456cee6bb1199427c1d9',
                  },
                  {
                    timestamp_start: '00:01:59.075',
                    timestamp_end: '00:01:59.315',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99926,
                    timestamp_text: 'can',
                    _id: '67da456cee6bb1199427c1da',
                  },
                  {
                    timestamp_start: '00:01:59.355',
                    timestamp_end: '00:01:59.715',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99934,
                    timestamp_text: 'cause',
                    _id: '67da456cee6bb1199427c1db',
                  },
                  {
                    timestamp_start: '00:01:59.795',
                    timestamp_end: '00:02:00.291',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99929,
                    timestamp_text: 'serious',
                    _id: '67da456cee6bb1199427c1dc',
                  },
                ],
                timestamp_text: 'puzzling organ can cause serious',
              },
              {
                timestamp_start: '00:02:00.363',
                timestamp_end: '00:02:03.979',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ac',
                words: [
                  {
                    timestamp_start: '00:02:00.363',
                    timestamp_end: '00:02:01.215',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99655,
                    timestamp_text: 'complications.',
                    _id: '67da456cee6bb1199427c1dd',
                  },
                ],
                timestamp_text: 'complications.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3b9',
            timestamp_start: '00:02:01.795',
            timestamp_end: '00:02:06.379',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:00.363',
                timestamp_end: '00:02:03.979',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ac',
                words: [
                  {
                    timestamp_start: '00:02:01.795',
                    timestamp_end: '00:02:02.227',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'Most',
                    _id: '67da456cee6bb1199427c1de',
                  },
                  {
                    timestamp_start: '00:02:02.291',
                    timestamp_end: '00:02:02.635',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99974,
                    timestamp_text: 'cases',
                    _id: '67da456cee6bb1199427c1df',
                  },
                  {
                    timestamp_start: '00:02:02.715',
                    timestamp_end: '00:02:02.907',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99928,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c1e0',
                  },
                  {
                    timestamp_start: '00:02:02.931',
                    timestamp_end: '00:02:03.979',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99955,
                    timestamp_text: 'appendicitis',
                    _id: '67da456cee6bb1199427c1e1',
                  },
                ],
                timestamp_text: 'Most cases of appendicitis',
              },
              {
                timestamp_start: '00:02:04.107',
                timestamp_end: '00:02:06.771',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ad',
                words: [
                  {
                    timestamp_start: '00:02:04.107',
                    timestamp_end: '00:02:04.443',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'start',
                    _id: '67da456cee6bb1199427c1e2',
                  },
                  {
                    timestamp_start: '00:02:04.499',
                    timestamp_end: '00:02:04.763',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99976,
                    timestamp_text: 'with',
                    _id: '67da456cee6bb1199427c1e3',
                  },
                  {
                    timestamp_start: '00:02:04.819',
                    timestamp_end: '00:02:05.083',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99972,
                    timestamp_text: 'some',
                    _id: '67da456cee6bb1199427c1e4',
                  },
                  {
                    timestamp_start: '00:02:05.139',
                    timestamp_end: '00:02:05.323',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99573,
                    timestamp_text: 'sort',
                    _id: '67da456cee6bb1199427c1e5',
                  },
                  {
                    timestamp_start: '00:02:05.339',
                    timestamp_end: '00:02:05.491',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99857,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c1e6',
                  },
                  {
                    timestamp_start: '00:02:05.523',
                    timestamp_end: '00:02:06.379',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99609,
                    timestamp_text: 'obstruction.',
                    _id: '67da456cee6bb1199427c1e7',
                  },
                ],
                timestamp_text: 'start with some sort of obstruction.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3ba',
            timestamp_start: '00:02:06.507',
            timestamp_end: '00:02:14.815',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:04.107',
                timestamp_end: '00:02:06.771',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ad',
                words: [
                  {
                    timestamp_start: '00:02:06.507',
                    timestamp_end: '00:02:06.771',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99767,
                    timestamp_text: 'For',
                    _id: '67da456cee6bb1199427c1e8',
                  },
                ],
                timestamp_text: 'For',
              },
              {
                timestamp_start: '00:02:06.803',
                timestamp_end: '00:02:10.027',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ae',
                words: [
                  {
                    timestamp_start: '00:02:06.803',
                    timestamp_end: '00:02:07.419',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97477,
                    timestamp_text: 'example,',
                    _id: '67da456cee6bb1199427c1e9',
                  },
                  {
                    timestamp_start: '00:02:07.547',
                    timestamp_end: '00:02:07.859',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9992,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c1ea',
                  },
                  {
                    timestamp_start: '00:02:07.907',
                    timestamp_end: '00:02:08.307',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99988,
                    timestamp_text: 'small',
                    _id: '67da456cee6bb1199427c1eb',
                  },
                  {
                    timestamp_start: '00:02:08.411',
                    timestamp_end: '00:02:08.795',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9988,
                    timestamp_text: 'dried',
                    _id: '67da456cee6bb1199427c1ec',
                  },
                  {
                    timestamp_start: '00:02:08.875',
                    timestamp_end: '00:02:09.155',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99897,
                    timestamp_text: 'piece',
                    _id: '67da456cee6bb1199427c1ed',
                  },
                  {
                    timestamp_start: '00:02:09.195',
                    timestamp_end: '00:02:09.443',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99941,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c1ee',
                  },
                  {
                    timestamp_start: '00:02:09.499',
                    timestamp_end: '00:02:10.027',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99951,
                    timestamp_text: 'stool',
                    _id: '67da456cee6bb1199427c1ef',
                  },
                ],
                timestamp_text: 'example, a small dried piece of stool',
              },
              {
                timestamp_start: '00:02:10.171',
                timestamp_end: '00:02:13.147',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0af',
                words: [
                  {
                    timestamp_start: '00:02:10.171',
                    timestamp_end: '00:02:10.547',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99791,
                    timestamp_text: 'called',
                    _id: '67da456cee6bb1199427c1f0',
                  },
                  {
                    timestamp_start: '00:02:10.611',
                    timestamp_end: '00:02:10.787',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99013,
                    timestamp_text: 'an',
                    _id: '67da456cee6bb1199427c1f1',
                  },
                  {
                    timestamp_start: '00:02:10.811',
                    timestamp_end: '00:02:11.883',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.15939,
                    timestamp_text: 'appendicolif',
                    _id: '67da456cee6bb1199427c1f2',
                  },
                  {
                    timestamp_start: '00:02:12.019',
                    timestamp_end: '00:02:12.363',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99922,
                    timestamp_text: 'can',
                    _id: '67da456cee6bb1199427c1f3',
                  },
                  {
                    timestamp_start: '00:02:12.419',
                    timestamp_end: '00:02:12.651',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99883,
                    timestamp_text: 'lodge',
                    _id: '67da456cee6bb1199427c1f4',
                  },
                  {
                    timestamp_start: '00:02:12.683',
                    timestamp_end: '00:02:13.147',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9992,
                    timestamp_text: 'itself',
                    _id: '67da456cee6bb1199427c1f5',
                  },
                ],
                timestamp_text: 'called an appendicolif can lodge itself',
              },
              {
                timestamp_start: '00:02:13.211',
                timestamp_end: '00:02:15.915',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b0',
                words: [
                  {
                    timestamp_start: '00:02:13.211',
                    timestamp_end: '00:02:13.363',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99852,
                    timestamp_text: 'in',
                    _id: '67da456cee6bb1199427c1f6',
                  },
                  {
                    timestamp_start: '00:02:13.379',
                    timestamp_end: '00:02:13.627',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99869,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c1f7',
                  },
                  {
                    timestamp_start: '00:02:13.691',
                    timestamp_end: '00:02:13.979',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.70391,
                    timestamp_text: 'organs',
                    _id: '67da456cee6bb1199427c1f8',
                  },
                  {
                    timestamp_start: '00:02:14.027',
                    timestamp_end: '00:02:14.815',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.58482,
                    timestamp_text: 'entrance.',
                    _id: '67da456cee6bb1199427c1f9',
                  },
                ],
                timestamp_text: 'in the organs entrance.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3bb',
            timestamp_start: '00:02:15.155',
            timestamp_end: '00:02:22.657',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:13.211',
                timestamp_end: '00:02:15.915',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b0',
                words: [
                  {
                    timestamp_start: '00:02:15.155',
                    timestamp_end: '00:02:15.467',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99959,
                    timestamp_text: 'Other',
                    _id: '67da456cee6bb1199427c1fa',
                  },
                  {
                    timestamp_start: '00:02:15.491',
                    timestamp_end: '00:02:15.915',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9968,
                    timestamp_text: 'times,',
                    _id: '67da456cee6bb1199427c1fb',
                  },
                ],
                timestamp_text: 'Other times,',
              },
              {
                timestamp_start: '00:02:16.035',
                timestamp_end: '00:02:19.149',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b1',
                words: [
                  {
                    timestamp_start: '00:02:16.035',
                    timestamp_end: '00:02:16.627',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99954,
                    timestamp_text: 'pathogens',
                    _id: '67da456cee6bb1199427c1fc',
                  },
                  {
                    timestamp_start: '00:02:16.691',
                    timestamp_end: '00:02:16.987',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99949,
                    timestamp_text: 'like',
                    _id: '67da456cee6bb1199427c1fd',
                  },
                  {
                    timestamp_start: '00:02:17.051',
                    timestamp_end: '00:02:17.755',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.50499,
                    timestamp_text: 'viruses',
                    _id: '67da456cee6bb1199427c1fe',
                  },
                  {
                    timestamp_start: '00:02:17.875',
                    timestamp_end: '00:02:18.179',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99782,
                    timestamp_text: 'or',
                    _id: '67da456cee6bb1199427c1ff',
                  },
                  {
                    timestamp_start: '00:02:18.227',
                    timestamp_end: '00:02:19.149',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99881,
                    timestamp_text: 'parasites',
                    _id: '67da456cee6bb1199427c200',
                  },
                ],
                timestamp_text: 'pathogens like viruses or parasites',
              },
              {
                timestamp_start: '00:02:19.307',
                timestamp_end: '00:02:21.713',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b2',
                words: [
                  {
                    timestamp_start: '00:02:19.307',
                    timestamp_end: '00:02:19.825',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9862,
                    timestamp_text: 'activate',
                    _id: '67da456cee6bb1199427c201',
                  },
                  {
                    timestamp_start: '00:02:19.865',
                    timestamp_end: '00:02:19.993',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99821,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c202',
                  },
                  {
                    timestamp_start: '00:02:20.009',
                    timestamp_end: '00:02:20.441',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.80496,
                    timestamp_text: 'immune',
                    _id: '67da456cee6bb1199427c203',
                  },
                  {
                    timestamp_start: '00:02:20.513',
                    timestamp_end: '00:02:20.985',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9995,
                    timestamp_text: 'system',
                    _id: '67da456cee6bb1199427c204',
                  },
                  {
                    timestamp_start: '00:02:21.105',
                    timestamp_end: '00:02:21.713',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99835,
                    timestamp_text: 'causing',
                    _id: '67da456cee6bb1199427c205',
                  },
                ],
                timestamp_text: 'activate the immune system causing',
              },
              {
                timestamp_start: '00:02:21.809',
                timestamp_end: '00:02:24.849',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b3',
                words: [
                  {
                    timestamp_start: '00:02:21.809',
                    timestamp_end: '00:02:22.657',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99887,
                    timestamp_text: 'inflammation.',
                    _id: '67da456cee6bb1199427c206',
                  },
                ],
                timestamp_text: 'inflammation.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3bc',
            timestamp_start: '00:02:22.801',
            timestamp_end: '00:02:30.885',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:21.809',
                timestamp_end: '00:02:24.849',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b3',
                words: [
                  {
                    timestamp_start: '00:02:22.801',
                    timestamp_end: '00:02:23.129',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99877,
                    timestamp_text: 'This',
                    _id: '67da456cee6bb1199427c207',
                  },
                  {
                    timestamp_start: '00:02:23.177',
                    timestamp_end: '00:02:23.713',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99147,
                    timestamp_text: 'immune',
                    _id: '67da456cee6bb1199427c208',
                  },
                  {
                    timestamp_start: '00:02:23.809',
                    timestamp_end: '00:02:24.393',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99938,
                    timestamp_text: 'response',
                    _id: '67da456cee6bb1199427c209',
                  },
                  {
                    timestamp_start: '00:02:24.529',
                    timestamp_end: '00:02:24.849',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99846,
                    timestamp_text: 'may',
                    _id: '67da456cee6bb1199427c20a',
                  },
                ],
                timestamp_text: 'This immune response may',
              },
              {
                timestamp_start: '00:02:24.897',
                timestamp_end: '00:02:26.929',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b4',
                words: [
                  {
                    timestamp_start: '00:02:24.897',
                    timestamp_end: '00:02:25.081',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99688,
                    timestamp_text: 'even',
                    _id: '67da456cee6bb1199427c20b',
                  },
                  {
                    timestamp_start: '00:02:25.113',
                    timestamp_end: '00:02:25.329',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99786,
                    timestamp_text: 'be',
                    _id: '67da456cee6bb1199427c20c',
                  },
                  {
                    timestamp_start: '00:02:25.377',
                    timestamp_end: '00:02:25.745',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99963,
                    timestamp_text: 'triggered',
                    _id: '67da456cee6bb1199427c20d',
                  },
                  {
                    timestamp_start: '00:02:25.785',
                    timestamp_end: '00:02:25.961',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99951,
                    timestamp_text: 'by',
                    _id: '67da456cee6bb1199427c20e',
                  },
                  {
                    timestamp_start: '00:02:25.993',
                    timestamp_end: '00:02:26.113',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99964,
                    timestamp_text: 'one',
                    _id: '67da456cee6bb1199427c20f',
                  },
                  {
                    timestamp_start: '00:02:26.129',
                    timestamp_end: '00:02:26.377',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99701,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c210',
                  },
                  {
                    timestamp_start: '00:02:26.441',
                    timestamp_end: '00:02:26.681',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9972,
                    timestamp_text: 'hundreds',
                    _id: '67da456cee6bb1199427c211',
                  },
                  {
                    timestamp_start: '00:02:26.713',
                    timestamp_end: '00:02:26.929',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99821,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c212',
                  },
                ],
                timestamp_text: 'even be triggered by one of hundreds of',
              },
              {
                timestamp_start: '00:02:26.977',
                timestamp_end: '00:02:29.833',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b5',
                words: [
                  {
                    timestamp_start: '00:02:26.977',
                    timestamp_end: '00:02:27.329',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99983,
                    timestamp_text: 'species',
                    _id: '67da456cee6bb1199427c213',
                  },
                  {
                    timestamp_start: '00:02:27.377',
                    timestamp_end: '00:02:27.561',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99956,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c214',
                  },
                  {
                    timestamp_start: '00:02:27.593',
                    timestamp_end: '00:02:28.409',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99831,
                    timestamp_text: 'bacteria',
                    _id: '67da456cee6bb1199427c215',
                  },
                  {
                    timestamp_start: '00:02:28.537',
                    timestamp_end: '00:02:28.849',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c216',
                  },
                  {
                    timestamp_start: '00:02:28.897',
                    timestamp_end: '00:02:29.361',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.66484,
                    timestamp_text: 'normally',
                    _id: '67da456cee6bb1199427c217',
                  },
                  {
                    timestamp_start: '00:02:29.433',
                    timestamp_end: '00:02:29.833',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99953,
                    timestamp_text: 'reside',
                    _id: '67da456cee6bb1199427c218',
                  },
                ],
                timestamp_text: 'species of bacteria that normally reside',
              },
              {
                timestamp_start: '00:02:29.889',
                timestamp_end: '00:02:33.441',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b6',
                words: [
                  {
                    timestamp_start: '00:02:29.889',
                    timestamp_end: '00:02:30.057',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99793,
                    timestamp_text: 'in',
                    _id: '67da456cee6bb1199427c219',
                  },
                  {
                    timestamp_start: '00:02:30.081',
                    timestamp_end: '00:02:30.265',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99892,
                    timestamp_text: 'your',
                    _id: '67da456cee6bb1199427c21a',
                  },
                  {
                    timestamp_start: '00:02:30.305',
                    timestamp_end: '00:02:30.885',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99967,
                    timestamp_text: 'gut.',
                    _id: '67da456cee6bb1199427c21b',
                  },
                ],
                timestamp_text: 'in your gut.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3bd',
            timestamp_start: '00:02:31.305',
            timestamp_end: '00:02:38.165',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:29.889',
                timestamp_end: '00:02:33.441',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b6',
                words: [
                  {
                    timestamp_start: '00:02:31.305',
                    timestamp_end: '00:02:31.617',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99922,
                    timestamp_text: 'As',
                    _id: '67da456cee6bb1199427c21c',
                  },
                  {
                    timestamp_start: '00:02:31.641',
                    timestamp_end: '00:02:31.849',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.999,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c21d',
                  },
                  {
                    timestamp_start: '00:02:31.897',
                    timestamp_end: '00:02:32.345',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    timestamp_text: 'result,',
                    _id: '67da456cee6bb1199427c21e',
                  },
                  {
                    timestamp_start: '00:02:32.465',
                    timestamp_end: '00:02:33.041',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99966,
                    timestamp_text: 'nearby',
                    _id: '67da456cee6bb1199427c21f',
                  },
                  {
                    timestamp_start: '00:02:33.113',
                    timestamp_end: '00:02:33.441',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9983,
                    timestamp_text: 'lymph',
                    _id: '67da456cee6bb1199427c220',
                  },
                ],
                timestamp_text: 'As a result, nearby lymph',
              },
              {
                timestamp_start: '00:02:33.473',
                timestamp_end: '00:02:36.697',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b7',
                words: [
                  {
                    timestamp_start: '00:02:33.473',
                    timestamp_end: '00:02:33.897',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99339,
                    timestamp_text: 'nodes',
                    _id: '67da456cee6bb1199427c221',
                  },
                  {
                    timestamp_start: '00:02:34.001',
                    timestamp_end: '00:02:34.601',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99971,
                    timestamp_text: 'swell',
                    _id: '67da456cee6bb1199427c222',
                  },
                  {
                    timestamp_start: '00:02:34.753',
                    timestamp_end: '00:02:35.489',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9873,
                    timestamp_text: 'effectively',
                    _id: '67da456cee6bb1199427c223',
                  },
                  {
                    timestamp_start: '00:02:35.617',
                    timestamp_end: '00:02:36.137',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99891,
                    timestamp_text: 'closing',
                    _id: '67da456cee6bb1199427c224',
                  },
                  {
                    timestamp_start: '00:02:36.201',
                    timestamp_end: '00:02:36.473',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99728,
                    timestamp_text: 'off',
                    _id: '67da456cee6bb1199427c225',
                  },
                  {
                    timestamp_start: '00:02:36.529',
                    timestamp_end: '00:02:36.697',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99871,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c226',
                  },
                ],
                timestamp_text: 'nodes swell effectively closing off the',
              },
              {
                timestamp_start: '00:02:36.721',
                timestamp_end: '00:02:39.857',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b8',
                words: [
                  {
                    timestamp_start: '00:02:36.721',
                    timestamp_end: '00:02:37.337',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99975,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c227',
                  },
                  {
                    timestamp_start: '00:02:37.441',
                    timestamp_end: '00:02:38.165',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9985,
                    timestamp_text: 'opening.',
                    _id: '67da456cee6bb1199427c228',
                  },
                ],
                timestamp_text: 'appendix opening.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3be',
            timestamp_start: '00:02:38.585',
            timestamp_end: '00:02:43.953',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:36.721',
                timestamp_end: '00:02:39.857',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b8',
                words: [
                  {
                    timestamp_start: '00:02:38.585',
                    timestamp_end: '00:02:38.945',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'Because',
                    _id: '67da456cee6bb1199427c229',
                  },
                  {
                    timestamp_start: '00:02:38.985',
                    timestamp_end: '00:02:39.137',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99858,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c22a',
                  },
                  {
                    timestamp_start: '00:02:39.161',
                    timestamp_end: '00:02:39.633',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99998,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c22b',
                  },
                  {
                    timestamp_start: '00:02:39.689',
                    timestamp_end: '00:02:39.857',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99966,
                    timestamp_text: 'is',
                    _id: '67da456cee6bb1199427c22c',
                  },
                ],
                timestamp_text: 'Because the appendix is',
              },
              {
                timestamp_start: '00:02:39.881',
                timestamp_end: '00:02:42.833',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0b9',
                words: [
                  {
                    timestamp_start: '00:02:39.881',
                    timestamp_end: '00:02:40.089',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9984,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c22d',
                  },
                  {
                    timestamp_start: '00:02:40.137',
                    timestamp_end: '00:02:40.529',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95276,
                    timestamp_text: 'closed',
                    _id: '67da456cee6bb1199427c22e',
                  },
                  {
                    timestamp_start: '00:02:40.617',
                    timestamp_end: '00:02:41.081',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99961,
                    timestamp_text: 'loop,',
                    _id: '67da456cee6bb1199427c22f',
                  },
                  {
                    timestamp_start: '00:02:41.193',
                    timestamp_end: '00:02:41.417',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9997,
                    timestamp_text: 'when',
                    _id: '67da456cee6bb1199427c230',
                  },
                  {
                    timestamp_start: '00:02:41.441',
                    timestamp_end: '00:02:41.673',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.65838,
                    timestamp_text: 'its',
                    _id: '67da456cee6bb1199427c231',
                  },
                  {
                    timestamp_start: '00:02:41.729',
                    timestamp_end: '00:02:42.249',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99778,
                    timestamp_text: 'sealed',
                    _id: '67da456cee6bb1199427c232',
                  },
                  {
                    timestamp_start: '00:02:42.377',
                    timestamp_end: '00:02:42.833',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    timestamp_text: 'pressure',
                    _id: '67da456cee6bb1199427c233',
                  },
                ],
                timestamp_text: 'a closed loop, when its sealed pressure',
              },
              {
                timestamp_start: '00:02:42.889',
                timestamp_end: '00:02:45.505',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ba',
                words: [
                  {
                    timestamp_start: '00:02:42.889',
                    timestamp_end: '00:02:43.257',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99876,
                    timestamp_text: 'builds',
                    _id: '67da456cee6bb1199427c234',
                  },
                  {
                    timestamp_start: '00:02:43.321',
                    timestamp_end: '00:02:43.953',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99792,
                    timestamp_text: 'quickly.',
                    _id: '67da456cee6bb1199427c235',
                  },
                ],
                timestamp_text: 'builds quickly.',
              },
            ],
          },
        ],
      },
      {
        _id: '67da4576ee6bb1199427c3a3',
        timestamp_start: '00:02:44.089',
        timestamp_end: '00:03:33.605',
        version: 0,
        sentences: [
          {
            _id: '67da4576ee6bb1199427c3bf',
            timestamp_start: '00:02:44.089',
            timestamp_end: '00:02:49.493',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:42.889',
                timestamp_end: '00:02:45.505',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ba',
                words: [
                  {
                    timestamp_start: '00:02:44.089',
                    timestamp_end: '00:02:44.409',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99888,
                    timestamp_text: 'This',
                    _id: '67da456cee6bb1199427c236',
                  },
                  {
                    timestamp_start: '00:02:44.457',
                    timestamp_end: '00:02:44.809',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9983,
                    timestamp_text: 'creates',
                    _id: '67da456cee6bb1199427c237',
                  },
                  {
                    timestamp_start: '00:02:44.857',
                    timestamp_end: '00:02:45.041',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99843,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c238',
                  },
                  {
                    timestamp_start: '00:02:45.073',
                    timestamp_end: '00:02:45.505',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'perfect',
                    _id: '67da456cee6bb1199427c239',
                  },
                ],
                timestamp_text: 'This creates the perfect',
              },
              {
                timestamp_start: '00:02:45.585',
                timestamp_end: '00:02:47.957',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0bb',
                words: [
                  {
                    timestamp_start: '00:02:45.585',
                    timestamp_end: '00:02:45.969',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99972,
                    timestamp_text: 'environment',
                    _id: '67da456cee6bb1199427c23a',
                  },
                  {
                    timestamp_start: '00:02:46.057',
                    timestamp_end: '00:02:46.241',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9719,
                    timestamp_text: 'for',
                    _id: '67da456cee6bb1199427c23b',
                  },
                  {
                    timestamp_start: '00:02:46.263',
                    timestamp_end: '00:02:46.421',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.56756,
                    timestamp_text: 'for',
                    _id: '67da456cee6bb1199427c23c',
                  },
                  {
                    timestamp_start: '00:02:46.453',
                    timestamp_end: '00:02:46.973',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99433,
                    timestamp_text: 'bacteria',
                    _id: '67da456cee6bb1199427c23d',
                  },
                  {
                    timestamp_start: '00:02:47.029',
                    timestamp_end: '00:02:47.269',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99907,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c23e',
                  },
                  {
                    timestamp_start: '00:02:47.317',
                    timestamp_end: '00:02:47.957',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99731,
                    timestamp_text: 'colonize',
                    _id: '67da456cee6bb1199427c23f',
                  },
                ],
                timestamp_text: 'environment for for bacteria to colonize',
              },
              {
                timestamp_start: '00:02:48.061',
                timestamp_end: '00:02:51.261',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0bc',
                words: [
                  {
                    timestamp_start: '00:02:48.061',
                    timestamp_end: '00:02:48.469',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99926,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c240',
                  },
                  {
                    timestamp_start: '00:02:48.557',
                    timestamp_end: '00:02:49.493',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.83182,
                    timestamp_text: 'overgrow.',
                    _id: '67da456cee6bb1199427c241',
                  },
                ],
                timestamp_text: 'and overgrow.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c0',
            timestamp_start: '00:02:49.669',
            timestamp_end: '00:02:53.653',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:48.061',
                timestamp_end: '00:02:51.261',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0bc',
                words: [
                  {
                    timestamp_start: '00:02:49.669',
                    timestamp_end: '00:02:49.957',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99981,
                    timestamp_text: 'As',
                    _id: '67da456cee6bb1199427c242',
                  },
                  {
                    timestamp_start: '00:02:49.981',
                    timestamp_end: '00:02:50.237',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99898,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c243',
                  },
                  {
                    timestamp_start: '00:02:50.301',
                    timestamp_end: '00:02:50.613',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96084,
                    timestamp_text: 'inflamed',
                    _id: '67da456cee6bb1199427c244',
                  },
                  {
                    timestamp_start: '00:02:50.669',
                    timestamp_end: '00:02:51.261',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99987,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c245',
                  },
                ],
                timestamp_text: 'As the inflamed appendix',
              },
              {
                timestamp_start: '00:02:51.333',
                timestamp_end: '00:02:54.597',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0bd',
                words: [
                  {
                    timestamp_start: '00:02:51.333',
                    timestamp_end: '00:02:51.933',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99763,
                    timestamp_text: 'bloats,',
                    _id: '67da456cee6bb1199427c246',
                  },
                  {
                    timestamp_start: '00:02:52.069',
                    timestamp_end: '00:02:52.853',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99184,
                    timestamp_text: 'discomfort',
                    _id: '67da456cee6bb1199427c247',
                  },
                  {
                    timestamp_start: '00:02:52.909',
                    timestamp_end: '00:02:53.141',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99812,
                    timestamp_text: 'sets',
                    _id: '67da456cee6bb1199427c248',
                  },
                  {
                    timestamp_start: '00:02:53.173',
                    timestamp_end: '00:02:53.653',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99927,
                    timestamp_text: 'in.',
                    _id: '67da456cee6bb1199427c249',
                  },
                ],
                timestamp_text: 'bloats, discomfort sets in.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c1',
            timestamp_start: '00:02:53.789',
            timestamp_end: '00:02:57.265',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:51.333',
                timestamp_end: '00:02:54.597',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0bd',
                words: [
                  {
                    timestamp_start: '00:02:53.789',
                    timestamp_end: '00:02:54.037',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99896,
                    timestamp_text: 'And',
                    _id: '67da456cee6bb1199427c24a',
                  },
                  {
                    timestamp_start: '00:02:54.061',
                    timestamp_end: '00:02:54.269',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9994,
                    timestamp_text: 'this',
                    _id: '67da456cee6bb1199427c24b',
                  },
                  {
                    timestamp_start: '00:02:54.317',
                    timestamp_end: '00:02:54.597',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9999,
                    timestamp_text: 'pain',
                    _id: '67da456cee6bb1199427c24c',
                  },
                ],
                timestamp_text: 'And this pain',
              },
              {
                timestamp_start: '00:02:54.661',
                timestamp_end: '00:02:56.677',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0be',
                words: [
                  {
                    timestamp_start: '00:02:54.661',
                    timestamp_end: '00:02:54.957',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99935,
                    timestamp_text: 'is',
                    _id: '67da456cee6bb1199427c24d',
                  },
                  {
                    timestamp_start: '00:02:55.021',
                    timestamp_end: '00:02:55.293',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    timestamp_text: 'different',
                    _id: '67da456cee6bb1199427c24e',
                  },
                  {
                    timestamp_start: '00:02:55.349',
                    timestamp_end: '00:02:55.517',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99837,
                    timestamp_text: 'from',
                    _id: '67da456cee6bb1199427c24f',
                  },
                  {
                    timestamp_start: '00:02:55.541',
                    timestamp_end: '00:02:55.797',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99867,
                    timestamp_text: 'your',
                    _id: '67da456cee6bb1199427c250',
                  },
                  {
                    timestamp_start: '00:02:55.861',
                    timestamp_end: '00:02:56.317',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98357,
                    timestamp_text: 'everyday',
                    _id: '67da456cee6bb1199427c251',
                  },
                  {
                    timestamp_start: '00:02:56.381',
                    timestamp_end: '00:02:56.677',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99957,
                    timestamp_text: 'stomach',
                    _id: '67da456cee6bb1199427c252',
                  },
                ],
                timestamp_text: 'is different from your everyday stomach',
              },
              {
                timestamp_start: '00:02:56.701',
                timestamp_end: '00:02:59.677',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0bf',
                words: [
                  {
                    timestamp_start: '00:02:56.701',
                    timestamp_end: '00:02:57.265',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.63646,
                    timestamp_text: 'ache.',
                    _id: '67da456cee6bb1199427c253',
                  },
                ],
                timestamp_text: 'ache.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c2',
            timestamp_start: '00:02:57.605',
            timestamp_end: '00:03:04.985',
            version: 0,
            segments: [
              {
                timestamp_start: '00:02:56.701',
                timestamp_end: '00:02:59.677',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0bf',
                words: [
                  {
                    timestamp_start: '00:02:57.605',
                    timestamp_end: '00:02:57.917',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99937,
                    timestamp_text: 'It',
                    _id: '67da456cee6bb1199427c254',
                  },
                  {
                    timestamp_start: '00:02:57.941',
                    timestamp_end: '00:02:58.389',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99966,
                    timestamp_text: 'typically',
                    _id: '67da456cee6bb1199427c255',
                  },
                  {
                    timestamp_start: '00:02:58.477',
                    timestamp_end: '00:02:58.861',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9963,
                    timestamp_text: 'starts',
                    _id: '67da456cee6bb1199427c256',
                  },
                  {
                    timestamp_start: '00:02:58.933',
                    timestamp_end: '00:02:59.189',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9999,
                    timestamp_text: 'near',
                    _id: '67da456cee6bb1199427c257',
                  },
                  {
                    timestamp_start: '00:02:59.237',
                    timestamp_end: '00:02:59.397',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99887,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c258',
                  },
                  {
                    timestamp_start: '00:02:59.421',
                    timestamp_end: '00:02:59.677',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99996,
                    timestamp_text: 'belly',
                    _id: '67da456cee6bb1199427c259',
                  },
                ],
                timestamp_text: 'It typically starts near the belly',
              },
              {
                timestamp_start: '00:02:59.701',
                timestamp_end: '00:03:02.013',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c0',
                words: [
                  {
                    timestamp_start: '00:02:59.701',
                    timestamp_end: '00:03:00.173',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.69347,
                    timestamp_text: 'button',
                    _id: '67da456cee6bb1199427c25a',
                  },
                  {
                    timestamp_start: '00:03:00.269',
                    timestamp_end: '00:03:00.453',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99845,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c25b',
                  },
                  {
                    timestamp_start: '00:03:00.469',
                    timestamp_end: '00:03:00.717',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99701,
                    timestamp_text: 'then',
                    _id: '67da456cee6bb1199427c25c',
                  },
                  {
                    timestamp_start: '00:03:00.781',
                    timestamp_end: '00:03:01.269',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98339,
                    timestamp_text: 'migrates',
                    _id: '67da456cee6bb1199427c25d',
                  },
                  {
                    timestamp_start: '00:03:01.317',
                    timestamp_end: '00:03:01.477',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99932,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c25e',
                  },
                  {
                    timestamp_start: '00:03:01.501',
                    timestamp_end: '00:03:01.661',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99654,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c25f',
                  },
                  {
                    timestamp_start: '00:03:01.693',
                    timestamp_end: '00:03:02.013',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99952,
                    timestamp_text: 'lower',
                    _id: '67da456cee6bb1199427c260',
                  },
                ],
                timestamp_text: 'button and then migrates to the lower',
              },
              {
                timestamp_start: '00:03:02.069',
                timestamp_end: '00:03:06.093',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c1',
                words: [
                  {
                    timestamp_start: '00:03:02.069',
                    timestamp_end: '00:03:02.405',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99853,
                    timestamp_text: 'right',
                    _id: '67da456cee6bb1199427c261',
                  },
                  {
                    timestamp_start: '00:03:02.485',
                    timestamp_end: '00:03:03.165',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99958,
                    timestamp_text: 'abdomen',
                    _id: '67da456cee6bb1199427c262',
                  },
                  {
                    timestamp_start: '00:03:03.285',
                    timestamp_end: '00:03:03.853',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99917,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c263',
                  },
                  {
                    timestamp_start: '00:03:03.989',
                    timestamp_end: '00:03:04.985',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.49609,
                    timestamp_text: 'intensifies.',
                    _id: '67da456cee6bb1199427c264',
                  },
                ],
                timestamp_text: 'right abdomen and intensifies.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c3',
            timestamp_start: '00:03:05.445',
            timestamp_end: '00:03:12.889',
            version: 0,
            segments: [
              {
                timestamp_start: '00:03:02.069',
                timestamp_end: '00:03:06.093',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c1',
                words: [
                  {
                    timestamp_start: '00:03:05.445',
                    timestamp_end: '00:03:05.805',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99981,
                    timestamp_text: 'If',
                    _id: '67da456cee6bb1199427c265',
                  },
                  {
                    timestamp_start: '00:03:05.845',
                    timestamp_end: '00:03:06.093',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99996,
                    timestamp_text: 'left',
                    _id: '67da456cee6bb1199427c266',
                  },
                ],
                timestamp_text: 'If left',
              },
              {
                timestamp_start: '00:03:06.149',
                timestamp_end: '00:03:08.749',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c2',
                words: [
                  {
                    timestamp_start: '00:03:06.149',
                    timestamp_end: '00:03:06.909',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96915,
                    timestamp_text: 'untreated,',
                    _id: '67da456cee6bb1199427c267',
                  },
                  {
                    timestamp_start: '00:03:06.997',
                    timestamp_end: '00:03:07.173',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99938,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c268',
                  },
                  {
                    timestamp_start: '00:03:07.189',
                    timestamp_end: '00:03:07.653',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99996,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c269',
                  },
                  {
                    timestamp_start: '00:03:07.709',
                    timestamp_end: '00:03:08.045',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99738,
                    timestamp_text: 'can',
                    _id: '67da456cee6bb1199427c26a',
                  },
                  {
                    timestamp_start: '00:03:08.125',
                    timestamp_end: '00:03:08.437',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99953,
                    timestamp_text: 'continue',
                    _id: '67da456cee6bb1199427c26b',
                  },
                  {
                    timestamp_start: '00:03:08.501',
                    timestamp_end: '00:03:08.749',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99878,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c26c',
                  },
                ],
                timestamp_text: 'untreated, the appendix can continue to',
              },
              {
                timestamp_start: '00:03:08.797',
                timestamp_end: '00:03:11.005',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c3',
                words: [
                  {
                    timestamp_start: '00:03:08.797',
                    timestamp_end: '00:03:09.285',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98821,
                    timestamp_text: 'stretch',
                    _id: '67da456cee6bb1199427c26d',
                  },
                  {
                    timestamp_start: '00:03:09.405',
                    timestamp_end: '00:03:09.957',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95517,
                    timestamp_text: 'hindering',
                    _id: '67da456cee6bb1199427c26e',
                  },
                  {
                    timestamp_start: '00:03:10.021',
                    timestamp_end: '00:03:10.269',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99993,
                    timestamp_text: 'blood',
                    _id: '67da456cee6bb1199427c26f',
                  },
                  {
                    timestamp_start: '00:03:10.317',
                    timestamp_end: '00:03:10.669',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99844,
                    timestamp_text: 'flow',
                    _id: '67da456cee6bb1199427c270',
                  },
                  {
                    timestamp_start: '00:03:10.757',
                    timestamp_end: '00:03:11.005',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99876,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c271',
                  },
                ],
                timestamp_text: 'stretch hindering blood flow and',
              },
              {
                timestamp_start: '00:03:11.045',
                timestamp_end: '00:03:13.601',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c4',
                words: [
                  {
                    timestamp_start: '00:03:11.045',
                    timestamp_end: '00:03:11.445',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99797,
                    timestamp_text: 'weakening',
                    _id: '67da456cee6bb1199427c272',
                  },
                  {
                    timestamp_start: '00:03:11.485',
                    timestamp_end: '00:03:11.781',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99795,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c273',
                  },
                  {
                    timestamp_start: '00:03:11.853',
                    timestamp_end: '00:03:12.085',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99976,
                    timestamp_text: 'organ',
                    _id: '67da456cee6bb1199427c274',
                  },
                  {
                    timestamp_start: '00:03:12.125',
                    timestamp_end: '00:03:12.889',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.37858,
                    timestamp_text: 'walls.',
                    _id: '67da456cee6bb1199427c275',
                  },
                ],
                timestamp_text: 'weakening the organ walls.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c4',
            timestamp_start: '00:03:13.077',
            timestamp_end: '00:03:22.193',
            version: 0,
            segments: [
              {
                timestamp_start: '00:03:11.045',
                timestamp_end: '00:03:13.601',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c4',
                words: [
                  {
                    timestamp_start: '00:03:13.077',
                    timestamp_end: '00:03:13.601',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.999,
                    timestamp_text: 'Eventually',
                    _id: '67da456cee6bb1199427c276',
                  },
                ],
                timestamp_text: 'Eventually',
              },
              {
                timestamp_start: '00:03:13.673',
                timestamp_end: '00:03:16.121',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c5',
                words: [
                  {
                    timestamp_start: '00:03:13.673',
                    timestamp_end: '00:03:13.881',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99897,
                    timestamp_text: 'this',
                    _id: '67da456cee6bb1199427c277',
                  },
                  {
                    timestamp_start: '00:03:13.913',
                    timestamp_end: '00:03:14.081',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9966,
                    timestamp_text: 'can',
                    _id: '67da456cee6bb1199427c278',
                  },
                  {
                    timestamp_start: '00:03:14.113',
                    timestamp_end: '00:03:14.345',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99376,
                    timestamp_text: 'cause',
                    _id: '67da456cee6bb1199427c279',
                  },
                  {
                    timestamp_start: '00:03:14.385',
                    timestamp_end: '00:03:14.537',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99876,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c27a',
                  },
                  {
                    timestamp_start: '00:03:14.561',
                    timestamp_end: '00:03:15.105',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99983,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c27b',
                  },
                  {
                    timestamp_start: '00:03:15.185',
                    timestamp_end: '00:03:15.401',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99961,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c27c',
                  },
                  {
                    timestamp_start: '00:03:15.433',
                    timestamp_end: '00:03:16.121',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9884,
                    timestamp_text: 'rupture',
                    _id: '67da456cee6bb1199427c27d',
                  },
                ],
                timestamp_text: 'this can cause the appendix to rupture',
              },
              {
                timestamp_start: '00:03:16.273',
                timestamp_end: '00:03:18.377',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c6',
                words: [
                  {
                    timestamp_start: '00:03:16.273',
                    timestamp_end: '00:03:16.689',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99921,
                    timestamp_text: 'allowing',
                    _id: '67da456cee6bb1199427c27e',
                  },
                  {
                    timestamp_start: '00:03:16.737',
                    timestamp_end: '00:03:16.897',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99925,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c27f',
                  },
                  {
                    timestamp_start: '00:03:16.921',
                    timestamp_end: '00:03:17.369',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99981,
                    timestamp_text: 'infection',
                    _id: '67da456cee6bb1199427c280',
                  },
                  {
                    timestamp_start: '00:03:17.457',
                    timestamp_end: '00:03:17.753',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9994,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c281',
                  },
                  {
                    timestamp_start: '00:03:17.809',
                    timestamp_end: '00:03:18.121',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99993,
                    timestamp_text: 'spread',
                    _id: '67da456cee6bb1199427c282',
                  },
                  {
                    timestamp_start: '00:03:18.193',
                    timestamp_end: '00:03:18.377',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99818,
                    timestamp_text: 'within',
                    _id: '67da456cee6bb1199427c283',
                  },
                ],
                timestamp_text: 'allowing the infection to spread within',
              },
              {
                timestamp_start: '00:03:18.401',
                timestamp_end: '00:03:21.121',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c7',
                words: [
                  {
                    timestamp_start: '00:03:18.401',
                    timestamp_end: '00:03:18.561',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99942,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c284',
                  },
                  {
                    timestamp_start: '00:03:18.593',
                    timestamp_end: '00:03:19.241',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.7326,
                    timestamp_text: 'abdomen',
                    _id: '67da456cee6bb1199427c285',
                  },
                  {
                    timestamp_start: '00:03:19.353',
                    timestamp_end: '00:03:19.601',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99872,
                    timestamp_text: 'where',
                    _id: '67da456cee6bb1199427c286',
                  },
                  {
                    timestamp_start: '00:03:19.633',
                    timestamp_end: '00:03:19.801',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99944,
                    timestamp_text: 'it',
                    _id: '67da456cee6bb1199427c287',
                  },
                  {
                    timestamp_start: '00:03:19.833',
                    timestamp_end: '00:03:20.025',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99793,
                    timestamp_text: 'can',
                    _id: '67da456cee6bb1199427c288',
                  },
                  {
                    timestamp_start: '00:03:20.065',
                    timestamp_end: '00:03:20.497',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99274,
                    timestamp_text: 'pose',
                    _id: '67da456cee6bb1199427c289',
                  },
                  {
                    timestamp_start: '00:03:20.601',
                    timestamp_end: '00:03:21.121',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99903,
                    timestamp_text: 'fatal',
                    _id: '67da456cee6bb1199427c28a',
                  },
                ],
                timestamp_text: 'the abdomen where it can pose fatal',
              },
              {
                timestamp_start: '00:03:21.193',
                timestamp_end: '00:03:24.497',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c8',
                words: [
                  {
                    timestamp_start: '00:03:21.193',
                    timestamp_end: '00:03:22.193',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99856,
                    timestamp_text: 'consequences.',
                    _id: '67da456cee6bb1199427c28b',
                  },
                ],
                timestamp_text: 'consequences.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c5',
            timestamp_start: '00:03:22.369',
            timestamp_end: '00:03:26.937',
            version: 0,
            segments: [
              {
                timestamp_start: '00:03:21.193',
                timestamp_end: '00:03:24.497',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c8',
                words: [
                  {
                    timestamp_start: '00:03:22.369',
                    timestamp_end: '00:03:23.145',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.78267,
                    timestamp_text: 'Thankfully',
                    _id: '67da456cee6bb1199427c28c',
                  },
                  {
                    timestamp_start: '00:03:23.265',
                    timestamp_end: '00:03:23.593',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99951,
                    timestamp_text: 'not',
                    _id: '67da456cee6bb1199427c28d',
                  },
                  {
                    timestamp_start: '00:03:23.649',
                    timestamp_end: '00:03:23.889',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99983,
                    timestamp_text: 'all',
                    _id: '67da456cee6bb1199427c28e',
                  },
                  {
                    timestamp_start: '00:03:23.937',
                    timestamp_end: '00:03:24.241',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99962,
                    timestamp_text: 'cases',
                    _id: '67da456cee6bb1199427c28f',
                  },
                  {
                    timestamp_start: '00:03:24.313',
                    timestamp_end: '00:03:24.497',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99913,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c290',
                  },
                ],
                timestamp_text: 'Thankfully not all cases of',
              },
              {
                timestamp_start: '00:03:24.521',
                timestamp_end: '00:03:27.233',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c9',
                words: [
                  {
                    timestamp_start: '00:03:24.521',
                    timestamp_end: '00:03:25.473',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99896,
                    timestamp_text: 'appendicitis',
                    _id: '67da456cee6bb1199427c291',
                  },
                  {
                    timestamp_start: '00:03:25.569',
                    timestamp_end: '00:03:25.825',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99885,
                    timestamp_text: 'will',
                    _id: '67da456cee6bb1199427c292',
                  },
                  {
                    timestamp_start: '00:03:25.865',
                    timestamp_end: '00:03:26.089',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99961,
                    timestamp_text: 'lead',
                    _id: '67da456cee6bb1199427c293',
                  },
                  {
                    timestamp_start: '00:03:26.137',
                    timestamp_end: '00:03:26.297',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99958,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c294',
                  },
                  {
                    timestamp_start: '00:03:26.321',
                    timestamp_end: '00:03:26.433',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9987,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c295',
                  },
                  {
                    timestamp_start: '00:03:26.449',
                    timestamp_end: '00:03:26.937',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99908,
                    timestamp_text: 'rupture.',
                    _id: '67da456cee6bb1199427c296',
                  },
                ],
                timestamp_text: 'appendicitis will lead to a rupture.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c6',
            timestamp_start: '00:03:27.041',
            timestamp_end: '00:03:33.605',
            version: 0,
            segments: [
              {
                timestamp_start: '00:03:24.521',
                timestamp_end: '00:03:27.233',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0c9',
                words: [
                  {
                    timestamp_start: '00:03:27.041',
                    timestamp_end: '00:03:27.233',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9991,
                    timestamp_text: 'But',
                    _id: '67da456cee6bb1199427c297',
                  },
                ],
                timestamp_text: 'But',
              },
              {
                timestamp_start: '00:03:27.249',
                timestamp_end: '00:03:30.521',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ca',
                words: [
                  {
                    timestamp_start: '00:03:27.249',
                    timestamp_end: '00:03:27.449',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.76598,
                    timestamp_text: 'its',
                    _id: '67da456cee6bb1199427c298',
                  },
                  {
                    timestamp_start: '00:03:27.497',
                    timestamp_end: '00:03:28.009',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99972,
                    timestamp_text: 'impossible',
                    _id: '67da456cee6bb1199427c299',
                  },
                  {
                    timestamp_start: '00:03:28.057',
                    timestamp_end: '00:03:28.241',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99958,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c29a',
                  },
                  {
                    timestamp_start: '00:03:28.273',
                    timestamp_end: '00:03:28.561',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99893,
                    timestamp_text: 'know',
                    _id: '67da456cee6bb1199427c29b',
                  },
                  {
                    timestamp_start: '00:03:28.633',
                    timestamp_end: '00:03:29.177',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99843,
                    timestamp_text: 'exactly',
                    _id: '67da456cee6bb1199427c29c',
                  },
                  {
                    timestamp_start: '00:03:29.241',
                    timestamp_end: '00:03:29.633',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9993,
                    timestamp_text: 'when',
                    _id: '67da456cee6bb1199427c29d',
                  },
                  {
                    timestamp_start: '00:03:29.729',
                    timestamp_end: '00:03:30.033',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99867,
                    timestamp_text: 'or',
                    _id: '67da456cee6bb1199427c29e',
                  },
                  {
                    timestamp_start: '00:03:30.089',
                    timestamp_end: '00:03:30.521',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99551,
                    timestamp_text: 'if',
                    _id: '67da456cee6bb1199427c29f',
                  },
                ],
                timestamp_text: 'its impossible to know exactly when or if',
              },
              {
                timestamp_start: '00:03:30.633',
                timestamp_end: '00:03:32.817',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0cb',
                words: [
                  {
                    timestamp_start: '00:03:30.633',
                    timestamp_end: '00:03:30.857',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99932,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c2a0',
                  },
                  {
                    timestamp_start: '00:03:30.881',
                    timestamp_end: '00:03:31.329',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99998,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c2a1',
                  },
                  {
                    timestamp_start: '00:03:31.377',
                    timestamp_end: '00:03:31.585',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9997,
                    timestamp_text: 'will',
                    _id: '67da456cee6bb1199427c2a2',
                  },
                  {
                    timestamp_start: '00:03:31.625',
                    timestamp_end: '00:03:31.961',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99908,
                    timestamp_text: 'burst',
                    _id: '67da456cee6bb1199427c2a3',
                  },
                  {
                    timestamp_start: '00:03:32.033',
                    timestamp_end: '00:03:32.289',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99971,
                    timestamp_text: 'from',
                    _id: '67da456cee6bb1199427c2a4',
                  },
                  {
                    timestamp_start: '00:03:32.337',
                    timestamp_end: '00:03:32.817',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.88119,
                    timestamp_text: 'symptoms',
                    _id: '67da456cee6bb1199427c2a5',
                  },
                ],
                timestamp_text: 'the appendix will burst from symptoms',
              },
              {
                timestamp_start: '00:03:32.881',
                timestamp_end: '00:03:36.561',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0cc',
                words: [
                  {
                    timestamp_start: '00:03:32.881',
                    timestamp_end: '00:03:33.605',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    timestamp_text: 'alone.',
                    _id: '67da456cee6bb1199427c2a6',
                  },
                ],
                timestamp_text: 'alone.',
              },
            ],
          },
        ],
      },
      {
        _id: '67da4576ee6bb1199427c3a4',
        timestamp_start: '00:03:33.945',
        timestamp_end: '00:04:25.145',
        version: 0,
        sentences: [
          {
            _id: '67da4576ee6bb1199427c3c7',
            timestamp_start: '00:03:33.945',
            timestamp_end: '00:03:41.101',
            version: 0,
            segments: [
              {
                timestamp_start: '00:03:32.881',
                timestamp_end: '00:03:36.561',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0cc',
                words: [
                  {
                    timestamp_start: '00:03:33.945',
                    timestamp_end: '00:03:34.449',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99923,
                    timestamp_text: 'So',
                    _id: '67da456cee6bb1199427c2a7',
                  },
                  {
                    timestamp_start: '00:03:34.537',
                    timestamp_end: '00:03:34.833',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.57062,
                    timestamp_text: 'its',
                    _id: '67da456cee6bb1199427c2a8',
                  },
                  {
                    timestamp_start: '00:03:34.889',
                    timestamp_end: '00:03:35.497',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99948,
                    timestamp_text: 'recommended',
                    _id: '67da456cee6bb1199427c2a9',
                  },
                  {
                    timestamp_start: '00:03:35.601',
                    timestamp_end: '00:03:35.961',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99959,
                    timestamp_text: 'that',
                    _id: '67da456cee6bb1199427c2aa',
                  },
                  {
                    timestamp_start: '00:03:36.033',
                    timestamp_end: '00:03:36.241',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99958,
                    timestamp_text: 'all',
                    _id: '67da456cee6bb1199427c2ab',
                  },
                  {
                    timestamp_start: '00:03:36.273',
                    timestamp_end: '00:03:36.561',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9999,
                    timestamp_text: 'people',
                    _id: '67da456cee6bb1199427c2ac',
                  },
                ],
                timestamp_text: 'So its recommended that all people',
              },
              {
                timestamp_start: '00:03:36.633',
                timestamp_end: '00:03:39.921',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0cd',
                words: [
                  {
                    timestamp_start: '00:03:36.633',
                    timestamp_end: '00:03:36.889',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99991,
                    timestamp_text: 'with',
                    _id: '67da456cee6bb1199427c2ad',
                  },
                  {
                    timestamp_start: '00:03:36.937',
                    timestamp_end: '00:03:37.385',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99965,
                    timestamp_text: 'severe',
                    _id: '67da456cee6bb1199427c2ae',
                  },
                  {
                    timestamp_start: '00:03:37.465',
                    timestamp_end: '00:03:38.081',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.95015,
                    timestamp_text: 'abdominal',
                    _id: '67da456cee6bb1199427c2af',
                  },
                  {
                    timestamp_start: '00:03:38.153',
                    timestamp_end: '00:03:38.649',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99937,
                    timestamp_text: 'pain',
                    _id: '67da456cee6bb1199427c2b0',
                  },
                  {
                    timestamp_start: '00:03:38.777',
                    timestamp_end: '00:03:39.209',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99844,
                    timestamp_text: 'seek',
                    _id: '67da456cee6bb1199427c2b1',
                  },
                  {
                    timestamp_start: '00:03:39.297',
                    timestamp_end: '00:03:39.921',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99988,
                    timestamp_text: 'immediate',
                    _id: '67da456cee6bb1199427c2b2',
                  },
                ],
                timestamp_text: 'with severe abdominal pain seek immediate',
              },
              {
                timestamp_start: '00:03:39.993',
                timestamp_end: '00:03:42.565',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ce',
                words: [
                  {
                    timestamp_start: '00:03:39.993',
                    timestamp_end: '00:03:40.297',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99995,
                    timestamp_text: 'medical',
                    _id: '67da456cee6bb1199427c2b3',
                  },
                  {
                    timestamp_start: '00:03:40.361',
                    timestamp_end: '00:03:41.101',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99939,
                    timestamp_text: 'attention.',
                    _id: '67da456cee6bb1199427c2b4',
                  },
                ],
                timestamp_text: 'medical attention.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c8',
            timestamp_start: '00:03:41.273',
            timestamp_end: '00:03:51.985',
            version: 0,
            segments: [
              {
                timestamp_start: '00:03:39.993',
                timestamp_end: '00:03:42.565',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0ce',
                words: [
                  {
                    timestamp_start: '00:03:41.273',
                    timestamp_end: '00:03:41.653',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99984,
                    timestamp_text: 'Since',
                    _id: '67da456cee6bb1199427c2b5',
                  },
                  {
                    timestamp_start: '00:03:41.709',
                    timestamp_end: '00:03:42.141',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9994,
                    timestamp_text: 'doctors',
                    _id: '67da456cee6bb1199427c2b6',
                  },
                  {
                    timestamp_start: '00:03:42.213',
                    timestamp_end: '00:03:42.565',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'first',
                    _id: '67da456cee6bb1199427c2b7',
                  },
                ],
                timestamp_text: 'Since doctors first',
              },
              {
                timestamp_start: '00:03:42.645',
                timestamp_end: '00:03:44.533',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0cf',
                words: [
                  {
                    timestamp_start: '00:03:42.645',
                    timestamp_end: '00:03:43.101',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99915,
                    timestamp_text: 'identified',
                    _id: '67da456cee6bb1199427c2b8',
                  },
                  {
                    timestamp_start: '00:03:43.133',
                    timestamp_end: '00:03:43.949',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99525,
                    timestamp_text: 'appendicitis',
                    _id: '67da456cee6bb1199427c2b9',
                  },
                  {
                    timestamp_start: '00:03:43.997',
                    timestamp_end: '00:03:44.157',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99956,
                    timestamp_text: 'in',
                    _id: '67da456cee6bb1199427c2ba',
                  },
                  {
                    timestamp_start: '00:03:44.181',
                    timestamp_end: '00:03:44.293',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99885,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c2bb',
                  },
                  {
                    timestamp_start: '00:03:44.309',
                    timestamp_end: '00:03:44.533',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99777,
                    timestamp_text: 'late',
                    _id: '67da456cee6bb1199427c2bc',
                  },
                ],
                timestamp_text: 'identified appendicitis in the late',
              },
              {
                timestamp_start: '00:03:44.589',
                timestamp_end: '00:03:48.365',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d0',
                words: [
                  {
                    timestamp_start: '00:03:44.589',
                    timestamp_end: '00:03:45.701',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98981,
                    timestamp_text: '1800s,',
                    _id: '67da456cee6bb1199427c2bd',
                  },
                  {
                    timestamp_start: '00:03:45.853',
                    timestamp_end: '00:03:46.237',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99729,
                    timestamp_text: 'an',
                    _id: '67da456cee6bb1199427c2be',
                  },
                  {
                    timestamp_start: '00:03:46.301',
                    timestamp_end: '00:03:47.317',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.97886,
                    timestamp_text: 'appendectomy',
                    _id: '67da456cee6bb1199427c2bf',
                  },
                  {
                    timestamp_start: '00:03:47.421',
                    timestamp_end: '00:03:47.685',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99505,
                    timestamp_text: 'or',
                    _id: '67da456cee6bb1199427c2c0',
                  },
                  {
                    timestamp_start: '00:03:47.725',
                    timestamp_end: '00:03:47.901',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99494,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c2c1',
                  },
                  {
                    timestamp_start: '00:03:47.933',
                    timestamp_end: '00:03:48.365',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9994,
                    timestamp_text: 'surgical',
                    _id: '67da456cee6bb1199427c2c2',
                  },
                ],
                timestamp_text: '1800s, an appendectomy or the surgical',
              },
              {
                timestamp_start: '00:03:48.445',
                timestamp_end: '00:03:50.725',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d1',
                words: [
                  {
                    timestamp_start: '00:03:48.445',
                    timestamp_end: '00:03:49.045',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99992,
                    timestamp_text: 'removal',
                    _id: '67da456cee6bb1199427c2c3',
                  },
                  {
                    timestamp_start: '00:03:49.125',
                    timestamp_end: '00:03:49.293',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99947,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c2c4',
                  },
                  {
                    timestamp_start: '00:03:49.309',
                    timestamp_end: '00:03:49.437',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99887,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c2c5',
                  },
                  {
                    timestamp_start: '00:03:49.461',
                    timestamp_end: '00:03:50.053',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99979,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c2c6',
                  },
                  {
                    timestamp_start: '00:03:50.149',
                    timestamp_end: '00:03:50.357',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99829,
                    timestamp_text: 'has',
                    _id: '67da456cee6bb1199427c2c7',
                  },
                  {
                    timestamp_start: '00:03:50.381',
                    timestamp_end: '00:03:50.517',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99976,
                    timestamp_text: 'been',
                    _id: '67da456cee6bb1199427c2c8',
                  },
                  {
                    timestamp_start: '00:03:50.541',
                    timestamp_end: '00:03:50.725',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99829,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c2c9',
                  },
                ],
                timestamp_text: 'removal of the appendix has been the',
              },
              {
                timestamp_start: '00:03:50.765',
                timestamp_end: '00:03:53.461',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d2',
                words: [
                  {
                    timestamp_start: '00:03:50.765',
                    timestamp_end: '00:03:51.157',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99975,
                    timestamp_text: 'standard',
                    _id: '67da456cee6bb1199427c2ca',
                  },
                  {
                    timestamp_start: '00:03:51.221',
                    timestamp_end: '00:03:51.985',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99933,
                    timestamp_text: 'treatment.',
                    _id: '67da456cee6bb1199427c2cb',
                  },
                ],
                timestamp_text: 'standard treatment.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3c9',
            timestamp_start: '00:03:52.605',
            timestamp_end: '00:03:54.501',
            version: 0,
            segments: [
              {
                timestamp_start: '00:03:50.765',
                timestamp_end: '00:03:53.461',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d2',
                words: [
                  {
                    timestamp_start: '00:03:52.605',
                    timestamp_end: '00:03:52.965',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.75208,
                    timestamp_text: 'Its',
                    _id: '67da456cee6bb1199427c2cc',
                  },
                  {
                    timestamp_start: '00:03:53.005',
                    timestamp_end: '00:03:53.461',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99841,
                    timestamp_text: 'normally',
                    _id: '67da456cee6bb1199427c2cd',
                  },
                ],
                timestamp_text: 'Its normally',
              },
              {
                timestamp_start: '00:03:53.533',
                timestamp_end: '00:03:56.101',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d3',
                words: [
                  {
                    timestamp_start: '00:03:53.533',
                    timestamp_end: '00:03:53.893',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99975,
                    timestamp_text: 'performed',
                    _id: '67da456cee6bb1199427c2ce',
                  },
                  {
                    timestamp_start: '00:03:53.949',
                    timestamp_end: '00:03:54.501',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99854,
                    timestamp_text: 'quickly.',
                    _id: '67da456cee6bb1199427c2cf',
                  },
                ],
                timestamp_text: 'performed quickly.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3ca',
            timestamp_start: '00:03:54.613',
            timestamp_end: '00:04:08.869',
            version: 0,
            segments: [
              {
                timestamp_start: '00:03:53.533',
                timestamp_end: '00:03:56.101',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d3',
                words: [
                  {
                    timestamp_start: '00:03:54.613',
                    timestamp_end: '00:03:54.933',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99976,
                    timestamp_text: 'Within',
                    _id: '67da456cee6bb1199427c2d0',
                  },
                  {
                    timestamp_start: '00:03:54.989',
                    timestamp_end: '00:03:55.517',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99974,
                    timestamp_text: '24',
                    _id: '67da456cee6bb1199427c2d1',
                  },
                  {
                    timestamp_start: '00:03:55.581',
                    timestamp_end: '00:03:55.853',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99939,
                    timestamp_text: 'hours',
                    _id: '67da456cee6bb1199427c2d2',
                  },
                  {
                    timestamp_start: '00:03:55.909',
                    timestamp_end: '00:03:56.101',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99939,
                    timestamp_text: 'of',
                    _id: '67da456cee6bb1199427c2d3',
                  },
                ],
                timestamp_text: 'Within 24 hours of',
              },
              {
                timestamp_start: '00:03:56.133',
                timestamp_end: '00:03:59.437',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d4',
                words: [
                  {
                    timestamp_start: '00:03:56.133',
                    timestamp_end: '00:03:57.065',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.96944,
                    timestamp_text: 'diagnosis,',
                    _id: '67da456cee6bb1199427c2d4',
                  },
                  {
                    timestamp_start: '00:03:57.485',
                    timestamp_end: '00:03:58.061',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99961,
                    timestamp_text: 'doctors',
                    _id: '67da456cee6bb1199427c2d5',
                  },
                  {
                    timestamp_start: '00:03:58.133',
                    timestamp_end: '00:03:58.557',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99967,
                    timestamp_text: 'remove',
                    _id: '67da456cee6bb1199427c2d6',
                  },
                  {
                    timestamp_start: '00:03:58.621',
                    timestamp_end: '00:03:58.917',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99954,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c2d7',
                  },
                  {
                    timestamp_start: '00:03:58.981',
                    timestamp_end: '00:03:59.437',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99709,
                    timestamp_text: 'inflamed',
                    _id: '67da456cee6bb1199427c2d8',
                  },
                ],
                timestamp_text: 'diagnosis, doctors remove the inflamed',
              },
              {
                timestamp_start: '00:03:59.541',
                timestamp_end: '00:04:02.229',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d5',
                words: [
                  {
                    timestamp_start: '00:03:59.541',
                    timestamp_end: '00:03:59.877',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9999,
                    timestamp_text: 'organ,',
                    _id: '67da456cee6bb1199427c2d9',
                  },
                  {
                    timestamp_start: '00:03:59.941',
                    timestamp_end: '00:04:00.141',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9988,
                    timestamp_text: 'which',
                    _id: '67da456cee6bb1199427c2da',
                  },
                  {
                    timestamp_start: '00:04:00.173',
                    timestamp_end: '00:04:00.389',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99959,
                    timestamp_text: 'can',
                    _id: '67da456cee6bb1199427c2db',
                  },
                  {
                    timestamp_start: '00:04:00.437',
                    timestamp_end: '00:04:00.797',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99991,
                    timestamp_text: 'double',
                    _id: '67da456cee6bb1199427c2dc',
                  },
                  {
                    timestamp_start: '00:04:00.861',
                    timestamp_end: '00:04:01.085',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99943,
                    timestamp_text: 'in',
                    _id: '67da456cee6bb1199427c2dd',
                  },
                  {
                    timestamp_start: '00:04:01.125',
                    timestamp_end: '00:04:01.661',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99216,
                    timestamp_text: 'size',
                    _id: '67da456cee6bb1199427c2de',
                  },
                  {
                    timestamp_start: '00:04:01.813',
                    timestamp_end: '00:04:02.229',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99833,
                    timestamp_text: 'either',
                    _id: '67da456cee6bb1199427c2df',
                  },
                ],
                timestamp_text: 'organ, which can double in size either',
              },
              {
                timestamp_start: '00:04:02.277',
                timestamp_end: '00:04:04.653',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d6',
                words: [
                  {
                    timestamp_start: '00:04:02.277',
                    timestamp_end: '00:04:02.509',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99839,
                    timestamp_text: 'through',
                    _id: '67da456cee6bb1199427c2e0',
                  },
                  {
                    timestamp_start: '00:04:02.557',
                    timestamp_end: '00:04:02.789',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99688,
                    timestamp_text: 'one',
                    _id: '67da456cee6bb1199427c2e1',
                  },
                  {
                    timestamp_start: '00:04:02.837',
                    timestamp_end: '00:04:03.165',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99974,
                    timestamp_text: 'large',
                    _id: '67da456cee6bb1199427c2e2',
                  },
                  {
                    timestamp_start: '00:04:03.245',
                    timestamp_end: '00:04:03.893',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99965,
                    timestamp_text: 'incision',
                    _id: '67da456cee6bb1199427c2e3',
                  },
                  {
                    timestamp_start: '00:04:04.029',
                    timestamp_end: '00:04:04.349',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99924,
                    timestamp_text: 'or',
                    _id: '67da456cee6bb1199427c2e4',
                  },
                  {
                    timestamp_start: '00:04:04.397',
                    timestamp_end: '00:04:04.653',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99705,
                    timestamp_text: 'through',
                    _id: '67da456cee6bb1199427c2e5',
                  },
                ],
                timestamp_text: 'through one large incision or through',
              },
              {
                timestamp_start: '00:04:04.709',
                timestamp_end: '00:04:07.341',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d7',
                words: [
                  {
                    timestamp_start: '00:04:04.709',
                    timestamp_end: '00:04:04.997',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'several',
                    _id: '67da456cee6bb1199427c2e6',
                  },
                  {
                    timestamp_start: '00:04:05.061',
                    timestamp_end: '00:04:05.445',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99932,
                    timestamp_text: 'smaller',
                    _id: '67da456cee6bb1199427c2e7',
                  },
                  {
                    timestamp_start: '00:04:05.485',
                    timestamp_end: '00:04:06.285',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98927,
                    timestamp_text: 'incisions,',
                    _id: '67da456cee6bb1199427c2e8',
                  },
                  {
                    timestamp_start: '00:04:06.445',
                    timestamp_end: '00:04:06.717',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99953,
                    timestamp_text: 'using',
                    _id: '67da456cee6bb1199427c2e9',
                  },
                  {
                    timestamp_start: '00:04:06.741',
                    timestamp_end: '00:04:06.901',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99727,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c2ea',
                  },
                  {
                    timestamp_start: '00:04:06.933',
                    timestamp_end: '00:04:07.341',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99941,
                    timestamp_text: 'camera',
                    _id: '67da456cee6bb1199427c2eb',
                  },
                ],
                timestamp_text: 'several smaller incisions, using a camera',
              },
              {
                timestamp_start: '00:04:07.413',
                timestamp_end: '00:04:09.829',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d8',
                words: [
                  {
                    timestamp_start: '00:04:07.413',
                    timestamp_end: '00:04:07.669',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9987,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c2ec',
                  },
                  {
                    timestamp_start: '00:04:07.717',
                    timestamp_end: '00:04:07.997',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99972,
                    timestamp_text: 'small',
                    _id: '67da456cee6bb1199427c2ed',
                  },
                  {
                    timestamp_start: '00:04:08.061',
                    timestamp_end: '00:04:08.869',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99794,
                    timestamp_text: 'instruments.',
                    _id: '67da456cee6bb1199427c2ee',
                  },
                ],
                timestamp_text: 'and small instruments.',
              },
            ],
          },
          {
            _id: '67da4576ee6bb1199427c3cb',
            timestamp_start: '00:04:09.037',
            timestamp_end: '00:04:25.145',
            version: 0,
            segments: [
              {
                timestamp_start: '00:04:07.413',
                timestamp_end: '00:04:09.829',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d8',
                words: [
                  {
                    timestamp_start: '00:04:09.037',
                    timestamp_end: '00:04:09.581',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99971,
                    timestamp_text: 'Recovery',
                    _id: '67da456cee6bb1199427c2ef',
                  },
                  {
                    timestamp_start: '00:04:09.613',
                    timestamp_end: '00:04:09.829',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99981,
                    timestamp_text: 'is',
                    _id: '67da456cee6bb1199427c2f0',
                  },
                ],
                timestamp_text: 'Recovery is',
              },
              {
                timestamp_start: '00:04:09.877',
                timestamp_end: '00:04:12.389',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0d9',
                words: [
                  {
                    timestamp_start: '00:04:09.877',
                    timestamp_end: '00:04:10.309',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99914,
                    timestamp_text: 'typically',
                    _id: '67da456cee6bb1199427c2f1',
                  },
                  {
                    timestamp_start: '00:04:10.397',
                    timestamp_end: '00:04:10.885',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98712,
                    timestamp_text: 'quick',
                    _id: '67da456cee6bb1199427c2f2',
                  },
                  {
                    timestamp_start: '00:04:11.005',
                    timestamp_end: '00:04:11.261',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98211,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c2f3',
                  },
                  {
                    timestamp_start: '00:04:11.293',
                    timestamp_end: '00:04:11.509',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99966,
                    timestamp_text: 'most',
                    _id: '67da456cee6bb1199427c2f4',
                  },
                  {
                    timestamp_start: '00:04:11.557',
                    timestamp_end: '00:04:12.013',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99971,
                    timestamp_text: 'patients',
                    _id: '67da456cee6bb1199427c2f5',
                  },
                  {
                    timestamp_start: '00:04:12.109',
                    timestamp_end: '00:04:12.389',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99896,
                    timestamp_text: 'are',
                    _id: '67da456cee6bb1199427c2f6',
                  },
                ],
                timestamp_text: 'typically quick and most patients are',
              },
              {
                timestamp_start: '00:04:12.437',
                timestamp_end: '00:04:15.261',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0da',
                words: [
                  {
                    timestamp_start: '00:04:12.437',
                    timestamp_end: '00:04:13.029',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99928,
                    timestamp_text: 'discharged',
                    _id: '67da456cee6bb1199427c2f7',
                  },
                  {
                    timestamp_start: '00:04:13.117',
                    timestamp_end: '00:04:13.293',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99915,
                    timestamp_text: 'within',
                    _id: '67da456cee6bb1199427c2f8',
                  },
                  {
                    timestamp_start: '00:04:13.309',
                    timestamp_end: '00:04:13.437',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9986,
                    timestamp_text: 'a',
                    _id: '67da456cee6bb1199427c2f9',
                  },
                  {
                    timestamp_start: '00:04:13.461',
                    timestamp_end: '00:04:13.573',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99995,
                    timestamp_text: 'day',
                    _id: '67da456cee6bb1199427c2fa',
                  },
                  {
                    timestamp_start: '00:04:13.589',
                    timestamp_end: '00:04:13.717',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99993,
                    timestamp_text: 'or',
                    _id: '67da456cee6bb1199427c2fb',
                  },
                  {
                    timestamp_start: '00:04:13.741',
                    timestamp_end: '00:04:14.285',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99933,
                    timestamp_text: 'two,',
                    _id: '67da456cee6bb1199427c2fc',
                  },
                  {
                    timestamp_start: '00:04:14.445',
                    timestamp_end: '00:04:14.933',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99393,
                    timestamp_text: 'though',
                    _id: '67da456cee6bb1199427c2fd',
                  },
                  {
                    timestamp_start: '00:04:15.029',
                    timestamp_end: '00:04:15.261',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99977,
                    timestamp_text: 'if',
                    _id: '67da456cee6bb1199427c2fe',
                  },
                ],
                timestamp_text: 'discharged within a day or two, though if',
              },
              {
                timestamp_start: '00:04:15.293',
                timestamp_end: '00:04:18.005',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0db',
                words: [
                  {
                    timestamp_start: '00:04:15.293',
                    timestamp_end: '00:04:15.437',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99902,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c2ff',
                  },
                  {
                    timestamp_start: '00:04:15.461',
                    timestamp_end: '00:04:15.885',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99996,
                    timestamp_text: 'appendix',
                    _id: '67da456cee6bb1199427c300',
                  },
                  {
                    timestamp_start: '00:04:15.925',
                    timestamp_end: '00:04:16.197',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99756,
                    timestamp_text: 'has',
                    _id: '67da456cee6bb1199427c301',
                  },
                  {
                    timestamp_start: '00:04:16.261',
                    timestamp_end: '00:04:16.861',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99818,
                    timestamp_text: 'burst,',
                    _id: '67da456cee6bb1199427c302',
                  },
                  {
                    timestamp_start: '00:04:17.013',
                    timestamp_end: '00:04:17.533',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99937,
                    timestamp_text: 'surgery',
                    _id: '67da456cee6bb1199427c303',
                  },
                  {
                    timestamp_start: '00:04:17.589',
                    timestamp_end: '00:04:17.781',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99955,
                    timestamp_text: 'can',
                    _id: '67da456cee6bb1199427c304',
                  },
                  {
                    timestamp_start: '00:04:17.813',
                    timestamp_end: '00:04:18.005',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99819,
                    timestamp_text: 'be',
                    _id: '67da456cee6bb1199427c305',
                  },
                ],
                timestamp_text: 'the appendix has burst, surgery can be',
              },
              {
                timestamp_start: '00:04:18.045',
                timestamp_end: '00:04:21.669',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0dc',
                words: [
                  {
                    timestamp_start: '00:04:18.045',
                    timestamp_end: '00:04:18.365',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99946,
                    timestamp_text: 'more',
                    _id: '67da456cee6bb1199427c306',
                  },
                  {
                    timestamp_start: '00:04:18.445',
                    timestamp_end: '00:04:19.165',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99899,
                    timestamp_text: 'extensive,',
                    _id: '67da456cee6bb1199427c307',
                  },
                  {
                    timestamp_start: '00:04:19.285',
                    timestamp_end: '00:04:19.565',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99631,
                    timestamp_text: 'as',
                    _id: '67da456cee6bb1199427c308',
                  },
                  {
                    timestamp_start: '00:04:19.605',
                    timestamp_end: '00:04:19.877',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99945,
                    timestamp_text: 'any',
                    _id: '67da456cee6bb1199427c309',
                  },
                  {
                    timestamp_start: '00:04:19.941',
                    timestamp_end: '00:04:20.685',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99959,
                    timestamp_text: 'bacteria',
                    _id: '67da456cee6bb1199427c30a',
                  },
                  {
                    timestamp_start: '00:04:20.765',
                    timestamp_end: '00:04:21.101',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99822,
                    timestamp_text: 'and',
                    _id: '67da456cee6bb1199427c30b',
                  },
                  {
                    timestamp_start: '00:04:21.173',
                    timestamp_end: '00:04:21.669',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98867,
                    timestamp_text: 'pus',
                    _id: '67da456cee6bb1199427c30c',
                  },
                ],
                timestamp_text: 'more extensive, as any bacteria and pus',
              },
              {
                timestamp_start: '00:04:21.797',
                timestamp_end: '00:04:23.853',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0dd',
                words: [
                  {
                    timestamp_start: '00:04:21.797',
                    timestamp_end: '00:04:22.061',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99471,
                    timestamp_text: 'need',
                    _id: '67da456cee6bb1199427c30d',
                  },
                  {
                    timestamp_start: '00:04:22.093',
                    timestamp_end: '00:04:22.213',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99902,
                    timestamp_text: 'to',
                    _id: '67da456cee6bb1199427c30e',
                  },
                  {
                    timestamp_start: '00:04:22.229',
                    timestamp_end: '00:04:22.429',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99897,
                    timestamp_text: 'be',
                    _id: '67da456cee6bb1199427c30f',
                  },
                  {
                    timestamp_start: '00:04:22.477',
                    timestamp_end: '00:04:23.045',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.73002,
                    timestamp_text: 'thoroughly',
                    _id: '67da456cee6bb1199427c310',
                  },
                  {
                    timestamp_start: '00:04:23.125',
                    timestamp_end: '00:04:23.477',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.98861,
                    timestamp_text: 'cleaned',
                    _id: '67da456cee6bb1199427c311',
                  },
                  {
                    timestamp_start: '00:04:23.541',
                    timestamp_end: '00:04:23.717',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99946,
                    timestamp_text: 'from',
                    _id: '67da456cee6bb1199427c312',
                  },
                  {
                    timestamp_start: '00:04:23.741',
                    timestamp_end: '00:04:23.853',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99928,
                    timestamp_text: 'the',
                    _id: '67da456cee6bb1199427c313',
                  },
                ],
                timestamp_text: 'need to be thoroughly cleaned from the',
              },
              {
                timestamp_start: '00:04:23.869',
                timestamp_end: '00:04:27.093',
                speaker: 'A',
                version: 0,
                _id: '67da456cee6bb1199427c0de',
                words: [
                  {
                    timestamp_start: '00:04:23.869',
                    timestamp_end: '00:04:24.373',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.9943,
                    timestamp_text: 'abdominal',
                    _id: '67da456cee6bb1199427c314',
                  },
                  {
                    timestamp_start: '00:04:24.429',
                    timestamp_end: '00:04:25.145',
                    version: 0,
                    speaker: 'A',
                    confidence: 0.99962,
                    timestamp_text: 'cavity.',
                    _id: '67da456cee6bb1199427c315',
                  },
                ],
                timestamp_text: 'abdominal cavity.',
              },
            ],
          },
        ],
      },
    ],
    metadata: {
      total: 7,
      page: 1,
      limit: 5,
      total_pages: 2,
      from_: 1,
      to: 5,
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
    // const populatedData = populateWords(testData.data);

    // console.log({ populatedData });

    // const segments = populatedData
    //   .map((item) => item.sentences.map((sentence) => sentence.segments))
    //   .flat(2);

    // console.log({ segments });

    // // const sentences = populatedData.map((item) => item.sentences).flat(1);

    // // console.log({ sentences });

    // const populatedSegments = populateSegments(segments);
    // // console.log({ populatedSegments });

    // setTranscriptByParagraphs(populatedData);
    // setTranscriptBySegments(populatedSegments);
    // // setCloseCaptionDetails(populatedSegments);

    const data = paragraphData?.pages.flatMap((queryPage) => queryPage.data);

    if (!data) return;

    const populatedData = populateWords(data);

    console.log({ populatedData });

    const segments = populatedData
      .map((item) => item.sentences.map((sentence) => sentence.segments))
      .flat(2);

    console.log({ segments });

    const populatedSegments = populateSegments(segments);
    console.log({ populatedSegments });

    setTranscriptByParagraphs(populatedData);
    setTranscriptBySegments(populatedSegments);
    // setCloseCaptionDetails(populatedSegments);

    if (isParagraphHasNextPage1) {
      fetchNextPageParagraphs1();
    }
  }, [paragraphData]);

  useEffect(() => {
    const data = segmentData?.pages.flatMap((queryPage) => queryPage.data);

    if (!data) return;

    console.log({ segmentData });

    // console.log({ populatedData });

    // const segments = populatedData
    //   .map((item) => item.sentences.map((sentence) => sentence.segments))
    //   .flat(2);

    // console.log({ segments });

    // const populatedSegments = populateSegments(segments);
    // console.log({ populatedSegments });

    // setTranscriptByParagraphs(populatedData);
    // setTranscriptBySegments(populatedSegments);
    // // setCloseCaptionDetails(populatedSegments);

    // if (isParagraphHasNextPage1) {
    //   fetchNextPageParagraphs1();
    // }
  }, [segmentData]);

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

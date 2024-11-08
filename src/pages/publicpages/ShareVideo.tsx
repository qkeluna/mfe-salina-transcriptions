/* eslint-disable consistent-return */
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import ErrorPage from '@/components/customs/errors/ErrorPage';
import Timeline from '@/components/customs/Timeline/Timeline';
import TranscriptVideo from '@/components/customs/Transcript/TranscriptVideo';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { useShareTranscribe } from '@/dataServices/salina/share';
import { durationToTimestamp } from '@/lib/helpers/durationToTimestamp';
import { convertDurationToFormat } from '@/lib/helpers/durationToTimestampArray';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { formatDistanceStrict } from 'date-fns';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import WaveSurfer from 'wavesurfer.js';
import CloseCaption from '../mainpages/CloseCaption';

const ShareVideo = () => {
  // const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const { waveformIsReady, setIsWaveformReady, showTimeline } =
    useTimelineStore(['waveformIsReady', 'setIsWaveformReady', 'showTimeline']);
  const waveformRef = useRef<any>(null);

  // const [showTimeline, setShowTimeline] = useState(true);
  const [videoBase64, setVideoBase64] = useState<Blob>();
  const [zoomSize, setZoomSize] = useState<number>(85);
  const [waveform, setWaveform] = useState<any>();
  const [isChunking, setIsChunking] = useState(false);

  const shareToken = searchParams.get('share');

  const {
    setVideoLink,
    setVideoDetails,
    // processId,
    setProcessId,
    setClickedProgress,
    setTranscriptDetails,
    setWordTranscriptDetails,
    setCloseCaptionDetails,
    currentTimestamp,
    closeCaptionDetails,
    // audioStreamLink,
    // setAudioStreamLink,
    chunkedDuration,
    setChunkedDuration,
    setCurrentTimestamp,
    clickedProgress,
  } = transcribeStore([
    'setVideoLink',
    'setVideoDetails',
    'setProcessId',
    'setClickedProgress',
    'setTranscriptDetails',
    'setWordTranscriptDetails',
    'setCloseCaptionDetails',
    'currentTimestamp',
    'closeCaptionDetails',
    'chunkedDuration',
    'setChunkedDuration',
    'setCurrentTimestamp',
    'clickedProgress',
  ]);

  const {
    videoPlayer,
    setIsVideoPlaying,
    setVideoCurrentTime,
    videoCurrentTime,
    playerRef,
  } = videoPlayerStore([
    'videoPlayer',
    'setIsVideoPlaying',
    'setVideoCurrentTime',
    'videoCurrentTime',
    'playerRef',
  ]);

  const { getTranscribeShare, getShareDetails } = useShareTranscribe();

  const {
    data: shareDetails,
    error: shareApiError,
    isLoading: shareApiIsLoading,
  } = getShareDetails({
    payload: shareToken as string,
    enabled: !!shareToken,
    retry: 1,
  });

  const { data: transcribeShareDetails, isLoading: isVideoDetailsLoading } =
    getTranscribeShare({
      token: shareToken as string,
      current_timestamp: currentTimestamp,
      timestamp_min_range: 2,
    });

  // const { shareAudioStream } = useAudioStreamService();
  // const { getShareFileLink } = getShareFileLinkService();

  // const { getVideoLinks } = useUploadVideo();

  // const { data: audioVideoLinks, isLoading: isLoadingGetVideoApi } =
  //   getVideoLinks({
  //     payload: { process_id: processId || '', file_type: 'mp4' },
  //     retry: 1,
  //   });

  // const getVideoLink = async () => {
  //   const link = await getShareFileLink({
  //     token: shareToken as string,
  //   });
  //   setVideoLink(link.data[0].stream_video_url);
  // };

  const handleTranscodedAudio = async () => {
    const generateJson = await fetch(SALINA.NEW_WORKFLOW.GET_JSON_WAVEFORM, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        file: transcribeShareDetails?.data[0].file_url.converted,
      }),
    });

    const waveformJson = await generateJson.json();

    setWaveform(waveformJson);
    setIsWaveformReady(true);

    // setTranscodedData({
    //   ...transcodedData,
    //   waveform: waveformJson,
    //   file_name: audioVideoLinks.data.file_name,
    // });
  };

  const handleOnTimelineChange = (seekDuration: number) => {
    if (playerRef && playerRef.current) {
      setVideoCurrentTime(seekDuration);
      setIsVideoPlaying(false);
      // setVideoPlayer({
      //   ...videoPlayer,
      //   // videoCurrentTime: seekDuration,
      //   videoIsPlaying: false,
      // });
      playerRef.current.seekTo(seekDuration);
    }
  };

  const endTime = useMemo(
    () =>
      closeCaptionDetails
        ? durationToTimestamp(videoPlayer.videoDuration, 'HH:mm:ss.SSS')
        : '00:00:00',
    [closeCaptionDetails, videoPlayer.videoDuration],
  );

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

  const updateChunkedDuration = useCallback(
    (time: any) => {
      // Binary search to find the index of the next timestamp in chunkedDuration that is greater than the time
      let left = 0;
      let right = chunkedDuration.length - 1;
      let nextIndex = -1;

      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const midTimestamp = timestampToSeconds(chunkedDuration[mid]);

        if (midTimestamp <= time) {
          left = mid + 1;
        } else {
          nextIndex = mid;
          right = mid - 1;
        }
      }

      // If nextIndex is -1 or greater than the last index, no need to update chunkedDuration
      // if (nextIndex === -1) return;

      const newTimestamp = chunkedDuration[nextIndex];
      if (newTimestamp !== currentTimestamp) {
        setCurrentTimestamp(newTimestamp);
      }
      if (nextIndex >= chunkedDuration.length || nextIndex === -1) {
        setCurrentTimestamp(durationToTimestamp(time));
      }
    },
    [currentTimestamp],
  );

  const fetchData = useCallback(async () => {
    // if (transcribeShareDetails) {
    //   console.log(transcribeShareDetails?.data[0].file_url.raw);
    const getVideo = await fetch(transcribeShareDetails?.data[0].file_url.raw);
    const getVideoBlob = await getVideo.blob();
    const videoUrl = URL.createObjectURL(getVideoBlob);

    // const finalVideoB64 = await blobToBase64(getVideoBlob) as ArrayBuffer;
    // const finalAudioB64 = await blobToBase64(getAudioBlob) as ArrayBuffer;

    setVideoLink(videoUrl);
    setVideoBase64(getVideoBlob);
  }, [transcribeShareDetails]);

  useEffect(() => {
    if (transcribeShareDetails && shareDetails) {
      if (!isChunking) {
        setVideoDetails(transcribeShareDetails.data[0]);
        if (transcribeShareDetails.data[0].file_type === 'youtube_link') {
          setVideoLink(transcribeShareDetails.data[0].video_source);
        }
        setProcessId(shareDetails.data.process_id);

        setWordTranscriptDetails(
          transcribeShareDetails.data[0].transcribe_word_timestamps,
        );
        setCloseCaptionDetails(
          transcribeShareDetails.data[0].transcribe_timestamps,
        );
        setTranscriptDetails(
          transcribeShareDetails.data[0].transcribe_timestamps,
        );
      }

      setCloseCaptionDetails(
        transcribeShareDetails.data[0].transcribe_timestamps,
      );
    }
  }, [transcribeShareDetails, shareDetails, isChunking]);

  useEffect(() => {
    if (transcribeShareDetails && !videoBase64 && !waveform) {
      handleTranscodedAudio();
      fetchData();
    }
  }, [transcribeShareDetails, videoBase64, waveform]);

  useEffect(() => {
    if (waveformRef.current && waveform && videoBase64) {
      const wavesurfer = WaveSurfer.create({
        container: '#waveform',
        height: 'auto',
        waveColor: '#717171',
        progressColor: '#717171',
        hideScrollbar: true,
        cursorWidth: 0,
        minPxPerSec:
          videoPlayer.videoDuration > 600
            ? timelineWidth / videoPlayer.videoDuration + 0.1
            : timelineWidth / videoPlayer.videoDuration,
        interact: false,
        fillParent: true,
        peaks: waveform.data,
        normalize: true,
        // width: 'fit-content',
        // normalize: true,
      });

      wavesurfer.load(URL.createObjectURL(videoBase64), waveform.data);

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
  }, [waveform, videoBase64]);

  useEffect(() => {
    if (videoPlayer.videoDuration && chunkedDuration) {
      const chunk = convertDurationToFormat(videoPlayer.videoDuration);
      setChunkedDuration(chunk);
    }
  }, [videoPlayer.videoDuration]);

  useEffect(() => {
    // Call the function to update chunkedDuration based on the current time
    // if (!clickedProgress) {
    updateChunkedDuration(videoCurrentTime);
    // }
  }, [videoCurrentTime]);

  useEffect(() => {
    if (clickedProgress) {
      setClickedProgress(false);
    }
  }, [isVideoDetailsLoading, closeCaptionDetails]);

  useEffect(() => {
    if (currentTimestamp !== '00:00:00.000') {
      setIsChunking(true);
    }
  }, [currentTimestamp]);

  // console.log({ waveform, videoLink, videoBase64 });

  if (shareApiIsLoading) {
    return (
      <div className="h-[40rem] flex justify-center items-center">
        <AnimatedLoader
          className="!me-0 aspect-square text-text-paragraph"
          height={25}
          width={25}
        />
      </div>
    );
  }

  if (shareApiError || !shareToken) {
    return <ErrorPage />;
  }

  return (
    <div className="flex flex-col bg-red-500/0 h-[calc(100svh-3.6rem)] border-t-2 border-stroke-card">
      <ResizablePanelGroup direction="horizontal" className="">
        <ResizablePanel minSize={50}>
          <CloseCaption />
        </ResizablePanel>
        <ResizableHandle
          withHandle
          handleParentClassName="translate-y-[3rem]"
          className="bg-stroke-card"
        />

        <ResizablePanel defaultSize={30} minSize={30}>
          <div className="w-full h-full">
            <TranscriptVideo />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      <Timeline
        ref={waveformRef}
        endTime={endTime}
        onChange={handleOnTimelineChange}
        duration={playerRef.current?.getDuration() || 0}
        excessTimestampWidth={excessTimestampWidth}
        showTimeline={showTimeline}
        // setShowTimeline={setShowTimeline}
        // waveformProgress={waveformProgress}
        zoomSize={zoomSize}
        setZoomSize={setZoomSize}
        isWaveformReady={waveformIsReady}
        timelineWidth={timelineWidth}
      />
    </div>
  );
};

export default ShareVideo;

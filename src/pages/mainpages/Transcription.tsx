/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
import TranscriptVideo from '@/components/customs/Transcript/TranscriptVideo';
import TranscriptionContainer from '@/components/customs/Transcription/TranscriptionContainer';

import Heading from '@/components/customs/Typography/Heading';
import { Modal } from '@/components/customs/Wrappers';
import { Button, Input } from '@/components/ui';
import { useAudioStreamService } from '@/dataServices/salina/audioStream';
import { useVideo } from '@/hooks/useVideo';
import { copyText } from '@/lib/helpers/copyText';
import { durationToTimestamp } from '@/lib/helpers/durationToTimestamp';
import { convertDurationToFormat } from '@/lib/helpers/durationToTimestampArray';
import {
  extractServerErrorMessage,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
// import { useAuthStore } from '@/zustand/stores/authStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { formatDistanceStrict } from 'date-fns';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import WaveSurfer from 'wavesurfer.js';

import Timeline from '@/components/customs/Timeline/Timeline';
import TranscriptChat from '@/components/customs/Transcript/TranscriptChat';
import TranscriptNotes from '@/components/customs/Transcript/TranscriptNotes';
import TranscriptWithCC from '@/components/customs/Transcript/TranscriptWithCC';
import TranscriptionHeader from '@/components/customs/Transcription/TranscriptionHeader';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
// import useMediaQuery from '@/hooks/useMediaQuery';

const Transcription = () => {
  const waveformRef = useRef<any>(null);
  const [searchParams] = useSearchParams();
  const id = searchParams.get('processId');

  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const isInSentenceRoute = pathname.includes('sentence');
  // const { user } = useAuthStore();
  const { resetTranslatedData } = useTranslatedStore(['resetTranslatedData']);

  const {
    setProcessId,
    videoDetails,
    closeCaptionDetails,
    chunkedDuration,
    setChunkedDuration,
    currentTimestamp,
    setCurrentTimestamp,
    clickedProgress,
    setClickedProgress,
    processId,
    audioStreamLink,
    setAudioStreamLink,
    showShareModal,
    setShowShareModal,
    generatedShareToken,
    salinaTranscribe,
    setVideoLink,
    showTranscriptWithCC,
    showNotes,
    showChatroom,
  } = transcribeStore([
    'setProcessId',
    'videoDetails',
    'closeCaptionDetails',
    'chunkedDuration',
    'setChunkedDuration',
    'currentTimestamp',
    'setCurrentTimestamp',
    'clickedProgress',
    'setClickedProgress',
    'processId',
    'audioStreamLink',
    'setAudioStreamLink',
    'showShareModal',
    'setShowShareModal',
    'generatedShareToken',
    'salinaTranscribe',
    'setVideoLink',
    'showTranscriptWithCC',
    'showNotes',
    'showChatroom',
  ]);

  const {
    playerRef,
    videoPlayer,
    videoCurrentTime,
    setVideoCurrentTime,
    setIsVideoPlaying,
    showVideo,
    setShowPip,
    setResetPlayerState,
  } = videoPlayerStore([
    'playerRef',
    'videoPlayer',
    'videoCurrentTime',
    'setVideoCurrentTime',
    'setIsVideoPlaying',
    'showVideo',
    'setShowPip',
    'setResetPlayerState',
  ]);
  const { getTranscript, getVideoDetails, isVideoDetailsLoading } = useVideo();
  const { waveformIsReady, setIsWaveformReady, showTimeline } =
    useTimelineStore(['waveformIsReady', 'setIsWaveformReady', 'showTimeline']);

  const { audioStream } = useAudioStreamService();
  // const isIpadView = useMediaQuery('(min-width: 1020px)');

  const resizablePanelWidth = ({
    sizeContainer,
  }: {
    sizeContainer: 'max' | 'min' | 'default';
  }): number => {
    if (sizeContainer === 'default') {
      if (makewithairoute || isInSentenceRoute) {
        return 35;
      }
      return 30;
    }

    if (sizeContainer === 'min') {
      if (makewithairoute || isInSentenceRoute) {
        return 30;
      }
      return 30;
    }

    if (sizeContainer === 'max') {
      if (makewithairoute || isInSentenceRoute) {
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
        ? durationToTimestamp(videoPlayer.videoDuration, 'HH:mm:ss.SSS')
        : '00:00:00',
    [closeCaptionDetails, videoPlayer.videoDuration],
  );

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
        // setCurrentTimestamp(durationToTimestamp(time));
        setCurrentTimestamp(chunkedDuration[chunkedDuration.length - 1]);
      }
    },
    [videoCurrentTime],
  );

  const fetchData = useCallback(async () => {
    try {
      const response = await audioStream({
        process_id: processId as string,
      });
      const url = response.data.audio_stream_url;

      setAudioStreamLink(url);
    } catch (error: any) {
      const { serverResponse } = extractServerErrorMessage(error);
      if (serverResponse === 'not found') {
        return;
      }

      console.error(error);
    }
  }, [processId, salinaTranscribe]);

  // useEffect(() => {
  //   if (videoPlayer) {
  //     setCurrentTimestamp(durationToTimestamp(videoPlayer.videoCurrentTime));
  //   }
  // }, []);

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
    setShowPip(false);
    setVideoLink('');
    setResetPlayerState();

    // if (!id) return;

    // if (user) {
    setProcessId(id!);
    getTranscript(30);
    // }

    return () => {
      resetTranslatedData();
    };
  }, []);

  useEffect(() => {
    if (currentTimestamp) {
      getVideoDetails({ isChunking: true });
    }
  }, [currentTimestamp]);

  useEffect(() => {
    if (processId) {
      fetchData();
    }
  }, [processId]);

  useEffect(() => {
    if (waveformRef.current) {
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
        // width: 'fit-content',
        // normalize: true,
      });

      wavesurfer.load(audioStreamLink);

      wavesurfer.on('ready', () => {
        waveformRef.current = wavesurfer;
      });

      wavesurfer.on('redrawcomplete', () => {
        // wavesurfer.zoom(zoomSize + 150);
        setIsWaveformReady(true);
      });

      wavesurfer.on('redraw', () => {
        setIsWaveformReady(false);
      });

      wavesurfer.on('loading', () => {
        // console.log('loading');
        setIsWaveformReady(false);
        // setWaveformProgress(percent);
      });

      return () => wavesurfer.destroy();
    }
  }, [
    // waveformRef,
    // showTimeline,
    audioStreamLink,
    // timelineWidth,
    // videoPlayer.videoDuration,
  ]);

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

  // if (isIpadView === null) {
  //   return <div className="invisible">loading</div>;
  // }

  return (
    <div className=" bg-red-500/0 w-full h-full">
      <TranscriptionHeader />
      <div className="flex flex-col bg-red-500/0 h-[calc(100svh-3rem)]">
        <ResizablePanelGroup direction="horizontal" className="">
          <ResizablePanel minSize={50}>
            {/* <iframe
              id="Salina-Iframe-FFMPEG"
              loading="lazy"
              title="Salina-Iframe-FFMPEG"
              src="https://ffmpeg-poc.vercel.app/"
              width="100%"
              height="300px"
            /> */}
            <TranscriptionContainer />
          </ResizablePanel>
          <ResizableHandle
            withHandle
            handleParentClassName="translate-y-[3rem]"
            className="bg-stroke-card"
          />
          {showVideo && (
            <ResizablePanel
              defaultSize={resizablePanelWidth({ sizeContainer: 'default' })}
              minSize={resizablePanelWidth({ sizeContainer: 'min' })}
              maxSize={resizablePanelWidth({ sizeContainer: 'max' })}
            >
              <div className="w-full h-full">
                <TranscriptVideo />
              </div>
            </ResizablePanel>
          )}
          {showChatroom && (makewithairoute || isInSentenceRoute) && (
            <ResizablePanel defaultSize={30} minSize={30} maxSize={40}>
              <div className="w-full h-full">
                <TranscriptChat />
              </div>
            </ResizablePanel>
          )}
          {showNotes && (makewithairoute || isInSentenceRoute) && (
            <ResizablePanel defaultSize={30} minSize={30} maxSize={40}>
              <div className="w-full h-full">
                <TranscriptNotes />
              </div>
            </ResizablePanel>
          )}
          {showTranscriptWithCC && makewithairoute && (
            <ResizablePanel defaultSize={30} minSize={33} maxSize={40}>
              <div className="w-full h-full">
                <TranscriptWithCC />
              </div>
            </ResizablePanel>
          )}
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

      {showShareModal && (
        <Modal
          open={showShareModal}
          className="w-[35dvw] h-fit !p-0"
          onClose={() => setShowShareModal(false)}
          children={
            <div className="flex flex-col py-6 px-8 gap-3 w-full">
              <Heading
                title={videoDetails?.transcription_name}
                level={5}
                className="font-semibold break-words line-clamp-3"
              >
                Share {`"${videoDetails?.transcription_name}"`}
              </Heading>
              <hr />
              <div className="flex flex-col w-full">
                <span className="font-semibold text-base">Public Access</span>
                <span className="text-sm opacity-30">
                  Anyone with the link can view
                </span>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    id="share-link-input-transcription"
                    type="text"
                    placeholder="Share Link"
                    className=""
                    readOnly
                    value={`${window.location.origin}/video/shared?share=${generatedShareToken}`}
                  />
                </div>
                <Button
                  id="copy-link-button-transcription"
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
    </div>
  );
};

export default Transcription;

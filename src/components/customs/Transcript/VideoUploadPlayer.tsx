/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/no-find-dom-node */
import { useSetPlayerLink } from '@/hooks/useSetPlayerLink';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { memo, useEffect, useMemo, useRef } from 'react';
import { AudioVisualizer3D } from '../Video';
import AudioVisualizer from '../Video/AudioVisualizer';
import AudioVisualizerBlob from '../Video/AudioVisualizerBlob';
import AudioVisualizerCircular from '../Video/AudioVisualizerCircular';
import AudioVisualizerOrganic from '../Video/AudioVisualizerOrganic';
import AudioVisualizerSmoothBlob from '../Video/AudioVisualizerSmoothBlob';
import VideoJSContainer from '../Video/VideoJSContainer';

/**
 * Render a video upload player that handles audio and video playback.
 * Accepts an optional parameter to enable Picture-in-Picture mode.
 *
 * @param {boolean} isPip - Indicates whether to enable Picture-in-Picture mode.
 */
const VideoUploadPlayer = memo(() => {
  const { transcodedData } = useVideoStore(['transcodedData']);

  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const { videoLink, videoDetails, selectedAnimation } = transcribeStore([
    'videoLink',
    'videoDetails',
    'selectedAnimation',
  ]);

  const { setPlayerLink } = useSetPlayerLink();

  const memoizedVideoLink = useMemo(() => {
    return videoLink && <VideoJSContainer url={videoLink} />;
  }, [videoLink, transcodedData.audio_url, transcodedData.video_url]);

  useEffect(() => {
    if (
      !transcodedData.audio_url &&
      !transcodedData.video_url &&
      !videoDetails?.transcription_name
    ) {
      return;
    }

    setPlayerLink({
      file_name: videoDetails?.transcription_name!,
      audioUrl: transcodedData.audio_url,
      videoUrl: transcodedData.video_url as string,
    });
  }, [
    transcodedData.audio_url,
    transcodedData.video_url,
    transcodedData.file_name,
    videoDetails,
  ]);

  const isAudioFile =
    videoDetails?.transcription_name?.includes('.mp3') ||
    uploadFileTypeChecker(videoDetails?.transcription_name!) === 'audio';

  const renderAudioVisualizer = () => {
    if (selectedAnimation === 'circular-plain')
      return (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[53%]">
          <AudioVisualizerBlob />
        </div>
      );

    if (selectedAnimation === 'organic')
      return (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <AudioVisualizerOrganic />
        </div>
      );

    if (selectedAnimation === 'smooth-blob')
      return (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden">
          <AudioVisualizerSmoothBlob />
        </div>
      );

    if (selectedAnimation === 'circular')
      return (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden">
          <AudioVisualizerCircular />
        </div>
      );

    if (selectedAnimation === '3d')
      return (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden">
          <AudioVisualizer3D />
        </div>
      );

    return (
      <AudioVisualizer className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
    );
  };

  return (
    <div
      ref={videoContainerRef}
      className={cn(
        'relative isolate h-full w-full overflow-hidden rounded-lg bg-nav-main',
        isAudioFile && 'rounded-none',
      )}
    >
      {isAudioFile &&
        // <AudioVisualizer className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
        renderAudioVisualizer()}

      {memoizedVideoLink}
    </div>
  );
});

export default VideoUploadPlayer;

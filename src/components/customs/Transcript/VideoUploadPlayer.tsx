/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/no-find-dom-node */
import { useSetPlayerLink } from '@/hooks/useSetPlayerLink';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { memo, useEffect, useMemo, useRef } from 'react';
import AudioVisualizer from '../Video/AudioVisualizer';
import VideoJSContainer from '../Video/VideoJSContainer';

interface Props {
  isPip?: boolean;
}

/**
 * Render a video upload player that handles audio and video playback.
 * Accepts an optional parameter to enable Picture-in-Picture mode.
 *
 * @param {boolean} isPip - Indicates whether to enable Picture-in-Picture mode.
 */
const VideoUploadPlayer = memo(({ isPip = false }: Props) => {
  const { transcodedData } = useVideoStore(['transcodedData']);

  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const { videoLink, videoDetails } = transcribeStore([
    'videoLink',
    'videoDetails',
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

  return (
    <div
      ref={videoContainerRef}
      className={cn(
        'relative isolate h-full w-full rounded-lg bg-nav-main',
        isAudioFile && 'rounded-none',
      )}
    >
      {isAudioFile && (
        <AudioVisualizer
          className={cn(
            'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[70%]',
            isPip && '-translate-y-1/2',
          )}
        />
      )}

      {memoizedVideoLink}
    </div>
  );
});

export default VideoUploadPlayer;

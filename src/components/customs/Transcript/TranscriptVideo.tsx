/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-named-as-default */
// import { Button } from '@/components/ui';
import { TRANSCRIPT_YT } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useRef } from 'react';
import screenfull from 'screenfull';
import Heading from '../Typography/Heading';
import Controller from '../Video/Controller';
import ProofreadProgress from './ProofreadProgress';
import VideoPlayer from './VideoPlayer';

/**
 * Render the video transcript interface, including video player and controls.
 * Manages fullscreen toggle functionality and displays video details.
 */
const TranscriptVideo = () => {
  const { videoDetails, currentCloseCaption, selectedCCToShow } =
    transcribeStore([
      'videoDetails',
      'currentCloseCaption',
      'selectedCCToShow',
    ]);
  const { setIsFullscreen, isFullscreen } = videoPlayerStore([
    'setIsFullscreen',
    'isFullscreen',
  ]);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const toggleFullscreen = () => {
    if (videoContainerRef.current) {
      if (screenfull.isEnabled) {
        screenfull.toggle(videoContainerRef.current);

        screenfull.on('change', () => {
          if (screenfull.isFullscreen) {
            setIsFullscreen(true);
          } else {
            setIsFullscreen(false);
          }
        });
      }
    }
  };

  return (
    <div className="h-full bg-background-main">
      <div className="flex h-full flex-col">
        <div
          className={cn(
            'w-full bg-green-500/0',
            videoDetails?.file_type === TRANSCRIPT_YT && '',
          )}
        >
          <div
            id="video-parent-container"
            ref={videoContainerRef}
            className={cn(
              'relative h-full w-full bg-red-500/0',
              videoDetails?.file_type !== TRANSCRIPT_YT && 'h-fit',
            )}
          >
            <div
              className={cn(
                'relative aspect-video w-full',
                isFullscreen && 'h-[90%]',
              )}
            >
              <VideoPlayer />
              <div className="absolute bottom-1 right-1/2 w-full translate-x-1/2 bg-black/70 text-center">
                {currentCloseCaption && selectedCCToShow !== 'off' && (
                  <p className="mx-auto w-[80%] break-words text-white">
                    {currentCloseCaption}
                  </p>
                )}
              </div>
            </div>

            <div
              className={cn(
                'w-full border-b border-stroke-card bg-red-500/0 pt-2',
                isFullscreen && 'bg-black/50',
              )}
            >
              <Controller toggleFullScreen={toggleFullscreen} />
            </div>
          </div>
        </div>

        <div
          className={cn(
            'flex h-[10%] w-full flex-1 flex-col gap-2 bg-red-500/0 p-5 pb-3 pt-3',
          )}
        >
          <div className="max-w-[50rem] bg-red-500/0">
            <Heading
              title={videoDetails?.transcription_name}
              level={6}
              className="w-full truncate font-semibold"
            >
              {videoDetails?.transcription_name || 'No Name'}
            </Heading>
          </div>

          <ProofreadProgress />

          {/* <TranscriptDescription /> */}
        </div>
      </div>
    </div>
  );
};

export default TranscriptVideo;

/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-named-as-default */
import { EXTENSION_NAME_REGEX, TRANSCRIPT_YT } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { memo, useRef } from 'react';
import screenfull from 'screenfull';
import VideoUploadController from '../Video/VideoUploadController';
import TranscriptDescription from './TranscriptDescription';
import VideoUploadPlayer from './VideoUploadPlayer';

/**
 * Memoizes the component to optimize performance.
 * Renders the video upload interface with transcription features.
 */
const TranscriptVideoUpload = () => {
  const { videoDetails, currentCloseCaption, selectedCCToShow } =
    transcribeStore([
      'videoDetails',
      'currentCloseCaption',
      'selectedCCToShow',
    ]);
  const { setIsFullscreen, isFullscreen, insideModal, showPip } =
    videoPlayerStore([
      'setIsFullscreen',
      'isFullscreen',
      'insideModal',
      'showPip',
    ]);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const { transcodedData } = useVideoStore(['transcodedData']);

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

  const transcriptName =
    videoDetails?.transcription_name?.replace(EXTENSION_NAME_REGEX, '') ||
    transcodedData.default_title;

  return (
    <div className="h-full bg-nav-main">
      <div className="flex h-full flex-col">
        <div
          className={cn(
            'w-full bg-background-main',
            videoDetails?.file_type === TRANSCRIPT_YT && '',
          )}
        >
          <div
            id="video-parent-container"
            ref={videoContainerRef}
            className={cn(
              'relative h-full w-full bg-red-500/0',
              videoDetails?.file_type !== TRANSCRIPT_YT && 'h-full',
            )}
          >
            <div
              className={cn(
                'relative aspect-video w-full',
                isFullscreen && 'h-[100%]',
              )}
            >
              {!insideModal && !showPip && <VideoUploadPlayer />}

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
                'hidden w-full border-b border-stroke-card bg-red-500/0 pt-2',
                isFullscreen && 'bg-black/50',
              )}
            >
              <VideoUploadController toggleFullScreen={toggleFullscreen} />
            </div>
          </div>
        </div>

        <div
          className={cn(
            'flex h-[10%] w-full flex-1 flex-col gap-2 border-t border-borderColor-400 p-4',
          )}
        >
          <TranscriptDescription transcriptName={transcriptName} />
        </div>
      </div>
    </div>
  );
};

export default memo(TranscriptVideoUpload);

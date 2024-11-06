/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-named-as-default */
// import { Button } from '@/components/ui';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useRef } from 'react';
import screenfull from 'screenfull';
// import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { TRANSCRIPT_YT } from '@/lib/constants';
import Heading from '../Typography/Heading';
import ProofreadProgress from './ProofreadProgress';
import TranscriptDescription from './TranscriptDescription';
import VideoPlayer from './VideoPlayer';
import Controller from '../Video/Controller';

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
  // const { showTimeline } = useTimelineStore();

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
    <div className="bg-background-main h-full">
      <div className="flex flex-col h-full">
        <div
          className={cn(
            'bg-green-500/0 w-full',
            videoDetails?.file_type === TRANSCRIPT_YT && '',
          )}
        >
          <div
            id="video-parent-container"
            ref={videoContainerRef}
            className={cn(
              'w-full relative h-full bg-red-500/0 ',
              videoDetails?.file_type !== TRANSCRIPT_YT && 'h-fit',
            )}
          >
            <div
              className={cn(
                'w-full relative aspect-video',
                isFullscreen && 'h-[90%]',
              )}
            >
              {/* // fixed inset-0 z-[999] */}
              <VideoPlayer />
              <div className="absolute bg-black/70 bottom-1 right-1/2 translate-x-1/2 text-center w-full">
                {currentCloseCaption && selectedCCToShow !== 'off' && (
                  <p className="text-white break-words w-[80%] mx-auto">
                    {currentCloseCaption}
                  </p>
                )}
              </div>
            </div>

            <div
              className={cn(
                'w-full border-b border-stroke-card pt-2 bg-red-500/0',
                isFullscreen && 'bg-black/50',
              )}
            >
              {/* conrtolls */}
              <Controller toggleFullScreen={toggleFullscreen} />
            </div>
          </div>
        </div>

        <div
          className={cn(
            'p-5 pt-3 pb-3 bg-red-500/0 flex flex-col gap-2 w-full flex-1 h-[10%]',
            // showTimeline && 'h-[calc(100vh-35rem)]',
          )}
        >
          <div className="max-w-[50rem] bg-red-500/0">
            {/* Title */}
            <Heading
              title={videoDetails?.transcription_name}
              level={6}
              className="font-semibold truncate w-full"
            >
              {videoDetails?.transcription_name || 'No Name'}
            </Heading>
          </div>

          <ProofreadProgress />

          <TranscriptDescription
            fileName={videoDetails?.transcription_name}
            description={videoDetails?.description}
            createdDate={videoDetails?.date_created as string}
          />
        </div>
      </div>
    </div>
  );
};

export default TranscriptVideo;

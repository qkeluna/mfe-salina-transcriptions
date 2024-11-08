/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-named-as-default */
// import { Button } from '@/components/ui';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo, useRef } from 'react';
import screenfull from 'screenfull';
// import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { EXTENSION_NAME_REGEX, TRANSCRIPT_YT } from '@/lib/constants';
import { useVideoStore } from '@/zustand/stores/videoStore';
import Heading from '../Typography/Heading';
import VideoUploadController from '../Video/VideoUploadController';
import ProofreadProgress from './ProofreadProgress';
import VideoUploadPlayer from './VideoUploadPlayer';
import LazyLoader from '../LazyLoader/LazyLoader';
import TranscriptDescription from './TranscriptDescription';

interface Props {
  botResponse?: string;
}

const TranscriptVideoUpload = memo(({ botResponse }: Props) => {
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
  const { transcodedData, refetch } = useVideoStore([
    'transcodedData',
    'refetch',
  ]);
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

  const transcriptName =
    videoDetails?.transcription_name?.replace(EXTENSION_NAME_REGEX, '') ||
    transcodedData.default_title;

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
              videoDetails?.file_type !== TRANSCRIPT_YT && 'h-full',
            )}
          >
            <div
              className={cn(
                'w-full relative aspect-video',
                isFullscreen && 'h-[100%]',
              )}
            >
              <VideoUploadPlayer />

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
                'w-full border-b border-stroke-card pt-2 bg-red-500/0 hidden',
                isFullscreen && 'bg-black/50',
              )}
            >
              {/* conrtolls */}
              <VideoUploadController toggleFullScreen={toggleFullscreen} />
            </div>
          </div>
        </div>

        <div
          className={cn(
            'p-5 pt-3 pb-3 border-t border-borderColor-400  flex flex-col gap-2 w-full flex-1 h-[10%]',
            // showTimeline && 'h-[calc(100vh-35rem)]',
          )}
        >
          <div>
            {/* Title */}
            <Heading
              title={transcriptName}
              level={6}
              className="font-semibold line-clamp-1"
            >
              {transcriptName}
            </Heading>
          </div>

          <ProofreadProgress />

          {refetch ? (
            <LazyLoader />
          ) : (
            <TranscriptDescription description={botResponse} />
          )}
        </div>
      </div>
    </div>
  );
});

export default TranscriptVideoUpload;

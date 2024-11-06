/* eslint-disable jsx-a11y/no-static-element-interactions */
import {
  CloseCaption,
  DoubleRightArrow,
  ExpandArrow,
  PauseIcon,
  PictureInPicture,
  PlayIcon,
  VolumeHigh,
} from '@/assets/icons';

import { Button } from '@/components/ui';
import { Slider } from '@/components/ui/slider';
import {
  convertSecondsToTimestamp,
  isInMobileDevice,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
// import useMoveTime from '@/hooks/useMoveTime';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { videoControllerLang } from '@/lib/lang/videoControllerLang';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  CloseCaptionType,
  transcribeStore,
} from '@/zustand/stores/transcribeStore';
import { CheckIcon } from '@radix-ui/react-icons';
import { useTheme } from '@/components/ui/theme-provider';

type Props = {
  toggleFullScreen?: () => void;
};

const Controller = ({ toggleFullScreen }: Props) => {
  const { pathname } = useLocation();
  const isSharedVideo = pathname === '/video/shared';
  const {
    videoPlayer,
    setVideoPlayer,
    playerRef,
    isVideoPlaying,
    setIsVideoPlaying,
    setVideoCurrentTime,
    videoCurrentTime,
    // setShowClosCaption,
    // showClosCaption,
    setShowPip,
    setShowVideo,
    isFullscreen,
  } = videoPlayerStore([
    'videoPlayer',
    'playerRef',
    'isVideoPlaying',
    'setIsVideoPlaying',
    'setVideoPlayer',
    'setVideoCurrentTime',
    'videoCurrentTime',
    // setShowClosCaption,
    // showClosCaption,
    'setShowPip',
    'setShowVideo',
    'isFullscreen',
  ]);
  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);
  const { setSelectedCCToShow, selectedCCToShow } = transcribeStore([
    'setSelectedCCToShow',
    'selectedCCToShow',
  ]);
  const { waveformIsReady } = useTimelineStore(['waveformIsReady']);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentTimestamp, setCurrentTimeStamp] = useState('');
  const [showVolume, setShowVolume] = useState(false);

  // cc for close caption
  const [showCCMenu, setShowCCMenu] = useState(false);
  let timeoutId: any;

  const { theme } = useTheme();

  const setPlayerTime = (newTime: number) => {
    if (!playerRef?.current?.seekTo) return;

    playerRef.current.seekTo(newTime);
    setVideoCurrentTime(newTime);
    setIsVideoPlaying(true);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   // videoCurrentTime: newTime,
    //   videoIsPlaying: true,
    // });
  };

  const currentVolume = useMemo(
    () => videoPlayer.videoVolume * 100 || 0,
    [videoPlayer.videoVolume, videoPlayer.videoDuration],
  );

  const handleOnTimeChange = (number: number[]) => {
    setIsVideoPlaying(false);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: false,
    // });

    const targetTime = number[0];
    setCurrentProgress(targetTime);
    const newTime = Number(targetTime * videoPlayer.videoDuration) / 100;

    const converted = convertSecondsToTimestamp(newTime);
    setCurrentTimeStamp(converted);
  };

  const handleOnCommitTimeChange = (number: number[]) => {
    const targetTime = number[0];
    setCurrentProgress(targetTime);

    const newTime = Number(targetTime * videoPlayer.videoDuration) / 100;
    setTimeout(() => {
      setPlayerTime(newTime);
    }, 100);
  };

  const handleOnVolumeChange = (number: number[]) => {
    const volume = number[0] / 100;

    setVideoPlayer({
      ...videoPlayer,
      videoVolume: volume,
      previousVideoVolume: volume,
    });
  };

  const moveTime = ({
    addTime,
    minusTime,
  }: {
    addTime?: boolean;
    minusTime?: boolean;
  }) => {
    const addedTime = 10;
    const currentTime = videoCurrentTime;
    const videoDurationTime = videoPlayer.videoDuration;
    setIsVideoPlaying(false);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: false,
    // });

    if (addTime) {
      if (videoDurationTime - currentTime < addedTime) {
        setTimeout(() => {
          setPlayerTime(videoDurationTime);
        }, 100);

        return videoDurationTime;
      }

      const newTime = currentTime + addedTime;

      setTimeout(() => {
        setPlayerTime(newTime);
      }, 100);
      return newTime;
    }

    if (minusTime) {
      if (currentTime <= 0) return 0;

      const newTime = currentTime - addedTime;
      setTimeout(() => {
        setPlayerTime(newTime);
      }, 100);
      return newTime;
    }

    return currentTime;
  };

  const handleButtonMouseEnter = () => {
    setShowVolume(true);
    setShowCCMenu(false);
  };

  const handleButtonMouseLeave = () => {
    timeoutId = setTimeout(() => {
      if (showVolume) {
        setShowVolume(false);
      }
      if (showCCMenu) {
        setShowCCMenu(false);
      }
    }, 100);
  };

  const handleDivMouseEnter = () => {
    clearTimeout(timeoutId); // Clear the timeout to prevent hiding volume when entering

    if (showVolume) {
      setShowVolume(true);
    }

    if (showCCMenu) {
      setShowCCMenu(true);
    }
  };

  const handleDivMouseLeave = () => {
    setShowVolume(false);
    setShowCCMenu(false);
  };

  const handleToggleMute = () => {
    // console.log(isIpadView);
    // console.log(navigator);
    // if (isIpadView) {
    //   setShowVolume(!showVolume);
    // }

    if (isInMobileDevice()) {
      setShowVolume(!showVolume);
      return;
    }

    if (videoPlayer.videoVolume === 0) {
      setVideoPlayer({
        ...videoPlayer,
        videoVolume: videoPlayer.previousVideoVolume,
      });
      return;
    }

    setVideoPlayer({
      ...videoPlayer,
      videoVolume: 0,
    });
  };

  const mobileDevice = isInMobileDevice();

  useEffect(() => {
    setCurrentProgress(
      (videoCurrentTime * 100) / videoPlayer.videoDuration || 0,
    );

    setCurrentTimeStamp(convertSecondsToTimestamp(videoCurrentTime));
  }, [videoCurrentTime, videoPlayer.videoDuration]);

  return (
    <div className="px-3 text-text-paragraph">
      <Slider
        id="video-controller-slider"
        onValueCommit={handleOnCommitTimeChange}
        disabled={!videoPlayer.videoIsReady || !waveformIsReady}
        className={cn('w-full')}
        slideThumbClassName="border-none"
        sliderTrackClassName={cn(
          '',
          isFullscreen && 'bg-background-main/20',
          theme !== 'light' && 'bg-[#E4E4E7]',
        )}
        value={[currentProgress]}
        onValueChange={handleOnTimeChange}
        step={0.01}
      />

      <div className="flex items-center justify-between py-3">
        <div className="flex gap-4 flex-1 bg-red-400/0">
          <div className="flex items-center gap-1">
            <Button
              id="video-controller-for-playback"
              disabled={!videoPlayer.videoIsReady || !waveformIsReady}
              onClick={() => moveTime({ minusTime: true })}
              className="p-0 hover:bg-transparent"
              variant="ghost"
              icon={
                <DoubleRightArrow
                  className={cn(
                    'w-[2rem] rotate-180 text-text-paragraph',
                    isFullscreen && 'text-white',
                  )}
                />
              }
            />
            <Button
              id="video-controller-for-pause-play"
              disabled={!videoPlayer.videoIsReady || !waveformIsReady}
              onClick={() => {
                if (isVideoPlaying) {
                  playerRef?.current?.getInternalPlayer()?.pause();
                  setVideoPlayer({
                    ...videoPlayer,
                    videoIsPlaying: false,
                  });
                } else {
                  playerRef?.current?.getInternalPlayer()?.play();
                  setVideoPlayer({
                    ...videoPlayer,
                    videoIsPlaying: true,
                  });
                }
              }}
              className="p-0 hover:bg-transparent"
              variant="ghost"
              icon={
                isVideoPlaying ? (
                  <PauseIcon
                    className={cn(
                      'w-[2rem] text-text-paragraph',
                      isFullscreen && 'text-white',
                    )}
                  />
                ) : (
                  <PlayIcon
                    className={cn(
                      'w-[2rem] text-text-paragraph',
                      isFullscreen && 'text-white',
                    )}
                  />
                )
              }
            />
            <Button
              id="video-controller-for-playforward"
              disabled={!videoPlayer.videoIsReady || !waveformIsReady}
              onClick={() => moveTime({ addTime: true })}
              className="p-0 hover:bg-transparent"
              variant="ghost"
              icon={
                <DoubleRightArrow
                  className={cn(
                    'w-[2rem] text-text-paragraph',
                    isFullscreen && 'text-white',
                  )}
                />
              }
            />
          </div>

          <div className="flex gap-3 items-center">
            <div className="relative">
              <Button
                id="video-controller-for-volume"
                disabled={!videoPlayer.videoIsReady || !waveformIsReady}
                onClick={handleToggleMute}
                className={cn(
                  'p-0 hover:bg-transparent',
                  mobileDevice && 'hidden',
                )}
                variant="ghost"
                onMouseEnter={handleButtonMouseEnter}
                onMouseLeave={handleButtonMouseLeave}
                icon={
                  <VolumeHigh
                    className={cn(
                      'w-[1.5rem] text-text-paragraph',
                      isFullscreen && 'text-white',
                    )}
                    muteClassName={cn(
                      'w-[1.5rem] text-text-paragraph',
                      isFullscreen && 'text-white',
                    )}
                    volumePercentage={currentVolume}
                  />
                }
              />
              {showVolume && (
                <div
                  className="absolute bottom-10 bg-background-main border border-icon-main/20 rounded-md shadow-sm p-3 -translate-x-1/2 left-1/2"
                  onMouseEnter={handleDivMouseEnter}
                  onMouseLeave={handleDivMouseLeave}
                >
                  <Slider
                    id="video-controller-volume-slider"
                    orientation="vertical"
                    slideThumbClassName="border-none"
                    sliderTrackClassName={cn(
                      'h-[5rem] data-[orientation=vertical]:w-[6px]',
                      theme !== 'light' && 'bg-[#E4E4E7]',
                    )}
                    value={[currentVolume]}
                    onValueChange={handleOnVolumeChange}
                    step={0.01}
                  />
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <div className="relative">
                <Button
                  id="video-controller-for-close-caption"
                  disabled={!videoPlayer.videoIsReady || !waveformIsReady}
                  // onClick={() => setShowClosCaption(!showClosCaption)}
                  onClick={() => setShowCCMenu(!showCCMenu)}
                  onMouseLeave={handleButtonMouseLeave}
                  className="p-0 hover:bg-transparent "
                  variant="ghost"
                  icon={
                    <CloseCaption
                      className={cn(
                        'w-[1.5rem] text-text-paragraph',
                        isFullscreen && 'text-white',
                      )}
                    />
                  }
                />
                {/* // * close caption (cc) menu */}
                {showCCMenu && (
                  <div
                    onMouseEnter={handleDivMouseEnter}
                    onMouseLeave={handleDivMouseLeave}
                    className="absolute h-fit w-[7rem] grid bg-background-main top-0 left-1/2 -translate-x-1/2 -translate-y-[100%] border border-background-main/20 rounded-md shadow-sm"
                  >
                    {videoControllerLang.closeCaptionMenu.map((item) => {
                      return (
                        <Button
                          id={`video-controller-close-caption-menu-${item.label}`}
                          key={`video-controller-close-caption-menu-${item.label}`}
                          childClass="flex-row-reverse justify-between"
                          icon={
                            item.label === selectedCCToShow && (
                              <CheckIcon className="h-4 w-4" />
                            )
                          }
                          onClick={() => {
                            setSelectedCCToShow(item.label as CloseCaptionType);
                            setShowCCMenu(false);
                          }}
                          disabled={
                            hideTranslatedData && item.label === 'translated'
                          }
                          variant="ghost"
                          className={cn(
                            'capitalize cursor-pointer p-0 hover:bg-transparent text-left px-2 hover:text-text-paragraph',
                            // item.label === selectedCCToShow && 'bg-red-300',
                          )}
                        >
                          {item.label}
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>

              <Button
                id="video-controller-enter-PIP"
                disabled={!videoPlayer.videoIsReady || !waveformIsReady}
                onClick={() => {
                  setShowVideo(false);
                  setShowPip(true);
                  setIsVideoPlaying(false);
                  // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
                }}
                className={cn(
                  'p-0 hover:bg-transparent',
                  isSharedVideo && 'hidden',
                )}
                variant="ghost"
                icon={
                  <PictureInPicture
                    className={cn(
                      'w-[1.5rem] text-text-paragraph',
                      isFullscreen && 'text-white',
                    )}
                  />
                }
              />
              <Button
                id="video-controller-for-enter-exit-fullscreen"
                disabled={!videoPlayer.videoIsReady || !waveformIsReady}
                onClick={toggleFullScreen}
                className="p-0 hover:bg-transparent"
                variant="ghost"
                icon={
                  <ExpandArrow
                    className={cn(
                      'w-[1.4rem] text-text-paragraph',
                      isFullscreen && 'text-white',
                    )}
                  />
                }
              />
            </div>
          </div>
        </div>

        <div
          className={cn(
            'flex flex-col bg-red-500/0 w-[6.6rem] items-end text-sm min-[1015px]:text-base',
            isFullscreen && 'text-white',
          )}
        >
          <p>{currentTimestamp}</p>
          <p>{convertSecondsToTimestamp(videoPlayer.videoDuration)}</p>
        </div>
      </div>
    </div>
  );
};

export default Controller;

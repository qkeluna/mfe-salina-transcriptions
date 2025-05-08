/* eslint-disable no-underscore-dangle */
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useLocation } from 'react-router-dom';

interface Props {
  time: number;
  isPlaying?: boolean;
  playVideo?: boolean;
  pauseVideo?: boolean;
}

/**
 * Manages video playback time and state.
 *
 * @returns {Object} An object containing the jumpTime and handleMoveTime functions.
 */
const useMoveTime = () => {
  const {
    isVideoPlaying,
    setIsVideoPlaying,
    setVideoCurrentTime,
    playerRef,
    setShowPip,
    showVideo,
    videoJSPlayerRef,
  } = videoPlayerStore([
    'isVideoPlaying',
    'setIsVideoPlaying',
    'setVideoCurrentTime',
    'playerRef',
    'setShowPip',
    'showVideo',
    'videoJSPlayerRef',
  ]);
  const { pathname } = useLocation();

  /**
   * Handles moving the video playback time.
   *
   * @param {Object} params - The parameters for moving time.
   * @param {number} params.time - The time to move to.
   * @param {boolean} [params.isPlaying] - Indicates if the video is currently playing.
   */
  const handleMoveTime = ({ time, isPlaying }: Props) => {
    if (
      showVideo === true &&
      (pathname.includes('transcription') ||
        pathname.includes('/transcriptions'))
    ) {
      setShowPip(false);
    } else {
      setShowPip(true);
    }

    let newTime = time;
    if (time < 1) {
      newTime = 0; // set time to start if time is less than 1
    }

    if (playerRef && playerRef.current) {
      playerRef.current.seekTo(newTime);
      setVideoCurrentTime(newTime);
      const playingHolder = isPlaying || false;
      setIsVideoPlaying(isVideoPlaying || playingHolder);
    }
  };

  /**
   * Jumps to a specific time in the video.
   *
   * @param {Object} params - The parameters for jumping time.
   * @param {number} params.time - The time to jump to.
   * @param {boolean} [params.playVideo] - Indicates if the video should start playing.
   * @param {boolean} [params.pauseVideo] - Indicates if the video should pause.
   */
  const jumpTime = ({
    time,
    playVideo,
    pauseVideo,
  }: Omit<Props, 'isPlaying'>) => {
    if (videoJSPlayerRef.player_) {
      videoJSPlayerRef.currentTime(time);
      setVideoCurrentTime(time);

      if (playVideo) {
        videoJSPlayerRef.play();
      }

      if (pauseVideo) {
        videoJSPlayerRef.pause();
      }
    }
  };

  const videoControls = ({
    play,
    mute,
  }: {
    play?: boolean;
    mute?: boolean;
  }) => {
    if (!videoJSPlayerRef.player_) return;

    if (typeof play === 'boolean') {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      play ? videoJSPlayerRef.play() : videoJSPlayerRef.pause();
    }

    if (typeof mute === 'boolean') {
      videoJSPlayerRef.muted(mute);
    }
  };

  return {
    jumpTime,
    handleMoveTime,
    videoControls,
  };
};

export default useMoveTime;

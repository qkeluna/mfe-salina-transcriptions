import { MutableRefObject } from "react";
import ReactPlayer from "react-player";
import { create } from "zustand";

interface VideoPlayerActions {
  playerKey: number;
  videoCurrentTime: number;
  videoDuration: number;
  videoIsPlaying: boolean;
  videoIsReady: boolean;
  videoVolume: number;
  previousVideoVolume: number;
}

const videoPlayerDefault = {
  playerKey: 0,
  videoCurrentTime: 0,
  videoDuration: 0,
  videoIsPlaying: false,
  videoIsReady: false,
  videoVolume: 1,
  previousVideoVolume: 1,
};

interface VideoPlayerState {
  videoPlayer: VideoPlayerActions;
  setVideoPlayer: (value: VideoPlayerActions) => void;

  playerRef: MutableRefObject<ReactPlayer | null>;
  setPlayerRef: (playerRef: MutableRefObject<ReactPlayer | null>) => void;

  activeTranscript: string | undefined;
  setActiveTranscript: (value: string) => void;

  showPip: boolean;
  setShowPip: (value: boolean) => void;

  showVideo: boolean;
  setShowVideo: (value: boolean) => void;

  showClosCaption: boolean;
  setShowClosCaption: (value: boolean) => void;

  isFullscreen: boolean;
  setIsFullscreen: (value: boolean) => void;

  setResetPlayerState: () => void;
}

export const videoPlayerStore = create<VideoPlayerState>()((set) => {
  return {
    playerRef: { current: null },
    setPlayerRef: (playerRef: MutableRefObject<ReactPlayer | null>) =>
      set({ playerRef }),

    videoPlayer: videoPlayerDefault,
    setVideoPlayer: (videoPlayer: VideoPlayerActions) => set({ videoPlayer }),

    activeTranscript: undefined,
    setActiveTranscript: (value: string) => set({ activeTranscript: value }),

    showPip: false,
    setShowPip: (value: boolean) => set({ showPip: value }),

    showVideo: true,
    setShowVideo: (value: boolean) => set({ showVideo: value }),

    showClosCaption: false,
    setShowClosCaption: (value: boolean) => set({ showClosCaption: value }),

    isFullscreen: false,
    setIsFullscreen: (value: boolean) => set({ isFullscreen: value }),

    setResetPlayerState: () => set({ videoPlayer: videoPlayerDefault }),
  };
});


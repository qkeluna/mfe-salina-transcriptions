/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/no-find-dom-node */
import { AudioSound } from '@/assets/icons';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { memo, useEffect, useMemo, useRef } from 'react';
// import ReactPlayer from 'react-player';
// import { OnProgressProps } from 'react-player/base';
import { useSetPlayerLink } from '@/hooks/useSetPlayerLink';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { useVideoStore } from '@/zustand/stores/videoStore';
import VideoJSContainer from '../Video/VideoJSContainer';

interface Props {
  isPip?: boolean;
}

const VideoUploadPlayer = memo(({ isPip = false }: Props) => {
  //   const processId = searchParams.get('processId');
  //   const { pathname } = useLocation();
  //   const isInTranscription = pathname.includes('/transcription');
  //   const { videoInfo } = useUploadFile();
  //   const { waveformIsReady } = useTimelineStore();
  const { transcodedData } = useVideoStore(['transcodedData']);

  // const ref = useRef<ReactPlayer>(null);

  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const { videoLink, videoDetails } = transcribeStore([
    'videoLink',
    'videoDetails',
  ]);

  const { setPlayerLink } = useSetPlayerLink();

  // Setting Current time
  // const handleOnDuration = (duration: number) => {
  //   if (ref && ref.current && videoCurrentTime !== 0) {
  //     ref.current.seekTo(videoCurrentTime);
  //   }

  //   setVideoPlayer({
  //     ...videoPlayer,
  //     videoIsPlaying: videoPlayer.videoIsPlaying,
  //     videoDuration: duration,
  //     videoIsReady: true,
  //   });
  // };

  // eslint-disable-next-line consistent-return
  // const handleOnSeek = (seconds: any) => {
  //   if (videoLink?.includes('twitch')) {
  //     // return setVideoPlayer({
  //     //   ...videoPlayer,
  //     //   videoIsReady: true,
  //     //   videoCurrentTime: seconds?.position,
  //     // });

  //     return setVideoCurrentTime(seconds?.position);
  //   }

  //   setVideoCurrentTime(seconds);

  //   // setVideoPlayer({
  //   //   ...videoPlayer,
  //   //   videoIsReady: true,
  //   //   videoCurrentTime: seconds,
  //   // });

  //   setClickedProgress(true);
  // };

  // Setting Duration
  // const handleOnProgress = (progress: OnProgressProps) => {
  //   if (videoPlayer.videoIsPlaying) {
  //     setVideoCurrentTime(progress.playedSeconds);
  //     // setVideoPlayer({
  //     //   ...videoPlayer,
  //     //   videoCurrentTime: progress.playedSeconds,
  //     // });
  //   }

  // if (videoPlayer.videoIsPlaying) {
  //   setVideoPlayer({
  //     ...videoPlayer,
  //     videoCurrentTime: progress.playedSeconds,
  //   });
  // }
  // };

  //   const getVideoLink = async () => {
  //     if (!processId || videoLink !== '') return;

  //     const link = await getFileLinks({ process_id: processId! });
  //     setVideoLink(link.data[0].stream_video_url);
  //   };

  //   const handleOnError = () => {
  //     // eslint-disable-next-line no-console
  //     if (videoDetails?.file_type === TRANSCRIPT_YT) {
  //       setVideoPlayer({
  //         ...videoPlayer,
  //         playerKey: videoPlayer.playerKey + 1,
  //       });
  //     } else {
  //       getVideoLink();
  //     }
  //   };

  // const handleOnClick = () => {
  //   if (!playerRef?.current?.seekTo) return;

  // playerRef.current.seekTo(videoPlayer.videoCurrentTime);

  //   setVideoPlayer({
  //     ...videoPlayer,
  //     videoIsPlaying: videoPlayer.videoIsPlaying,
  //     videoDuration: duration,
  //     videoIsReady: true,
  //   });
  // };

  // // eslint-disable-next-line consistent-return
  // const handleOnSeek = (seconds: any) => {
  //   if (videoLink?.includes('twitch')) {
  //     return setVideoPlayer({
  //       ...videoPlayer,
  //       videoIsReady: true,
  //       videoCurrentTime: seconds?.position,
  //     });
  //   }

  // setVideoPlayer({
  //   ...videoPlayer,
  //   videoIsPlaying: !ref.current.props.playing,
  //   videoDuration: ref.current?.getDuration() as number,
  //   videoCurrentTime: ref.current?.getCurrentTime() as number,
  //   videoIsReady: true,
  // });
  // setVideoCurrentTime(ref.current?.getCurrentTime());
  // setVideoPlayer({
  //   ...videoPlayer,
  //   videoIsPlaying: !ref.current.props.playing || false,
  //   videoDuration: ref.current?.getDuration(),
  //   // videoCurrentTime: ref.current?.getCurrentTime(),
  //   // videoIsReady: true,
  // });
  // };

  // // Setting Duration
  // const handleOnProgress = (progress: OnProgressProps) => {
  //   if (videoPlayer.videoIsPlaying) {
  //     setVideoPlayer({
  //       ...videoPlayer,
  //       videoCurrentTime: progress.playedSeconds,
  //     });
  //   }

  //   // if (videoPlayer.videoIsPlaying) {
  //   //   setVideoPlayer({
  //   //     ...videoPlayer,
  //   //     videoCurrentTime: progress.playedSeconds,
  //   //   });
  //   // }
  // };

  // //   const getVideoLink = async () => {
  // //     if (!processId || videoLink !== '') return;

  // //     const link = await getFileLinks({ process_id: processId! });
  // //     setVideoLink(link.data[0].stream_video_url);
  // //   };

  // //   const handleOnError = () => {
  // //     // eslint-disable-next-line no-console
  // //     if (videoDetails?.file_type === TRANSCRIPT_YT) {
  // //       setVideoPlayer({
  // //         ...videoPlayer,
  // //         playerKey: videoPlayer.playerKey + 1,
  // //       });
  // //     } else {
  // //       getVideoLink();
  // //     }
  // //   };

  // // const handleOnClick = () => {
  // //   if (!playerRef?.current?.seekTo) return;

  // // playerRef.current.seekTo(videoPlayer.videoCurrentTime);

  // //   setVideoPlayer({
  // //     ...videoPlayer,
  // //     videoCurrentTime: videoPlayer.videoCurrentTime,
  // //     videoIsPlaying: !videoPlayer.videoIsPlaying,
  // //   });
  // // };

  // const handleOnClick = () => {
  //   if (!ref.current || !ref) return;

  //   // setVideoPlayer({
  //   //   ...videoPlayer,
  //   //   videoIsPlaying: !ref.current.props.playing,
  //   //   videoDuration: ref.current?.getDuration() as number,
  //   //   videoCurrentTime: ref.current?.getCurrentTime() as number,
  //   //   videoIsReady: true,
  //   // });

  //   setVideoPlayer({
  //     ...videoPlayer,
  //     videoIsPlaying: !ref.current.props.playing || false,
  //     videoDuration: ref.current?.getDuration(),
  //     videoCurrentTime: ref.current?.getCurrentTime(),
  //     // videoIsReady: true,
  //   });
  // };

  // const handleOnReady = () => {
  //   setVideoPlayer({
  //     ...videoPlayer,
  //     videoIsReady: true,
  //   });
  // };

  // const handleOnPause = () => {
  //   setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
  // };

  // const handleOnPlay = () => {
  //   if (!ref?.current?.seekTo) return;

  //   setVideoPlayer({
  //     ...videoPlayer,
  //     videoIsPlaying: true,
  //   });
  //   // setVideoPlayer({ ...videoPlayer, videoIsPlaying: true });
  // };

  // useEffect(() => {
  //   if (ref?.current) {
  //     setPlayerRef(ref);
  //   }
  // }, [ref]);

  //   useEffect(() => {
  //     if (!processId || videoLink !== '') return;
  //     setResetPlayerState();
  //     videoInfo({ processId: processId!, stopProcess: true, hasPIP: false });
  //   }, [processId, videoLink]);

  const memoizedVideoLink = useMemo(() => {
    return videoLink && <VideoJSContainer url={videoLink} />;
  }, [videoLink]);

  useEffect(() => {
    if (
      !transcodedData.audio_url &&
      !transcodedData.video_url &&
      !videoDetails?.transcription_name
    ) {
      return;
    }

    setPlayerLink({
      file_name: videoDetails?.transcription_name,
      audioUrl: transcodedData.audio_url,
      videoUrl: transcodedData.video_url as string,
    });
  }, [
    transcodedData.audio_url,
    transcodedData.video_url,
    transcodedData.file_name,
    videoDetails?.transcription_name,
  ]);

  return (
    <div
      ref={videoContainerRef}
      className={cn(' relative isolate rounded-md h-full w-full bg-red-500/0')}
    >
      {(videoDetails?.transcription_name?.includes('.mp3') ||
        uploadFileTypeChecker(videoDetails?.transcription_name) ===
          'audio') && (
        <AudioSound
          className={cn(
            'w-[5rem] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[70%]',
            isPip && '-translate-y-1/2',
          )}
        />
      )}

      {/* {!isPip && (
        <Flex
          variant="betweenCentered"
          className={cn(
            'w-full absolute px-2 z-10 group-hover:visible invisible duration-150 transition-all top-0 bg-black/50',
            (type || videoDetails?.upload_file_type) !== 'audio' && 'top-1',
            !showPip && 'hidden',
          )}
        >
          <Button
            id="video-controller-for-exit-PIP"
            onClick={() => {
              // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
              setShowVideo(true);
              setShowPip(false);
              setShowChatroom(false);
              setShowNotes(false);
              setShowTranscriptWithCC(false);
            }}
            variant="ghost"
            className="h-fit p-0 hover:bg-tranparent"
            icon={<PictureInPictureExit className="w-[1.5rem]" />}
          />

          <Drag
            className={cn(
              'w-8 h-8 cursor-grab fill-white active:cursor-grabbing',
              // ((type || videoDetails?.upload_file_type) === 'audio' ||
              //   (type || videoDetails?.upload_file_type) === 'video') &&
              //   'fill-black',
            )}
          />
        </Flex>
      )} */}
      {memoizedVideoLink}

      {/* <ReactPlayer
        url={videoLink}
        height={`100% `} // ${isPip || isFullscreen ? `100%` : '100%'}
        width="100%"
        ref={ref}
        playing={isVideoPlaying}
        volume={videoPlayer.videoVolume}
        onDuration={handleOnDuration}
        onProgress={handleOnProgress}
        onPause={handleOnPause}
        onPlay={handleOnPlay}
        onSeek={handleOnSeek}
        // onError={handleOnError}
        onClick={handleOnClick}
        onReady={handleOnReady}
        progressInterval={0.01}
        key={videoPlayer.playerKey}
        config={playerConfig}
        controls={isPip}
      /> */}
    </div>
  );
});

export default VideoUploadPlayer;

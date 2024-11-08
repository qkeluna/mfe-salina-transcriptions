/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo, useRef } from 'react';

interface Props {
  timelineWidth: number;
  timelineRef: React.RefObject<HTMLDivElement>;
  onGrab?: () => void;
  onRelease?: () => void;
  className?: string;
  onDrag?: (x: number) => void;
  isInChapter?: boolean;
}

const TimelineStick = memo(
  ({
    timelineWidth,
    timelineRef,
    onGrab,
    onRelease,
    className,
    onDrag,
    isInChapter,
  }: Props) => {
    const {
      setIsVideoPlaying,
      setWasPlayingBeforeSeek,
      isVideoPlaying,
      setIsVideoSeeking,
    } = videoPlayerStore([
      'setIsVideoPlaying',
      'setWasPlayingBeforeSeek',
      'setIsVideoSeeking',
      'isVideoPlaying',
    ]);

    const dragStartPosition = useRef({
      x: 0,
      left: 0,
    });

    const timestampRef = useRef<HTMLDivElement>(null);

    const handleOnDrag = (event?: any) => {
      let clientX;
      if (event.type.startsWith('touch')) {
        clientX = event.touches[0].clientX;
      } else {
        clientX = event.clientX;
      }

      const dx = clientX - dragStartPosition.current.x;

      if (timelineRef.current) {
        const x = dragStartPosition.current.left - dx;
        timelineRef.current.scrollLeft = x;
      }
    };

    const handleOnMouseUp = () => {
      if (onRelease) onRelease();

      if (timelineRef.current && onDrag) {
        onDrag(timelineRef.current.scrollLeft);
      }

      document.removeEventListener('mousemove', handleOnDrag);
      document.removeEventListener('mouseup', handleOnMouseUp);
      document.removeEventListener('touchmove', handleOnDrag);
      document.removeEventListener('touchend', handleOnMouseUp);

      // setVideoPlayer({ ...videoPlayer, videoIsPlaying: true });
    };

    const handleOnMouseDown = (e: any) => {
      e.preventDefault();
      if (onGrab) onGrab();
      if (timelineRef.current) {
        dragStartPosition.current.x =
          e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
        dragStartPosition.current.left = timelineRef.current.scrollLeft;
      }

      document.addEventListener('mousemove', handleOnDrag);
      document.addEventListener('mouseup', handleOnMouseUp);
      document.addEventListener('touchmove', handleOnDrag);
      document.addEventListener('touchend', handleOnMouseUp);
      // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });

      setWasPlayingBeforeSeek(isVideoPlaying);
      setIsVideoSeeking(true);

      setIsVideoPlaying(false);
    };

    return (
      <div
        style={{ width: timelineWidth }}
        className={className}
        ref={timestampRef}
        onMouseDown={isInChapter ? undefined : handleOnMouseDown}
        onTouchStart={isInChapter ? undefined : handleOnMouseDown}
      />
    );
  },
);

export default TimelineStick;

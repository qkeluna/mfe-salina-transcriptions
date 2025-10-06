/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import batchUpdate from '@/dataServices/salina/new-workflow/batchUpdate';
import useMoveTime from '@/hooks/useMoveTime';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { persistVideoTranscriptCloseCaptionIDB } from '@/lib/helpers/localforagehelper';
import { pxToTimestamp } from '@/lib/helpers/pxToTimestamp';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { TranscribeSegment } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import '@/styles/TimelineCardStyles.css';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';

interface Props {
  zoomSize: number;
  transcript: TranscribeSegment;
  onChange: (duration: number) => void;
  isWaveformReady: boolean;
  segmentBefore: TranscribeSegment;
  segmentAfter: TranscribeSegment;
}
export const VideoTimelineCard = memo(
  ({
    zoomSize,
    transcript,
    segmentBefore,
    segmentAfter,
    onChange,
    isWaveformReady,
  }: Props) => {
    const queryClient = useQueryClient();
    const { videoDuration } = videoPlayerStore(['videoDuration']);

    const draggingState = useRef(false);
    const [searchParams] = useSearchParams();
    const processId = searchParams.get('processId');

    const { jumpTime } = useMoveTime();

    const { resetReactVirtualized } = useReactVirtualizeHelpers();

    const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
      'closeCaptionDetails',
      'setCloseCaptionDetails',
    ]);
    const { updateSegmentTimestamp } = batchUpdate();

    const [cardAlignmentStart, setCardAlignmentStart] = useState<number>(
      timestampToWidth(
        '00:00:000',
        transcript.timestamp_start as string,
        zoomSize,
      ),
    );

    const [cardAlignmentEnd, setCardAlignmentEnd] = useState<number>(
      timestampToWidth(
        '00:00:000',
        transcript.timestamp_end as string,
        zoomSize,
      ),
    );

    const cardWidth = useMemo(
      () =>
        timestampToWidth(
          transcript.timestamp_start as string,
          transcript.timestamp_end as string,
          zoomSize,
        ),
      [transcript.timestamp_start, transcript.timestamp_end, zoomSize],
    );

    const [cardParagraphWidth, setCardParagraphWidth] = useState(
      cardWidth - 35,
    );

    const handleUpdateTimelineCard = async (payload: TranscribeSegment) => {
      const clonedClosecaptionDetailes = closeCaptionDetails;
      const updatedCloseCaptionDetails = clonedClosecaptionDetailes?.map(
        (item) => {
          if (item._id === payload._id) {
            return payload;
          }
          return item;
        },
      );
      const filteredTranslatedCloseCaption = updatedCloseCaptionDetails.filter(
        (item) => !(item.isTemp && item.timestamp_text === ''),
      );
      if (filteredTranslatedCloseCaption) {
        setCloseCaptionDetails(filteredTranslatedCloseCaption);
      }
      try {
        // only call updateSegmentTimestamp if the card is dragged left or right
        if (draggingState.current) {
          await updateSegmentTimestamp({
            process_id: processId!,
            segment_id: payload._id,
            timestamp_start: payload.timestamp_start,
            timestamp_end: payload.timestamp_end,
          });
          queryClient.invalidateQueries({
            queryKey: ['version-history'],
          });
          persistVideoTranscriptCloseCaptionIDB(
            processId || '',
            true,
            0,
            filteredTranslatedCloseCaption,
          );
        }
      } catch (error) {
        console.warn(error);
        // revert the changes
        persistVideoTranscriptCloseCaptionIDB(
          processId || '',
          true,
          0,
          clonedClosecaptionDetailes,
        ).then(() => {
          if (clonedClosecaptionDetailes) {
            setCloseCaptionDetails(clonedClosecaptionDetailes);
          }

          setCardAlignmentEnd(
            timestampToWidth(
              '00:00:000',
              transcript.timestamp_end as string,
              zoomSize,
            ),
          );

          setCardAlignmentStart(
            timestampToWidth(
              '00:00:000',
              transcript.timestamp_start as string,
              zoomSize,
            ),
          );

          setCardParagraphWidth(
            timestampToWidth(
              pxToTimestamp(cardAlignmentStart, zoomSize ?? 70) as string,
              transcript.timestamp_end as string,
              zoomSize,
            ) - 35,
          );
        });
      }
    };

    const handleWidthRight = ({
      event,
      segmentAfter: segmentAfterCurrent,
      currentSegment,
    }: {
      event: React.MouseEvent<HTMLDivElement>;
      segmentAfter: TranscribeSegment;
      currentSegment: TranscribeSegment;
    }) => {
      let newRightAdjustment = cardAlignmentEnd;
      let payload: TranscribeSegment;

      // Track the initial mouse position
      const initialMouseX = event.clientX;

      payload = {
        ...transcript,
        timestamp_end: pxToTimestamp(newRightAdjustment, zoomSize ?? 70),
        timestamp_start: pxToTimestamp(cardAlignmentStart, zoomSize ?? 70),
      };

      // Update the width continuously while dragging
      const handleMouseMove = (moveEvent: MouseEvent) => {
        draggingState.current = true;
        resetReactVirtualized();
        const deltaX = moveEvent.clientX - initialMouseX;

        const thumbSize = 60;

        newRightAdjustment = cardAlignmentEnd;
        newRightAdjustment = Math.min(
          Math.max(newRightAdjustment + deltaX, cardAlignmentStart + thumbSize),
        );

        // code here to set timestamp end after dragging
        const pixelsPerSecond = zoomSize ?? 70; // Number of pixels per second

        const timestamp = pxToTimestamp(newRightAdjustment, pixelsPerSecond);

        const currentDraggingEndTime = timestampToSeconds(timestamp);

        const segmentAfterStartTimeInSec = timestampToSeconds(
          segmentAfterCurrent.timestamp_start,
        );

        if (
          (currentDraggingEndTime >= segmentAfterStartTimeInSec &&
            currentSegment._id !== segmentAfterCurrent._id) ||
          currentDraggingEndTime >= videoDuration
        ) {
          return;
        }

        setCardParagraphWidth(
          timestampToWidth(
            pxToTimestamp(cardAlignmentStart, zoomSize ?? 70) as string,
            timestamp as string,
            zoomSize,
          ) - 35,
        );

        // if (!isLoading) {
        payload = {
          ...transcript,
          timestamp_text: transcript.timestamp_text,
          speaker: transcript.speaker,
          timestamp_start: pxToTimestamp(cardAlignmentStart, zoomSize ?? 70),
          timestamp_end: timestamp!,
          // segment_idx: transcript.segment_idx!,
        };

        setCardAlignmentStart(
          timestampToWidth(
            '00:00:000',
            pxToTimestamp(cardAlignmentStart, zoomSize ?? 70) as string,
            zoomSize,
          ),
        );
        setCardAlignmentEnd(
          timestampToWidth('00:00:000', timestamp as string, zoomSize),
        );
      };
      const handleMouseUp = async () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);

        handleUpdateTimelineCard(payload);
      };

      // Add event listeners for mousemove and mouseup events
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };

    const handleWidthLeft = ({
      event,
      segmentBefore: beforeCurrentSegment,
      currentSegment,
    }: {
      event: React.MouseEvent<HTMLDivElement>;
      segmentBefore: TranscribeSegment;
      currentSegment: TranscribeSegment;
    }) => {
      // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });

      let payload: TranscribeSegment;
      let newLeftAdjustment = cardAlignmentStart;
      // Track the initial mouse position
      const initialMouseX = event.clientX;

      payload = {
        ...transcript,
        timestamp_end: pxToTimestamp(cardAlignmentEnd, zoomSize ?? 70),
        timestamp_start: pxToTimestamp(newLeftAdjustment, zoomSize ?? 70),
      };

      const thumbSize = 60;

      // Update the width continuously while dragging
      const handleMouseMove = (moveEvent: MouseEvent) => {
        draggingState.current = true;
        resetReactVirtualized();

        const deltaX = moveEvent.clientX - initialMouseX;

        newLeftAdjustment = Math.max(
          Math.min(cardAlignmentStart + deltaX, cardAlignmentEnd - thumbSize),
        );

        // code here to set timestamp end after dragging
        const pixelsPerSecond = zoomSize ?? 70; // Number of pixels per second

        const timestamp = pxToTimestamp(newLeftAdjustment, pixelsPerSecond);

        const currentStartTimeInSec = timestampToSeconds(timestamp);

        const segmentBeforeEndTimeInSec = timestampToSeconds(
          beforeCurrentSegment.timestamp_end,
        );

        if (
          currentStartTimeInSec < segmentBeforeEndTimeInSec &&
          beforeCurrentSegment._id &&
          currentSegment._id !== beforeCurrentSegment._id
        ) {
          // console.log('stop');
          return;
        }

        setCardParagraphWidth(
          timestampToWidth(
            timestamp as string,
            pxToTimestamp(cardAlignmentEnd, zoomSize ?? 70) as string,
            zoomSize,
          ) - 35,
        );

        if (cardAlignmentEnd >= newLeftAdjustment) {
          // if (!isLoading) {
          payload = {
            ...transcript,
            timestamp_text: transcript.timestamp_text,
            speaker: transcript.speaker,
            timestamp_start:
              currentStartTimeInSec <= 0 ? '00:00:00.000' : timestamp,
            timestamp_end: pxToTimestamp(cardAlignmentEnd, zoomSize ?? 70),
          };

          setCardAlignmentStart(
            timestampToWidth('00:00:000', timestamp as string, zoomSize),
          );
          setCardAlignmentEnd(
            timestampToWidth(
              '00:00:000',
              pxToTimestamp(cardAlignmentEnd, zoomSize ?? 70) as string,
              zoomSize,
            ),
          );
          // }
        }
      };

      const handleMouseUp = async () => {
        // Cleanup event listeners when mouse is released
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);

        handleUpdateTimelineCard(payload);
      };

      // Add event listeners for mousemove and mouseup events
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };

    const handleDrag = ({
      event,
      segmentBefore: segmentBeforeCurrent,
      segmentAfter: segmentAfterCurrent,
      currentSegment,
    }: {
      event: React.MouseEvent<HTMLDivElement>;
      segmentBefore: TranscribeSegment;
      segmentAfter: TranscribeSegment;
      currentSegment: TranscribeSegment;
    }) => {
      let payload: TranscribeSegment;
      const initialMouseX = event.clientX;
      const initialCardAlignmentStart = cardAlignmentStart;
      const initialCardAlignmentEnd = cardAlignmentEnd;

      payload = {
        ...transcript,
        timestamp_end: pxToTimestamp(cardAlignmentEnd, zoomSize ?? 70),
        timestamp_start: pxToTimestamp(cardAlignmentStart, zoomSize ?? 70),
      };

      const handleMouseMove = (moveEvent: MouseEvent) => {
        draggingState.current = true;
        resetReactVirtualized();

        const deltaX = moveEvent.clientX - initialMouseX;
        const newCardAlignmentStart = initialCardAlignmentStart + deltaX;
        const newCardAlignmentEnd = initialCardAlignmentEnd + deltaX;

        const timestampStartAfterInSec = timestampToSeconds(
          segmentAfterCurrent.timestamp_start,
        );

        const timestampEndBeforeInSec = timestampToSeconds(
          segmentBeforeCurrent.timestamp_end,
        );

        const roundedDifference = Math.round(
          newCardAlignmentEnd - newCardAlignmentStart,
        );

        const pixelsPerSecond = zoomSize ?? 70;

        const newTimestampStart = pxToTimestamp(
          newCardAlignmentStart,
          pixelsPerSecond,
        );

        const newTimestampStartInSec = timestampToSeconds(newTimestampStart);

        const newTimestampEnd = pxToTimestamp(
          newCardAlignmentEnd,
          pixelsPerSecond,
        );

        const newTimestampEndInSec = timestampToSeconds(newTimestampEnd);

        if (
          (newTimestampStartInSec <= timestampEndBeforeInSec &&
            currentSegment._id !== segmentBeforeCurrent._id &&
            segmentBeforeCurrent._id) ||
          (newTimestampEndInSec >= timestampStartAfterInSec &&
            currentSegment._id !== segmentAfterCurrent._id) ||
          newTimestampEndInSec >= videoDuration ||
          newTimestampStartInSec <= 0
        ) {
          return;
        }

        if (Math.round(cardWidth) === roundedDifference) {
          payload = {
            ...transcript,
            timestamp_text: transcript.timestamp_text,
            speaker: transcript.speaker,
            timestamp_start:
              newTimestampStartInSec <= 0 ? '00:00:00.000' : newTimestampStart,
            timestamp_end: newTimestampEnd,
          };
          setCardAlignmentStart(
            timestampToWidth(
              '00:00:000',
              newTimestampStart as string,
              zoomSize,
            ),
          );
          setCardAlignmentEnd(
            timestampToWidth('00:00:000', newTimestampEnd as string, zoomSize),
          );
          // }
        }
      };

      const handleMouseUp = async () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);

        handleUpdateTimelineCard(payload);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };

    // Update card alignment when timestamps or zoom changes
    useEffect(() => {
      setCardAlignmentStart(
        timestampToWidth(
          '00:00:000',
          transcript.timestamp_start as string,
          zoomSize,
        ),
      );
      setCardAlignmentEnd(
        timestampToWidth(
          '00:00:000',
          transcript.timestamp_end as string,
          zoomSize,
        ),
      );
    }, [transcript.timestamp_start, transcript.timestamp_end, zoomSize]);

    // Update paragraph width when card width changes
    useEffect(() => {
      setCardParagraphWidth(cardWidth - 35);
    }, [cardWidth]);

    return (
      <div
        className="absolute z-10 flex cursor-pointer rounded-[4px] py-[6px]"
        style={{
          left: cardAlignmentStart,
          right: cardAlignmentEnd,
          width: cardWidth,
          minWidth: 10,
        }}
        title={transcript.timestamp_text}
        onDoubleClick={() => {
          jumpTime({
            time: timestampToSeconds(transcript.timestamp_start),
            // playVideo: true,
            pauseVideo: true,
          });

          if (isWaveformReady) {
            onChange(timestampToSeconds(transcript.timestamp_start));
          }
        }}
      >
        {/* Transcript Card */}
        <div className="relative rounded-[4px] px-2">
          <div className="card-container active-container flex h-[44px] w-full select-none items-center rounded-[4px] bg-timeline-card text-xs leading-[14.52px] text-text-paragraph hover:bg-timeline-card/80">
            {/* thumb left for adjusting the width from the left side */}
            <div
              className="thumb absolute left-1 h-[44px] w-2"
              style={{
                borderTopLeftRadius: '4px',
                borderBottomLeftRadius: '4px',
              }}
              onMouseDown={(e) => {
                handleWidthLeft({
                  event: e,
                  segmentBefore,
                  currentSegment: transcript,
                });
              }}
            />
            <div
              className="mx-4 active:cursor-grabbing"
              onMouseDown={(e) => {
                handleDrag({
                  event: e,
                  segmentBefore,
                  segmentAfter,
                  currentSegment: transcript,
                });
              }}
            >
              {/* Caption */}
              <div
                className="ellipsisText text-ellipsis p-0 text-xs"
                style={{
                  width: cardParagraphWidth,
                }}
              >
                {/* {cardAlignmentStart} | {cardAlignmentEnd} */}
                {transcript.timestamp_text}
                {!transcript.timestamp_text?.length && (
                  <div className="align-center flex h-full w-full">
                    <div className="w-full border-b-[1px] border-[#8a8a8a] hover:border-[#171719]" />
                  </div>
                )}
              </div>
            </div>
            {/* thumb right for adjusting the width from the right side */}
            <div
              className="thumb absolute right-[8px] h-[44px] w-2"
              style={{
                borderTopRightRadius: '4px',
                borderBottomRightRadius: '4px',
              }}
              onMouseDown={(e) => {
                // if (timelineTimestamps) {
                //   setTimelineTimestamps(undefined);
                // }
                // if (!isLoading) {
                handleWidthRight({
                  event: e,
                  segmentAfter,
                  currentSegment: transcript,
                });
                // }
              }}
            />
            {/* <PlusCircleFilled className="text-primary absolute right-[-10px] z-10 " /> */}
          </div>
        </div>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Re-render if transcript timestamps change
    return (
      prevProps.transcript.timestamp_start ===
        nextProps.transcript.timestamp_start &&
      prevProps.transcript.timestamp_end ===
        nextProps.transcript.timestamp_end &&
      prevProps.transcript._id === nextProps.transcript._id &&
      prevProps.transcript.timestamp_text ===
        nextProps.transcript.timestamp_text &&
      prevProps.zoomSize === nextProps.zoomSize &&
      prevProps.isWaveformReady === nextProps.isWaveformReady
    );
  },
);

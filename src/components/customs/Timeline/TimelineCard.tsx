/* eslint-disable no-underscore-dangle */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import { useVideo } from '@/hooks/useVideo';
import { pxToTimestamp } from '@/lib/helpers/pxToTimestamp';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import '@/styles/TimelineCardStyles.css';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

interface Props {
  index: number;
  zoomSize: number;
  transcript: ITranscriptTimestamps;
  endTime: string;
  onChange: (duration: number) => void;
  isWaveformReady: boolean;
  timelineWholeWidth: number;
}
export const TimelineCard = ({
  zoomSize,
  index,
  transcript,
  endTime,
  onChange,
  isWaveformReady,
  timelineWholeWidth,
}: Props) => {
  let payload: {
    timestamp_end: string;
    timestamp_start: string;
    process_id: string;
    segment_id: string;
  };

  const { getVideoDetails } = useVideo();
  const [searchParams] = useSearchParams();
  const [, setIsDragging] = useState(false);

  const { updateSegment } = useUpdateTimestamp();
  const { setIsVideoPlaying } = videoPlayerStore(['setIsVideoPlaying']);
  const { closeCaptionDetails, updatedTranscribeTimestamp } = transcribeStore([
    'closeCaptionDetails',
    'updatedTranscribeTimestamp',
  ]);
  const processId = searchParams.get('processId');
  const { pathname } = useLocation();
  const isInShareVideo = pathname === '/transcriptions/shared';

  const [cardAlignmentStart, setCardAlignmentStart] = useState<number>(
    timestampToWidth(
      '00:00:000',
      transcript.timestamp_start as string,
      zoomSize,
    ),
  );

  const [cardAlignmentEnd, setCardAlignmentEnd] = useState<number>(
    timestampToWidth('00:00:000', transcript.timestamp_end as string, zoomSize),
  );

  const [endTimeToWidth, setEndTimeToWidth] = useState<number>(
    timestampToWidth('00:00:000', endTime as string, zoomSize),
  );

  const [right, setRight] = useState<number>(endTimeToWidth - cardAlignmentEnd);

  const cardWidth = timestampToWidth(
    pxToTimestamp(cardAlignmentStart, zoomSize ?? 70) as string,
    transcript.timestamp_end as string,
    zoomSize,
  );

  const [cardParagraphWidth, setCardParagraphWidth] = useState(cardWidth - 35);

  const nextTimestampStartToNumber =
    closeCaptionDetails && index < closeCaptionDetails.length - 1
      ? timestampToWidth(
          '00:00:000',
          index < updatedTranscribeTimestamp.length
            ? (closeCaptionDetails[index + 1]?.timestamp_start as string)
            : endTime,
          zoomSize,
        )
      : 0;

  const previousTimestampEndToNumber = closeCaptionDetails
    ? timestampToWidth(
        '00:00:000',
        index === 0
          ? '00:00:00.000'
          : (closeCaptionDetails[index - 1]?.timestamp_end as string),
        zoomSize,
      )
    : 0;

  const handleWidthRight = (event: React.MouseEvent<HTMLDivElement>) => {
    setIsVideoPlaying(false);
    setIsDragging(true);

    let newRightAdjustment = cardAlignmentEnd;

    // Track the initial mouse position
    const initialMouseX = event.clientX;

    // Update the width continuously while dragging
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - initialMouseX;

      const thumbSize = 60;
      newRightAdjustment = cardAlignmentEnd + deltaX;

      // code here to set timestamp end after dragging
      const pixelsPerSecond = zoomSize ?? 70; // Number of pixels per second
      const width = timelineWholeWidth + thumbSize - 85;

      if (newRightAdjustment >= width) {
        return;
      }

      if (
        newRightAdjustment > nextTimestampStartToNumber &&
        nextTimestampStartToNumber !== 0
      ) {
        return;
      }

      const timestamp = pxToTimestamp(newRightAdjustment, pixelsPerSecond);

      setCardParagraphWidth(
        timestampToWidth(
          pxToTimestamp(cardAlignmentStart, zoomSize ?? 70) as string,
          timestamp as string,
          zoomSize,
        ) - 35,
      );

      payload = {
        timestamp_start: transcript.timestamp_start,
        timestamp_end: timestamp!,
        segment_id: transcript._id!,
        process_id: processId!,
      };

      setCardAlignmentStart(
        timestampToWidth(
          '00:00:000',
          transcript.timestamp_start as string,
          zoomSize,
        ),
      );
      setCardAlignmentEnd(
        timestampToWidth('00:00:000', timestamp as string, zoomSize),
      );
      setRight(
        endTimeToWidth -
          timestampToWidth('00:00:000', timestamp as string, zoomSize),
      );
    };
    const handleMouseUp = async () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);

      await updateSegment(payload);
      getVideoDetails({ isChunking: true });
      setIsDragging(false);
    };

    // Add event listeners for mousemove and mouseup events
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleWidthLeft = (event: React.MouseEvent<HTMLDivElement>) => {
    setIsVideoPlaying(false);
    setIsDragging(true);

    let newLeftAdjustment = cardAlignmentStart;
    // Track the initial mouse position
    const initialMouseX = event.clientX;

    const thumbSize = 60;

    // Update the width continuously while dragging
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - initialMouseX;
      newLeftAdjustment = Math.max(
        Math.min(cardAlignmentStart + deltaX, cardAlignmentEnd - thumbSize),
      );

      // code here to set timestamp end after dragging
      const pixelsPerSecond = zoomSize ?? 70; // Number of pixels per second

      if (newLeftAdjustment <= previousTimestampEndToNumber) {
        return;
      }

      const timestamp = pxToTimestamp(newLeftAdjustment, pixelsPerSecond);

      setCardParagraphWidth(
        timestampToWidth(
          timestamp as string,
          pxToTimestamp(cardAlignmentEnd, zoomSize ?? 70) as string,
          zoomSize,
        ) - 35,
      );

      if (cardAlignmentEnd >= newLeftAdjustment) {
        payload = {
          timestamp_start: timestamp,
          timestamp_end: transcript.timestamp_end,
          segment_id: transcript._id!,
          process_id: processId!,
        };

        setCardAlignmentStart(
          timestampToWidth('00:00:000', timestamp as string, zoomSize),
        );
        setCardAlignmentEnd(
          timestampToWidth(
            '00:00:000',
            transcript.timestamp_end as string,
            zoomSize,
          ),
        );
      }
    };
    const handleMouseUp = async () => {
      // Cleanup event listeners when mouse is released
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);

      await updateSegment(payload);
      getVideoDetails({ isChunking: true });
      setIsDragging(false);
    };

    // Add event listeners for mousemove and mouseup events
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleDrag = (event: React.MouseEvent<HTMLDivElement>) => {
    setIsVideoPlaying(false);
    setIsDragging(true);

    const initialMouseX = event.clientX;
    const initialCardAlignmentStart = cardAlignmentStart;
    const initialCardAlignmentEnd = cardAlignmentEnd;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const thumbSize = 60;
      const deltaX = moveEvent.clientX - initialMouseX;
      const newCardAlignmentStart = initialCardAlignmentStart + deltaX;
      const newCardAlignmentEnd = initialCardAlignmentEnd + deltaX;
      const width = timelineWholeWidth + thumbSize - 85;
      const prev = closeCaptionDetails
        ? closeCaptionDetails?.filter(
            (item: any) => item.segment_idx === index - 1,
          )
        : [];
      const next = closeCaptionDetails
        ? closeCaptionDetails?.filter(
            (item: any) => item.segment_idx === index + 1,
          )
        : [];
      const prevTimestamp =
        prev.length > 0
          ? timestampToWidth('00:00:000', prev[0].timestamp_end, zoomSize)
          : 0;
      const nextTimestamp =
        next.length > 0
          ? timestampToWidth('00:00:000', next[0].timestamp_start, zoomSize)
          : 0;

      if (
        newCardAlignmentEnd >= width ||
        (newCardAlignmentEnd >= nextTimestamp && nextTimestamp !== 0) ||
        (newCardAlignmentStart <= prevTimestamp && prevTimestamp !== 0)
      ) {
        return;
      }

      const roundedDifference = Math.round(
        newCardAlignmentEnd - newCardAlignmentStart,
      );

      const pixelsPerSecond = zoomSize ?? 70;

      const newTimestampStart = pxToTimestamp(
        newCardAlignmentStart,
        pixelsPerSecond,
      );

      const newTimestampEnd = pxToTimestamp(
        newCardAlignmentEnd,
        pixelsPerSecond,
      );

      if (Math.round(cardWidth) === roundedDifference) {
        payload = {
          segment_id: transcript._id!,
          timestamp_start: newTimestampStart,
          timestamp_end: newTimestampEnd,
          process_id: processId!,
        };
        setCardAlignmentStart(
          timestampToWidth('00:00:000', newTimestampStart as string, zoomSize),
        );
        setCardAlignmentEnd(
          timestampToWidth('00:00:000', newTimestampEnd as string, zoomSize),
        );
      }
    };

    const handleMouseUp = async () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);

      await updateSegment(payload);
      getVideoDetails({ isChunking: true });
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  useEffect(() => {
    setRight(endTimeToWidth - cardAlignmentEnd);
  }, [cardAlignmentEnd, endTimeToWidth]);

  useEffect(() => {
    setEndTimeToWidth(
      timestampToWidth('00:00:000', endTime as string, zoomSize),
    );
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
  }, [endTime, zoomSize]);

  return (
    <div
      className="absolute flex rounded-[4px] py-1 cursor-pointer z-10"
      style={{
        left: cardAlignmentStart,
        right,
        width: cardWidth,
        minWidth: 10,
      }}
      key={
        index +
        timestampToWidth(transcript.timestamp_start!, transcript.timestamp_end!)
      }
      title={transcript.timestamp_text}
      onClick={() => {
        if (isWaveformReady) {
          onChange(timestampToSeconds(transcript.timestamp_start));
        }
      }}
    >
      {/* Transcript Card */}
      <div className="relative rounded-[4px] py-1 px-2">
        <div
          className={`card-container select-none flex h-[38px] w-full items-center 
             rounded-[4px]  bg-background-main hover:bg-hover-main text-xs
             text-text-paragraph leading-[14.52px] active-container`}
        >
          {/* thumb left for adjusting the width from the left side */}
          <div
            className={cn(
              'absolute left-1 h-[38px] w-2 ',
              !isInShareVideo && 'thumb',
            )}
            style={{
              borderTopLeftRadius: '4px',
              borderBottomLeftRadius: '4px',
            }}
            onMouseDown={(e) => {
              if (isInShareVideo) return;

              handleWidthLeft(e);
            }}
          />
          <div
            className={`mx-4 `}
            onMouseDown={(e) => {
              if (isInShareVideo) return;

              handleDrag(e);
            }}
          >
            {/* Caption */}
            <div
              className="ellipsisText  p-0 text-xs text-ellipsis"
              style={{
                width: cardParagraphWidth,
              }}
            >
              {transcript.timestamp_text}

              {!transcript.timestamp_text?.length && (
                <div className="align-center flex h-full w-full">
                  <div
                    className={` w-full border-b-[1px] border-[#8a8a8a] hover:border-[#171719]`}
                  />
                </div>
              )}
            </div>
          </div>
          {/* thumb right for adjusting the width from the right side */}
          <div
            className={cn(
              ' absolute right-[8px] h-[38px] w-2',
              !isInShareVideo && 'thumb',
            )}
            style={{
              borderTopRightRadius: '4px',
              borderBottomRightRadius: '4px',
            }}
            onMouseDown={(e) => {
              if (isInShareVideo) return;

              handleWidthRight(e);
            }}
          />
        </div>
      </div>
    </div>
  );
};

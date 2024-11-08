/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import useMoveTime from '@/hooks/useMoveTime';
import {
  // persistVideoData,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import { pxToTimestamp } from '@/lib/helpers/pxToTimestamp';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import '@/styles/TimelineCardStyles.css';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  IProgressiveTranscription,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { memo, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

interface Props {
  index: number;
  zoomSize: number;
  // tooltip: (cardWidth: number, timestamp_text: string) => string | false;
  transcript: ITranscriptTimestamps;
  endTime: string;
  onChange: (duration: number) => void;
  isWaveformReady: boolean;
  timelineWholeWidth: number;
  transcription?: IProgressiveTranscription[];
}
export const VideoTimelineCard = memo(
  ({
    // tooltip,
    zoomSize,
    index,
    transcript,
    endTime,
    onChange,
    isWaveformReady,
    timelineWholeWidth,
    transcription,
  }: Props) => {
    const {
      transcodedData,
      setTranscodedData,
      currentTranscriptPage,
      isTranscriptionComplete,
      setTranscription,
    } = useVideoStore([
      'transcodedData',
      'setTranscodedData',
      'currentTranscriptPage',
      'isTranscriptionComplete',
      'setTranscription',
    ]);
    const [searchParams] = useSearchParams();
    const [, setIsDragging] = useState(false);
    const { jumpTime } = useMoveTime();

    // const { transcription } = useVideoStore(['transcription']);
    // const { updateTranscribeTimestamp } = useUpdateTimestamp();
    // const { videoPlayer, setVideoPlayer } = videoPlayerStore([
    //   'videoPlayer',
    //   'setVideoPlayer',
    // ]);
    const {
      closeCaptionDetails,
      updatedTranscribeTimestamp,
      setCloseCaptionDetails,
    } = transcribeStore([
      'closeCaptionDetails',
      'updatedTranscribeTimestamp',
      'setCloseCaptionDetails',
    ]);
    const processId = searchParams.get('processId');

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

    const [endTimeToWidth, setEndTimeToWidth] = useState<number>(
      timestampToWidth('00:00:000', endTime as string, zoomSize),
    );

    const [right, setRight] = useState<number>(
      endTimeToWidth - cardAlignmentEnd,
    );

    const cardWidth = useMemo(
      () =>
        timestampToWidth(
          pxToTimestamp(cardAlignmentStart, zoomSize ?? 70) as string,
          transcript.timestamp_end as string,
          zoomSize,
        ),
      [
        transcript,
        zoomSize,
        cardAlignmentStart,
        closeCaptionDetails,
        transcription,
      ],
    );

    // console.log(cardWidth);
    // const tooltipValue = tooltip(cardWidth, transcript.timestamp_text!);

    const [cardParagraphWidth, setCardParagraphWidth] = useState(
      cardWidth - 35,
    );

    const nextTimestampStartToNumber = useMemo(
      () =>
        closeCaptionDetails && index < closeCaptionDetails.length - 1
          ? timestampToWidth(
              '00:00:000',
              index < updatedTranscribeTimestamp.length
                ? (closeCaptionDetails[index + 1]?.timestamp_start as string)
                : endTime,
              zoomSize,
            )
          : 0,
      [
        endTime,
        zoomSize,
        closeCaptionDetails,
        index,
        updatedTranscribeTimestamp,
      ],
    );

    const previousTimestampEndToNumber = useMemo(
      () =>
        closeCaptionDetails
          ? timestampToWidth(
              '00:00:000',
              index === 0
                ? '00:00:00.000'
                : (closeCaptionDetails.filter(
                    (flt: any) => flt.segment_idx === index - 1,
                  )[0]?.timestamp_end as string),
              zoomSize,
            )
          : 0,
      [index, zoomSize, closeCaptionDetails],
    );

    // console.log(
    //   closeCaptionDetails.filter((flt: any) => flt.segment_idx !== index),
    //   index,
    // );

    const handleWidthRight = (event: React.MouseEvent<HTMLDivElement>) => {
      // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
      setIsDragging(true);

      let newRightAdjustment = cardAlignmentEnd;
      let payload: ITranscriptTimestamps;

      // Track the initial mouse position
      const initialMouseX = event.clientX;

      payload = {
        ...transcript,
        timestamp_end: pxToTimestamp(newRightAdjustment, zoomSize ?? 70),
        timestamp_start: pxToTimestamp(cardAlignmentStart, zoomSize ?? 70),
      };

      // Update the width continuously while dragging
      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = moveEvent.clientX - initialMouseX;

        const thumbSize = 60;
        // const next = closeCaptionDetails
        //   ? timestampToWidth(
        //       '00:00:000',
        //       closeCaptionDetails[index + 1]?.timestamp_start as string,
        //       zoomSize,
        //     )
        //   : 0;

        const next = closeCaptionDetails
          ? timestampToWidth(
              '00:00:000',
              closeCaptionDetails.filter(
                (flt: any) => flt.segment_idx === index + 1,
              )[0]?.timestamp_start as string,
              zoomSize,
            )
          : 0;

        // setActive(true);

        newRightAdjustment = cardAlignmentEnd;

        newRightAdjustment = Math.max(
          Math.min(newRightAdjustment + deltaX, nextTimestampStartToNumber),
          cardAlignmentStart + thumbSize,
        );

        // code here to set timestamp end after dragging
        const pixelsPerSecond = zoomSize ?? 70; // Number of pixels per second
        const width = timelineWholeWidth + thumbSize - 85;

        if (newRightAdjustment >= next) {
          return;
        }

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

        // if (!isLoading) {
        payload = {
          ...transcript,
          timestamp_text: transcript.timestamp_text,
          timestamp_start: pxToTimestamp(cardAlignmentStart, zoomSize ?? 70),
          timestamp_end: timestamp!,
          // segment_idx: transcript.segment_idx!,
          segment_idx: index,
        };
        // updateTranscribeTimestamp(payload);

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
        setRight(
          endTimeToWidth -
            timestampToWidth('00:00:000', timestamp as string, zoomSize),
        );
        // }
      };
      const handleMouseUp = async () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);

        // await updateTranscribeTimestamp(payload);
        const updatedCloseCaptionDetails = closeCaptionDetails
          ? closeCaptionDetails.map((item) => {
              if (item.segment_idx === payload.segment_idx) {
                return payload;
              }
              return item;
            })
          : [];

        setCloseCaptionDetails(updatedCloseCaptionDetails);

        const updatedSegment = transcription
          ? transcription
              .filter(
                (idx, _) =>
                  idx.transcription_segment === payload.transcription_segment,
              )
              .map((item) => item.segments)
              .flat(1)
          : [];

        const updatedSegmentIndex = updatedSegment.map((item) => {
          if (item.timestamp_text === payload.timestamp_text) {
            return {
              ...item,
              timestamp_start: payload.timestamp_start,
              timestamp_end: payload.timestamp_end,
              // timestamp_text: payload.timestamp_text,
            };
          }
          return item;
        });

        const updatedTranscript = transcription
          ? transcription.map((item, _) => {
              if (
                item.transcription_segment === payload.transcription_segment
              ) {
                return {
                  ...item,
                  segments: updatedSegmentIndex,
                };
              }
              return item;
            })
          : [];
        // console.log({ updatedSegmentIndex, updatedTranscript, payload });

        if (setTranscription) {
          setTranscription(updatedTranscript);

          persistVideoTranscriptIDB(
            processId || '',
            isTranscriptionComplete,
            currentTranscriptPage,
            updatedTranscript,
          );

          // persistVideoData('files', processId || '', {
          //   ...transcodedData,

          //   transcript: updatedTranscript,
          // });
          setTranscodedData({
            ...transcodedData,

            transcript: updatedTranscript,
          });
        }

        // getVideoDetails({ isChunking: true });
        setIsDragging(false);
        // Cleanup event listeners when mouse is released

        // if (!isLoading && segment_idx !== null) {
        // handleUpdateDrag(payload);
        // setIsDragging(false);
        // }

        // setActive(false);
      };

      // Add event listeners for mousemove and mouseup events
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };

    const handleWidthLeft = (event: React.MouseEvent<HTMLDivElement>) => {
      // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
      setIsDragging(true);

      let payload: ITranscriptTimestamps;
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
        const deltaX = moveEvent.clientX - initialMouseX;
        newLeftAdjustment = Math.max(
          Math.min(cardAlignmentStart + deltaX, cardAlignmentEnd - thumbSize),
        );
        // console.log(deltaX, newLeftAdjustment);
        // newLeftAdjustment = Math.max(
        //   Math.min(newLeftAdjustment, cardAlignmentEnd - thumbSize),
        //   index === 0 ? 0 : previousTimestampEndToNumber,
        // );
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
        // console.log(cardAlignmentEnd, '>=', newLeftAdjustment);

        if (cardAlignmentEnd >= newLeftAdjustment) {
          // if (!isLoading) {
          payload = {
            ...transcript,
            timestamp_text: transcript.timestamp_text,
            timestamp_start: timestamp,
            timestamp_end: pxToTimestamp(cardAlignmentEnd, zoomSize ?? 70),
            // segment_idx: transcript.segment_idx!,
            segment_idx: index,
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

        // await updateTranscribeTimestamp(payload);

        const updatedCloseCaptionDetails = closeCaptionDetails
          ? closeCaptionDetails.map((item: any) => {
              if (item.segment_idx === payload.segment_idx) {
                return payload;
              }
              return item;
            })
          : [];

        setCloseCaptionDetails(updatedCloseCaptionDetails);

        const updatedSegment = transcription
          ? transcription
              .filter(
                (idx, _) =>
                  idx.transcription_segment === payload.transcription_segment,
              )
              .map((item) => item.segments)
              .flat(1)
          : [];

        const updatedSegmentIndex = updatedSegment.map((item) => {
          if (item.timestamp_text === payload.timestamp_text) {
            return {
              ...item,
              timestamp_start: payload.timestamp_start,
              timestamp_end: payload.timestamp_end,
              // timestamp_text: payload.timestamp_text,
            };
          }
          return item;
        });

        const updatedTranscript = transcription
          ? transcription.map((item, _) => {
              if (
                item.transcription_segment === payload.transcription_segment
              ) {
                return {
                  ...item,
                  segments: updatedSegmentIndex,
                };
              }
              return item;
            })
          : [];
        // console.log({ updatedSegmentIndex, updatedTranscript, payload });

        if (setTranscription) {
          setTranscription(updatedTranscript);

          // persistVideoData('files', processId || '', {
          //   ...transcodedData,

          //   transcript: updatedTranscript,
          // });
          persistVideoTranscriptIDB(
            processId || '',
            isTranscriptionComplete,
            currentTranscriptPage,
            updatedTranscript,
          );
          setTranscodedData({
            ...transcodedData,

            transcript: updatedTranscript,
          });
        }

        // getVideoDetails({ isChunking: true });
        setIsDragging(false);

        // if (!isLoading && segment_idx !== null) {
        //   handleUpdateDrag(payload);
        //   setIsDragging(false);
        // }
      };

      // Add event listeners for mousemove and mouseup events
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };

    const handleDrag = (event: React.MouseEvent<HTMLDivElement>) => {
      // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
      setIsDragging(true);

      let payload: ITranscriptTimestamps;
      const initialMouseX = event.clientX;
      const initialCardAlignmentStart = cardAlignmentStart;
      const initialCardAlignmentEnd = cardAlignmentEnd;

      payload = {
        ...transcript,
        timestamp_end: pxToTimestamp(cardAlignmentEnd, zoomSize ?? 70),
        timestamp_start: pxToTimestamp(cardAlignmentStart, zoomSize ?? 70),
      };

      // const maxLeftPosition =
      //   transcript.segment_idx === 0 ? 0 : previousTimestampEndToNumber;
      // const maxRightPosition = nextTimestampStartToNumber;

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
        // Apply constraints for maximum left and right positions
        // newCardAlignmentStart = Math.max(
        //   Math.min(newCardAlignmentStart, maxRightPosition),
        // );

        // newCardAlignmentEnd = Math.max(
        //   Math.min(newCardAlignmentEnd, maxRightPosition),
        // );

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
          // if (!isLoading) {
          payload = {
            ...transcript,
            timestamp_text: transcript.timestamp_text,
            timestamp_start: newTimestampStart,
            timestamp_end: newTimestampEnd,
            // segment_idx: transcript.segment_idx!,
            segment_idx: index,
          };
          // updateTranscribeTimestamp(segment_idx!, payload);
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

        // await updateTranscribeTimestamp(payload);
        // getVideoDetails({ isChunking: true });
        const updatedCloseCaptionDetails = closeCaptionDetails
          ? closeCaptionDetails.map((item: any) => {
              if (item.segment_idx === payload.segment_idx) {
                return payload;
              }
              return item;
            })
          : [];

        setCloseCaptionDetails(updatedCloseCaptionDetails);
        // console.log(payload);
        const updatedSegment = transcription
          ? transcription
              .filter(
                (idx, _) =>
                  idx.transcription_segment === payload.transcription_segment,
              )
              .map((item) => item.segments)
              .flat(1)
          : [];

        const updatedSegmentIndex = updatedSegment.map((item) => {
          if (item.timestamp_text === payload.timestamp_text) {
            return {
              ...item,
              timestamp_start: payload.timestamp_start,
              timestamp_end: payload.timestamp_end,
              // timestamp_text: payload.timestamp_text,
            };
          }
          return item;
        });

        const updatedTranscript = transcription
          ? transcription.map((item, _) => {
              if (
                item.transcription_segment === payload.transcription_segment
              ) {
                return {
                  ...item,
                  segments: updatedSegmentIndex,
                };
              }
              return item;
            })
          : [];

        if (setTranscription) {
          setTranscription(updatedTranscript);

          // persistVideoData('files', processId || '', {
          //   ...transcodedData,

          //   transcript: updatedTranscript,
          // });
          persistVideoTranscriptIDB(
            processId || '',
            isTranscriptionComplete,
            currentTranscriptPage,
            updatedTranscript,
          );
          setTranscodedData({
            ...transcodedData,

            transcript: updatedTranscript,
          });
        }

        setIsDragging(false);
        // onChange(timestampToSeconds(transcript.timestamp_start));
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };

    useEffect(() => {
      setRight(endTimeToWidth - cardAlignmentEnd);
    }, [
      cardAlignmentEnd,
      endTimeToWidth,
      closeCaptionDetails,
      transcription,
      transcript,
    ]);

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
    }, [endTime, zoomSize, transcript, transcription, closeCaptionDetails]);

    // console.log('HELLO');
    // console.log('HELLO CC CARD');
    // console.log({
    //   cardAlignmentStart,
    //   cardAlignmentEnd,
    //   endTimeToWidth,
    //   right,
    //   cardWidth,
    //   cardParagraphWidth,
    //   nextTimestampStartToNumber,
    // });

    return (
      <div
        // title={JSON.stringify(
        //   {
        //     cardAlignmentStart,
        //     cardAlignmentEnd,
        //     endTimeToWidth,
        //     right,
        //     cardWidth,
        //     cardParagraphWidth,
        //     nextTimestampStartToNumber,
        //   },
        //   null,
        //   4,
        // )}
        className="absolute flex rounded-[4px] py-1 cursor-pointer z-10"
        style={{
          left: cardAlignmentStart,
          right,
          width: cardWidth,
          minWidth: 10,
        }}
        key={
          index +
          timestampToWidth(
            transcript.timestamp_start!,
            transcript.timestamp_end!,
          )
        }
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
        <div className="relative rounded-[4px] py-1 px-2">
          <div
            className={`card-container select-none flex h-[38px] w-full items-center 
             rounded-[4px]  bg-background-main hover:bg-hover-main text-xs
             text-text-paragraph leading-[14.52px] active-container`}
          >
            {/* thumb left for adjusting the width from the left side */}
            <div
              className={`thumb absolute left-1 h-[38px] w-2 `}
              style={{
                borderTopLeftRadius: '4px',
                borderBottomLeftRadius: '4px',
              }}
              onMouseDown={(e) => {
                // if (timelineTimestamps) {
                //   setTimelineTimestamps(undefined);
                // }

                handleWidthLeft(e);

                // }
              }}
            />
            <div
              className={`mx-4 `}
              onMouseDown={(e) => {
                handleDrag(e);
              }}
            >
              {/* Index */}
              {/* <span className="text-sm font-bold">
              {addNumberPadding(transcript.segment_idx! + 1, 3)}
            </span> */}

              {/* Caption */}
              <div
                className="ellipsisText  p-0 text-xs text-ellipsis"
                style={{
                  width: cardParagraphWidth,
                }}
              >
                {/* {cardAlignmentStart} | {cardAlignmentEnd} */}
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
              className="thumb absolute right-[8px] h-[38px] w-2 "
              style={{
                borderTopRightRadius: '4px',
                borderBottomRightRadius: '4px',
              }}
              onMouseDown={(e) => {
                // if (timelineTimestamps) {
                //   setTimelineTimestamps(undefined);
                // }
                // if (!isLoading) {
                handleWidthRight(e);
                // }
              }}
            />
            {/* <PlusCircleFilled className="text-primary absolute right-[-10px] z-10 " /> */}
          </div>
        </div>
      </div>
    );
  },
);

/* eslint-disable no-underscore-dangle */
/* eslint-disable prefer-spread */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-plusplus */
/* eslint-disable react/jsx-no-useless-fragment */
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { filterTimestamps } from '@/lib/helpers/chunkTimestamps';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { TranscribeSegment } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { useChapterStore } from '@/zustand/stores/chapterStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { formatDistanceStrict } from 'date-fns';
import { memo, useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import { TimelineCardChapter } from './TimelineCardChapter';
import { VideoTimelineAddCard } from './VideoTimelineAddCard';
import { VideoTimelineCard } from './VideoTimelineCard';

interface Props {
  endTime: string;
  onChange: (duration: number) => void;
  zoomSize: number;
  isWaveformReady: boolean;
  // timelineWholeWidth: number;
  splitTimestamps?: (totalSeconds: number) => number;
}

const VideoGeneratedTimeline = memo(
  ({
    endTime,
    onChange,
    zoomSize,
    isWaveformReady,
    // timelineWholeWidth,
    splitTimestamps,
  }: Props) => {
    const timelineRef = useRef<HTMLDivElement>(null);

    const {
      processStatus,
      closeCaptionDetails,
      transcriptDetails: transcription,
    } = transcribeStore([
      'processStatus',
      'closeCaptionDetails',
      'transcriptDetails',
    ]);

    const { videoCurrentTime, videoPlayer } = videoPlayerStore([
      'videoCurrentTime',
      'videoPlayer',
    ]);

    const { chapter } = useChapterStore(['chapter']);
    const { pathname } = useLocation();
    const isInChapter = pathname.includes('chapter');

    const timelineWidth = useMemo(() => {
      const [hours, minutes, seconds] = endTime.split(':').map((i) => +i);

      const [totalClipSeconds] = formatDistanceStrict(
        new Date(2000, 0, 1, 0, 0, 0),
        new Date(2000, 0, 1, hours, minutes, seconds),
      ).split(' ');

      return +totalClipSeconds * zoomSize;
    }, [endTime, zoomSize]);

    // ITranscriptTimestamps instead of any
    const addMissingTimestamps = (updateTimestamp: any[]) => {
      const updatedTimestamps: ITranscriptTimestamps[] = [];

      if (updateTimestamp.length > 0) {
        const isFirstPadding =
          timestampToSeconds(updateTimestamp[0]?.timestamp_start!) -
            timestampToSeconds('00:00:00.000') <
          0.86;

        const lastTimestampEnd = timestampToSeconds(
          updateTimestamp[(updateTimestamp?.length || 0) - 1]?.timestamp_end ||
            '00:00:00.000',
        );

        if (
          updateTimestamp[0].timestamp_start !== '00:00:00.000' &&
          !isFirstPadding
        ) {
          const missingTimestamp = {
            segment_idx: 0,
            timestamp_text: '',
            timestamp_start: '00:00:00.000',
            timestamp_end: updateTimestamp[0].timestamp_start,
            timestamp_cpm: 0,
            timestamp_cps: 0,
            timestamp_wpm: 0,
            timestamp_wps: 0,
            proofread: false,
            timestamp_cpl: 0,
            transcription_segment: updateTimestamp[0].transcription_segment,
          };

          updatedTimestamps.push(missingTimestamp);
        }

        for (let i = 0; i < updateTimestamp.length; i++) {
          updatedTimestamps.push(updateTimestamp[i]);

          if (i < updateTimestamp.length - 1) {
            const currentEnd = updateTimestamp[i].timestamp_end;
            const nextStart = updateTimestamp[i + 1].timestamp_start;

            const isAddPadding =
              timestampToSeconds(nextStart!) - timestampToSeconds(currentEnd!) <
              0.5;

            if (currentEnd !== nextStart && !isAddPadding) {
              const missingTimestamp = {
                segment_idx: i + 1,
                timestamp_text: '',
                timestamp_start: currentEnd,
                timestamp_end: nextStart,
                timestamp_cpm: 0,
                timestamp_cps: 0,
                timestamp_cpl: 0,
                timestamp_wpm: 0,
                timestamp_wps: 0,
                proofread: false,
                transcription_segment: updateTimestamp[i].transcription_segment,
              };

              updatedTimestamps.push(missingTimestamp);
            }
          }
        }

        if (lastTimestampEnd < timestampToSeconds(endTime || '00:00:00.000')) {
          const missingTimestamp = {
            segment_idx: updateTimestamp.length,
            timestamp_text: '',
            timestamp_start:
              updateTimestamp[updateTimestamp.length - 1].timestamp_start,
            timestamp_end:
              updateTimestamp[updateTimestamp.length - 1].timestamp_end ||
              `${endTime}.000`,
            timestamp_cpm: 0,
            timestamp_cps: 0,
            timestamp_wpm: 0,
            timestamp_wps: 0,
            proofread: false,
            timestamp_cpl: 0,
            transcription_segment:
              updateTimestamp[updateTimestamp.length - 1].transcription_segment,
          };

          updatedTimestamps.push(missingTimestamp);
        }
      }

      // return updatedTimestamps.sort(
      //   (a, b) =>
      //     timestampToSeconds(a.timestamp_start) -
      //     timestampToSeconds(b.timestamp_start),
      // );

      return updatedTimestamps;
    };

    // Scroll for timeline
    useEffect(() => {
      // listenerinit();

      return () => {
        timelineRef.current?.removeEventListener('wheel', () => {});
      };
    }, [timelineWidth]);

    // START OF Comment out for unli-render fix

    // useEffect(() => {
    //   // 'current !== undefined' because if 'current' is equals to '0' then it means current = false
    //   if (timelineRef.current && videoCurrentTime !== undefined) {
    //     timelineRef.current.scrollLeft = durationToPixel(videoCurrentTime);
    //   }
    // }, [videoCurrentTime]);

    // END OF Comment out for unli-render fix

    const secondsChunker = useMemo(() => {
      const dividedByDuration = videoPlayer.videoDuration / 30;
      const chunkedDuration = Array.apply(
        null,
        Array(Math.ceil(dividedByDuration)),
      ).map((_, i) => {
        return i * 30;
      });

      return chunkedDuration.filter(
        (flt: number) => flt >= videoCurrentTime,
      )[0];
    }, [videoCurrentTime, videoPlayer]);

    const chunkTimestamps = useMemo(
      () =>
        filterTimestamps(
          addMissingTimestamps(closeCaptionDetails!),
          videoCurrentTime,
          120,
        ) as TranscribeSegment[],
      [closeCaptionDetails, secondsChunker, transcription],
    );

    const timelineCards = useMemo(
      () =>
        isInChapter &&
        chapter.chapterize?.map((chap, i) => {
          return (
            <TooltipProvider key={i}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TimelineCardChapter
                    // eslint-disable-next-line react/no-array-index-key
                    // key={
                    //   timestampToSeconds(chap.timestamp_start!) +
                    //   timestampToSeconds(chap.timestamp_end!)
                    // }
                    chapters={chap}
                    index={chap.id}
                    endTime={endTime}
                    // onChange={onChange}
                    // isWaveformReady={isWaveformReady}
                    splitTimestamps={splitTimestamps || undefined}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  Chapter {chap.id}: {chap.title}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        }),
      [isInChapter, chapter],
    );

    function findPreviousWithId(index: number): TranscribeSegment {
      if (index <= 0) {
        return chunkTimestamps[0];
      } // Base case: reached start of array

      const segmentBefore = chunkTimestamps[index - 1];
      return segmentBefore._id ? segmentBefore : findPreviousWithId(index - 1);
    }

    function findNextWithId(index: number): TranscribeSegment {
      const lastIndex = chunkTimestamps.length - 1;

      if (index >= lastIndex) return chunkTimestamps[lastIndex];

      const segmentAfter = chunkTimestamps[index + 1];
      return segmentAfter._id ? segmentAfter : findNextWithId(index + 1);
    }

    const timelineChunkCards = useMemo(() => {
      return (
        !isInChapter &&
        chunkTimestamps?.map((transcript, index) => {
          const segmentBefore = findPreviousWithId(index);
          const segmentAfter = findNextWithId(index);

          // if (!transcript._id) {
          if (!transcript._id || transcript.is_missing_transcript) {
            return (
              <VideoTimelineAddCard
                endTime={endTime}
                transcript={transcript}
                zoomSize={zoomSize}
                key={`${transcript.timestamp_start}_${index}_ADD_timeline-card`}
              />
            );
          }

          return (
            <TooltipProvider
              key={`${transcript._id}-${transcript.timestamp_start}-${transcript.timestamp_end}-timeline-card`}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <VideoTimelineCard
                    transcript={transcript}
                    zoomSize={zoomSize}
                    onChange={onChange}
                    isWaveformReady={isWaveformReady}
                    segmentBefore={segmentBefore}
                    segmentAfter={segmentAfter}
                  />
                </TooltipTrigger>
                <TooltipContent>{transcript.timestamp_text}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })
      );
    }, [
      chunkTimestamps,
      isInChapter,
      zoomSize,
      transcription,
      endTime,
      onChange,
      isWaveformReady,
    ]);

    return (
      <>
        {processStatus?.statusInPercentage !== '' ||
          (isInChapter && !chapter.isDone && (
            <div className="h-full w-full overflow-hidden">
              <div className="flex flex-row gap-2">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={`skeleton-key-${index}`} className="flex-1">
                    <SkeletonComponent height={38} width="100%" />
                  </div>
                ))}
              </div>
            </div>
          ))}

        {timelineCards}
        {timelineChunkCards}
      </>
    );
  },
);

export default memo(VideoGeneratedTimeline);

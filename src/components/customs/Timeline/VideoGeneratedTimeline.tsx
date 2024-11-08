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
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
// import { IProgressiveTranscription } from '@/zustand/stores/videoStore';
import { useChapterStore } from '@/zustand/stores/chapterStore';
import { useLocation } from 'react-router-dom';
import { formatDistanceStrict } from 'date-fns';
import { memo, useEffect, useMemo, useRef } from 'react';
import { filterTimestamps } from '@/lib/helpers/chunkTimestamps';
// import { useVideoStore } from '@/zustand/stores/videoStore';
import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';
import { VideoTimelineAddCard } from './VideoTimelineAddCard';
import { VideoTimelineCard } from './VideoTimelineCard';
import { TimelineCardChapter } from './TimelineCardChapter';

interface Props {
  endTime: string;
  onChange: (duration: number) => void;
  zoomSize: number;
  isWaveformReady: boolean;
  // excessTimestampWidth: number;
  timelineWholeWidth: number;
  // transcription?: IProgressiveTranscription[];
  splitTimestamps?: (totalSeconds: number) => number;
}

const VideoGeneratedTimeline = memo(
  ({
    endTime,
    onChange,
    zoomSize, // excessTimestampWidth,
    isWaveformReady,
    timelineWholeWidth,
    // transcription,
    splitTimestamps,
  }: // setIsDraggingCard,
  Props) => {
    // const { toast } = useToast();

    const timelineRef = useRef<HTMLDivElement>(null);

    // const [searchParams] = useSearchParams();

    // const processId = searchParams.get('processId');

    const {
      // closeCaptionDetails,
      // updatedTranscribeTimestamp,
      // setUpdatedTranscribeTimestamp,
      processStatus,
      // chunkedCloseCaptionDetails,
      closeCaptionDetails,
      // setActiveTab,s
      transcriptDetails: transcription,
    } = transcribeStore([
      'processStatus',
      'closeCaptionDetails',
      'transcriptDetails',
    ]);
    // const { transcription } = useVideoStore(['transcription']);

    // const { status } = useVideoStore();

    // const { getVideoDetails } = useVideo();
    // const { videoPlayer } = videoPlayerStore(['videoPlayer']);
    const { videoCurrentTime, videoPlayer } = videoPlayerStore([
      'videoCurrentTime',
      'videoPlayer',
    ]);
    // const { showTimeline } = useTimelineStore();

    const { chapter } = useChapterStore(['chapter']);
    const { pathname } = useLocation();
    const isInChapter = pathname.includes('chapter');

    // const durationToPixel = (d: number) => {
    //   return d * zoomSize;
    // };

    // const widthToDuration = (width: number) => {
    //   return width / zoomSize;
    // };

    const timelineWidth = useMemo(() => {
      const [hours, minutes, seconds] = endTime.split(':').map((i) => +i);

      const [totalClipSeconds] = formatDistanceStrict(
        new Date(2000, 0, 1, 0, 0, 0),
        new Date(2000, 0, 1, hours, minutes, seconds),
      ).split(' ');

      return +totalClipSeconds * zoomSize;
    }, [endTime, zoomSize]);

    // const indexAddedTimestamps = useMemo(
    //   () =>
    //     chunkedCloseCaptionDetails?.map((data, index) => ({
    //       ...data,
    //       index,
    //     })),
    //   [chunkedCloseCaptionDetails],
    // );

    const addMissingTimestamps = (updateTimestamp: ITranscriptTimestamps[]) => {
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
            segment_idx: null,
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

        if (lastTimestampEnd < timestampToSeconds(endTime || '00:00:00.000')) {
          const missingTimestamp = {
            segment_idx: null,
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
                segment_idx: null,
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
      }

      return updatedTimestamps.sort(
        (a: any, b: any) =>
          timestampToSeconds(a.timestamp_start || '00:00:00.000') -
          timestampToSeconds(b.timestamp_end || '00:00:00.000'),
      );
    };

    // get character count for tooltip
    // const getCount = (str: string) => {
    //   return str?.split(' ')?.filter((num) => {
    //     return num !== '';
    //   }).length;
    // };

    // Settings for showing tool tip
    // const tooltip = (cardWidth: number, timestamp_text: string) => {
    //   return (cardWidth < 150 && getCount(timestamp_text!) > 10) ||
    //     (cardWidth < 100 && (timestamp_text.length || 0) > 7)
    //     ? timestamp_text
    //     : false;
    // };

    // const listenerinit = () => {
    //   if (timelineRef.current !== null) {
    //     timelineRef.current.addEventListener('wheel', (event) => {
    //       // if (transcriptDetails) {
    //       //   setTimelineTimestamps(undefined);
    //       // }
    //       event.preventDefault();
    //       event.stopPropagation();
    //       if (timelineRef.current) {
    //         timelineRef.current.scrollLeft += event.deltaY - 0.1;
    //         const x = timelineRef.current.scrollLeft + event.deltaY - 0.1;
    //         const d = widthToDuration(
    //           // eslint-disable-next-line no-nested-ternary
    //           x < 0 ? 0 : x,
    //         );

    //         if (videoPlayer.videoDuration > d) {
    //           if (onChange) onChange(d);
    //         } else {
    //           // eslint-disable-next-line no-lonely-if
    //           if (onChange) onChange(videoPlayer.videoDuration);
    //         }
    //       }
    //     });
    //   }
    // };

    // Scroll for timeline
    useEffect(() => {
      // listenerinit();

      return () => {
        timelineRef.current?.removeEventListener('wheel', () => {});
      };
    }, [timelineWidth]);

    // Adding missing timestamps for adding block

    // Add index for regular timestamp

    // State for timestamps with added missing timestamps

    // START OF Comment out for unli-render fix

    // useEffect(() => {
    //   // 'current !== undefined' because if 'current' is equals to '0' then it means current = false
    //   if (timelineRef.current && videoCurrentTime !== undefined) {
    //     timelineRef.current.scrollLeft = durationToPixel(videoCurrentTime);
    //   }
    // }, [videoCurrentTime]);

    // END OF Comment out for unli-render fix

    // useEffect(() => {
    //   setUpdatedTranscribeTimestamp(updatedTimestamps);
    // }, [closeCaptionDetails, processStatus?.statusInPercentage]);
    // const handleChunkTranscript = useCallback(() => {}, [
    //   videoPlayer.videoCurrentTime,
    //   closeCaptionDetails,
    // ]);

    // const updatedTimestamps = useMemo(
    //   () =>
    //     indexAddedTimestamps ? addMissingTimestamps(indexAddedTimestamps) : [],
    //   [chunkedCloseCaptionDetails],
    // );

    // useEffect(() => {
    //   if (chunkedCloseCaptionDetails && chunkedCloseCaptionDetails.length > 0) {
    //     setUpdatedTranscribeTimestamp(
    //       addMissingTimestamps(chunkedCloseCaptionDetails),
    //     );
    //   }
    // }, [chunkedCloseCaptionDetails]);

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

    // console.log(secondsChunker);

    const chunkTimestamps = useMemo(
      () =>
        filterTimestamps(
          addMissingTimestamps(closeCaptionDetails!),
          videoCurrentTime,
          120,
        ) as ITranscriptTimestamps[],
      [closeCaptionDetails, secondsChunker, transcription],
    );

    // const chunkTimestamps = useMemo(
    //   () =>
    //     addMissingTimestamps(
    //       closeCaptionDetails || [],
    //     ) as ITranscriptTimestamps[],
    //   [closeCaptionDetails],
    // );

    // console.log('HELLO');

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

    const timelineChunkCards = useMemo(() => {
      return (
        !isInChapter &&
        chunkTimestamps?.map((transcript, index) => {
          const segmentID = transcript.segment_idx;
          // console.log({ transcript });
          // const translatedTranscript = translateTimestamps?.find(
          //   (item) =>
          //     item.timestamp_start === transcript.timestamp_start &&
          //     item.timestamp_end === transcript.timestamp_end,
          // );

          // eslint-disable-next-line no-param-reassign
          const indexBefore = index - 1;
          // const indexBefore = chunkTimestamps[index - 1];

          if (segmentID === null) {
            return (
              <VideoTimelineAddCard
                // isLoading={isAddTimestampLoading}
                // handleAddTimestamp={handleAddTimestamp}
                endTime={endTime}
                transcript={transcript}
                zoomSize={zoomSize}
                key={`${index}_ADD_${index}`}
                // excessTimestampWidth={excessTimestampWidth}
                indexBefore={indexBefore}
                // onChange={onChange}]
                // transcription={transcription}
              />
            );
          }
          // get next segment timestamp
          // const nextCardAdjustable = indexAddedTimestamps?.filter(
          //   (data) => data.segment_idx === segmentID! + 1,
          // )[0];

          // get previous segment timestamp
          // const previousCardAdjustable = indexAddedTimestamps?.filter(
          //   (data) =>
          //     data.segment_idx === (segmentID === 0 ? segmentID : segmentID! - 1),
          // )[0];
          return (
            <TooltipProvider key={segmentID!}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <VideoTimelineCard
                    // eslint-disable-next-line react/no-array-index-key
                    // key={
                    //   timestampToSeconds(transcript.timestamp_start!) +
                    //   timestampToSeconds(transcript.timestamp_end!)
                    // }
                    // tooltipValue={tooltip(cardWidth, transcript.timestamp_text!)}
                    // tooltip={tooltip}
                    transcript={transcript}
                    index={segmentID!}
                    zoomSize={zoomSize}
                    endTime={endTime}
                    onChange={onChange}
                    isWaveformReady={isWaveformReady}
                    timelineWholeWidth={timelineWholeWidth}
                    transcription={transcription}
                  />
                </TooltipTrigger>
                <TooltipContent>{transcript.timestamp_text}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })
      );
    }, [chunkTimestamps, isInChapter, zoomSize]);

    return (
      <>
        {processStatus?.statusInPercentage !== '' ||
          (isInChapter && !chapter.isDone && (
            <div className=" h-full w-full overflow-hidden">
              <LearnComponentSkeleton
                skeletonNumber={20}
                parentClassName="p-0 flex items-center gap-4 my-2 h-[38px]"
                skeletonClassName="mt-0 w-full h-[38px] rounded-md"
              />
            </div>
          ))}

        {timelineCards}
        {timelineChunkCards}
      </>
    );
  },
);

export default memo(VideoGeneratedTimeline);

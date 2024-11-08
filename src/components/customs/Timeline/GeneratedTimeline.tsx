/* eslint-disable react/no-array-index-key */
/* eslint-disable no-plusplus */
/* eslint-disable react/jsx-no-useless-fragment */
import { useLocation } from 'react-router-dom';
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
import { useChapterStore } from '@/zustand/stores/chapterStore';
import { formatDistanceStrict } from 'date-fns';
import { useEffect, useMemo, useRef } from 'react';
import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';
import { TimelineAddCard } from './TimelineAddCard';
import { TimelineCard } from './TimelineCard';
import { TimelineCardChapter } from './TimelineCardChapter';

interface Props {
  endTime: string;
  onChange: (duration: number) => void;
  zoomSize: number;
  isWaveformReady: boolean;
  // excessTimestampWidth: number;
  timelineWholeWidth: number;
  splitTimestamps?: (totalSeconds: number) => number;
}

const GeneratedTimeline = ({
  endTime,
  onChange,
  zoomSize, // excessTimestampWidth,
  isWaveformReady,
  timelineWholeWidth,
  splitTimestamps,
}: // setIsDraggingCard,
Props) => {
  // const { toast } = useToast();
  const timelineRef = useRef<HTMLDivElement>(null);

  // const [searchParams] = useSearchParams();

  // const processId = searchParams.get('processId');

  const {
    closeCaptionDetails,
    updatedTranscribeTimestamp,
    setUpdatedTranscribeTimestamp,
    processStatus,
    // chunkedCloseCaptionDetails,
    // setActiveTab,
  } = transcribeStore([
    'closeCaptionDetails',
    'updatedTranscribeTimestamp',
    'setUpdatedTranscribeTimestamp',
    'processStatus',
  ]);

  // const { getVideoDetails } = useVideo();
  const { videoPlayer, videoCurrentTime } = videoPlayerStore([
    'videoPlayer',
    'videoCurrentTime',
  ]);
  // const { showTimeline } = useTimelineStore();

  const { chapter } = useChapterStore(['chapter']);
  const { pathname } = useLocation();
  const isInChapter = pathname.includes('chapter');

  const durationToPixel = (d: number) => {
    return d * zoomSize;
  };

  const widthToDuration = (width: number) => {
    return width / zoomSize;
  };

  const timelineWidth = useMemo(() => {
    const [hours, minutes, seconds] = endTime.split(':').map((i) => +i);

    const [totalClipSeconds] = formatDistanceStrict(
      new Date(2000, 0, 1, 0, 0, 0),
      new Date(2000, 0, 1, hours, minutes, seconds),
    ).split(' ');

    return +totalClipSeconds * zoomSize;
  }, [endTime, zoomSize]);

  const indexAddedTimestamps = useMemo(
    () =>
      closeCaptionDetails?.map((data: any, index: any) => ({
        ...data,
        index,
      })),
    [closeCaptionDetails],
  );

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

  const listenerinit = () => {
    if (timelineRef.current !== null) {
      timelineRef.current.addEventListener('wheel', (event) => {
        // if (transcriptDetails) {
        //   setTimelineTimestamps(undefined);
        // }
        event.preventDefault();
        event.stopPropagation();
        if (timelineRef.current) {
          timelineRef.current.scrollLeft += event.deltaY - 0.1;
          const x = timelineRef.current.scrollLeft + event.deltaY - 0.1;
          const d = widthToDuration(
            // eslint-disable-next-line no-nested-ternary
            x < 0 ? 0 : x,
          );

          if (videoPlayer.videoDuration > d) {
            if (onChange) onChange(d);
          } else {
            // eslint-disable-next-line no-lonely-if
            if (onChange) onChange(videoPlayer.videoDuration);
          }
        }
      });
    }
  };

  // Scroll for timeline
  useEffect(() => {
    listenerinit();

    return () => {
      timelineRef.current?.removeEventListener('wheel', () => {});
    };
  }, [timelineWidth]);

  // Adding missing timestamps for adding block

  // Add index for regular timestamp

  // State for timestamps with added missing timestamps

  useEffect(() => {
    // 'current !== undefined' because if 'current' is equals to '0' then it means current = false
    if (timelineRef.current && videoCurrentTime !== undefined) {
      timelineRef.current.scrollLeft = durationToPixel(videoCurrentTime);
    }
  }, [videoCurrentTime]);

  useEffect(() => {
    const updatedTimestamps = addMissingTimestamps(indexAddedTimestamps || []);
    setUpdatedTranscribeTimestamp(updatedTimestamps);
  }, [closeCaptionDetails, processStatus?.statusInPercentage]);

  useEffect(() => {
    if (indexAddedTimestamps) {
      setUpdatedTranscribeTimestamp(indexAddedTimestamps);
    }
  }, []);

  return (
    <>
      {(processStatus?.statusInPercentage !== '' ||
        (isInChapter && !chapter.isDone)) && (
        <div className=" h-full w-full overflow-hidden">
          <LearnComponentSkeleton
            skeletonNumber={isInChapter ? 8 : 20}
            parentClassName="p-0 flex items-center gap-4 my-2 h-[38px]"
            skeletonClassName="mt-0 w-full h-[38px] rounded-md"
          />
        </div>
      )}

      {isInChapter
        ? chapter.chapterize?.map((chap) => {
            return (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <TimelineCardChapter
                      // eslint-disable-next-line react/no-array-index-key
                      key={
                        timestampToSeconds(chap.timestamp_start!) +
                        timestampToSeconds(chap.timestamp_end!)
                      }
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
          })
        : updatedTranscribeTimestamp?.map((transcript: any, index: any) => {
            const segmentID = transcript.segment_idx;
            // const translatedTranscript = translateTimestamps?.find(
            //   (item) =>
            //     item.timestamp_start === transcript.timestamp_start &&
            //     item.timestamp_end === transcript.timestamp_end,
            // );

            // eslint-disable-next-line no-param-reassign
            const indexBefore = updatedTranscribeTimestamp[index - 1];

            if (segmentID === null) {
              return (
                <TimelineAddCard
                  // isLoading={isAddTimestampLoading}
                  // handleAddTimestamp={handleAddTimestamp}
                  endTime={endTime}
                  transcript={transcript}
                  zoomSize={zoomSize}
                  key={
                    timestampToSeconds(transcript.timestamp_start!) +
                    timestampToSeconds(transcript.timestamp_end!)
                  }
                  // excessTimestampWidth={excessTimestampWidth}
                  indexBefore={indexBefore}
                  onChange={onChange}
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
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <TimelineCard
                      // eslint-disable-next-line react/no-array-index-key
                      key={
                        timestampToSeconds(transcript.timestamp_start!) +
                        timestampToSeconds(transcript.timestamp_end!)
                      }
                      // tooltipValue={tooltip(cardWidth, transcript.timestamp_text!)}
                      // tooltip={tooltip}
                      transcript={transcript}
                      index={segmentID!}
                      zoomSize={zoomSize}
                      endTime={endTime}
                      onChange={onChange}
                      isWaveformReady={isWaveformReady}
                      timelineWholeWidth={timelineWholeWidth}
                    />
                  </TooltipTrigger>
                  <TooltipContent>{transcript.timestamp_text}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            );
          })}
    </>
  );
};

export default GeneratedTimeline;

/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { parseTranslation } from '@/lib/helpers/parseTranscript';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  sortByTimestampStart,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import {
  TranscriptData,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { ISegments, TranscriptionType } from '@/zustand/stores/videoStore';
import { useEffect } from 'react';
import VideoTranscriptionOutlet from './VideoTranscriptionOutlet';

interface Props {
  transcription?: TranscriptionType[];
  parsedCloseCaption?: ISegments[];
}

/**
 * Handles the display and management of video transcriptions.
 * It processes the provided transcription data and parsed close captions, allowing for dynamic updates
 * and rendering of transcription segments.
 *
 * @param {ISegments[]} [props.transcription] - The transcription data to be displayed.
 * @param {IProgressiveTranslation[]} [props.parsedCloseCaption] - The parsed close caption data.
state.
 */
const VideoTranscriptionContainer = ({
  transcription,
  parsedCloseCaption,
}: Props) => {
  const { transcriptDetails, setCloseCaptionDetails } = transcribeStore([
    // 'setTranscriptDetails',
    'setCloseCaptionDetails',
    'transcriptDetails',
  ]);

  const {
    setShowTranslatedData,
    setShowTranslatedCloseCaption,
    parsedTranslatedParagraphs,
    showTranslatedData,
  } = useTranslatedStore([
    'showTranslatedCloseCaption',
    'setShowTranslatedData',
    'setShowTranslatedCloseCaption',
    'parsedTranslatedParagraphs',
    'showTranslatedData',
  ]);

  const { setTranscriptByParagraphs, transcriptionAndSegments } =
    transcriptionStore([
      'setTranscriptByParagraphs',
      'transcriptionAndSegments',
    ]);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  useEffect(() => {
    resetReactVirtualized();

    if (transcriptionAndSegments) {
      const transcformedTranscription = transcriptionAndSegments.map((item) => {
        return {
          _id: item._id || '',
          version: 0,
          timestamp_end: item.segments.at(-1)?.timestamp_end || '',
          timestamp_start: item.segments[0].timestamp_start,
          segments: item.segments.map((segment) => {
            return {
              _id: segment._id || '',
              timestamp_start: segment.timestamp_start,
              timestamp_end: segment.timestamp_end,
              speaker: segment.words?.at(0)?.speaker || '',
              version: 0,
              timestamp_text: segment.timestamp_text,
              words: segment.words?.map((word) => {
                return {
                  _id: word._id || '',
                  timestamp_text: word.word,
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                  speaker: word.speaker || '',
                  version: 0,
                  confidence: word.confidence,
                };
              }),
            };
          }),
        };
      });

      const transcriptByParagraphs = transcformedTranscription.map((item) => {
        return {
          ...item,
          words: item.segments.flatMap((word) => word.words ?? []),
        };
      });

      const extractSegments = transcriptByParagraphs.flatMap((item) => {
        return item.segments.map((segment) => {
          return segment;
        });
      });

      setCloseCaptionDetails(extractSegments);

      setTranscriptByParagraphs(transcriptByParagraphs);
    }
  }, [transcription, transcriptionAndSegments]);

  useEffect(() => {
    resetReactVirtualized();
    // if (
    //   parsedCloseCaption &&
    //   parsedCloseCaption.length > 0 &&
    //   transcriptDetails &&
    //   transcriptDetails.length > 0
    // ) {
    //   const parsedTranscription = parseTranslation(
    //     parsedCloseCaption as any,
    //     transcriptDetails,
    //   );

    //   const closeCaptions = parsedTranscription.map((item) => {
    //     return item.segments.map((segment: any, index: number) => {
    //       return {
    //         ...segment,
    //         transcription_segment: index,
    //         proofread: segment.proofread ? segment.proofread : false,
    //       };
    //     });
    //   });

    //   setShowTranslatedData(
    //     parsedTranscription.map((item, index) => {
    //       return {
    //         ...item,
    //         transcription_segment: index,
    //         segments: item.segments,
    //       };
    //     }),
    //   );

    //   const finalCloseCaptions = closeCaptions.flat(1).map((item) => {
    //     const timestamp: ITranslatedCloseCaption = {
    //       segment_idx: item.segment_idx,
    //       timestamp_cpl: calculateCpl({ text: item.timestamp_text }),
    //       timestamp_cpm: calculateCpm({
    //         text: item.timestamp_text,
    //         endTimeInSec: timestampToSeconds(item.timestamp_end),
    //         startTimeInSec: timestampToSeconds(item.timestamp_start),
    //       }),
    //       timestamp_wpm: calculateWpm({
    //         text: item.timestamp_text,
    //         endTimeInSec: timestampToSeconds(item.timestamp_end),
    //         startTimeInSec: timestampToSeconds(item.timestamp_start),
    //       }),
    //       timestamp_cps: calculateCps({
    //         text: item.timestamp_text,
    //         endTimeInSec: timestampToSeconds(item.timestamp_end),
    //         startTimeInSec: timestampToSeconds(item.timestamp_start),
    //       }),
    //       timestamp_wps: calculateWps({
    //         text: item.timestamp_text,
    //         endTimeInSec: timestampToSeconds(item.timestamp_end),
    //         startTimeInSec: timestampToSeconds(item.timestamp_start),
    //       }),
    //       timestamp_end: item.timestamp_end,
    //       timestamp_start: item.timestamp_start,
    //       timestamp_text: item.timestamp_text,
    //       transcription_segment: item.transcription_segment,
    //       ...(item.words && { words: item.words }),
    //       _id: item._id,
    //       proofread: item.proofread,
    //     };

    //     return timestamp;
    //   });

    //   setShowTranslatedCloseCaption(finalCloseCaptions);
    // }

    if (parsedTranslatedParagraphs && parsedTranslatedParagraphs.length > 0) {
      const reformedTranscription: TranscriptData[] =
        parsedTranslatedParagraphs.map((item) => {
          return {
            segment_idx: item.paragraph_idx,
            segments: item.segments,
            timestamp_cpl: 0,
            timestamp_cpm: 0,
            timestamp_cps: 0,
            timestamp_start: item.segments[0].timestamp_start,
            timestamp_end: item.segments.at(-1)?.timestamp_end || '',
            timestamp_text: item.segments
              .map((segment) => segment.timestamp_text)
              .join(' '),
            timestamp_wpm: 0,
            timestamp_wps: 0,
            transcription_segment: 0,
          };
        });

      const sortedTranscription = sortByTimestampStart(reformedTranscription);

      setShowTranslatedData(sortedTranscription);
    }
  }, [parsedTranslatedParagraphs]);

  useEffect(() => {
    if (showTranslatedData && showTranslatedData.length > 0) {
      const reformedCloseCaptions = showTranslatedData.flatMap((item) => {
        return item.segments.map((segment) => {
          return {
            segment_idx: item.segment_idx,
            timestamp_cpl: calculateCpl({ text: item.timestamp_text }),
            timestamp_cpm: calculateCpm({
              text: item.timestamp_text,
              endTimeInSec: timestampToSeconds(item.timestamp_end),
              startTimeInSec: timestampToSeconds(item.timestamp_start),
            }),
            timestamp_wpm: calculateWpm({
              text: item.timestamp_text,
              endTimeInSec: timestampToSeconds(item.timestamp_end),
              startTimeInSec: timestampToSeconds(item.timestamp_start),
            }),
            timestamp_cps: calculateCps({
              text: item.timestamp_text,
              endTimeInSec: timestampToSeconds(item.timestamp_end),
              startTimeInSec: timestampToSeconds(item.timestamp_start),
            }),
            timestamp_wps: calculateWps({
              text: item.timestamp_text,
              endTimeInSec: timestampToSeconds(item.timestamp_end),
              startTimeInSec: timestampToSeconds(item.timestamp_start),
            }),
            timestamp_end: segment.timestamp_end,
            timestamp_start: segment.timestamp_start,
            timestamp_text: segment.timestamp_text,
          };
        });
      });

      const sortedCloseCaptions = sortByTimestampStart(reformedCloseCaptions);

      setShowTranslatedCloseCaption(sortedCloseCaptions);
    }
  }, [showTranslatedData]);

  return (
    <div>
      <VideoTranscriptionOutlet
        transcription={transcription}
        key="transcript-key-outlet"
      />
    </div>
  );
};

export default VideoTranscriptionContainer;

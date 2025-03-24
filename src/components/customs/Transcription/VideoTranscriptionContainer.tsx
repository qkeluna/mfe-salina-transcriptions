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
  // removeDuplicateObjectBaseOnTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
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
  const { transcriptDetails } = transcribeStore([
    // 'setTranscriptDetails',
    'setCloseCaptionDetails',
    'transcriptDetails',
  ]);

  const { setShowTranslatedData, setShowTranslatedCloseCaption } =
    useTranslatedStore([
      'showTranslatedCloseCaption',
      'setShowTranslatedData',
      'setShowTranslatedCloseCaption',
    ]);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  useEffect(() => {
    resetReactVirtualized();

    if (transcription) {
      // const transcripts = transcription.map((item, index) => {
      //   const combinedTextSegments = item.segments
      //     .map((segment) => {
      //       return segment.timestamp_text;
      //     })
      //     .join(' ');
      //   return {
      //     timestamp_text: combinedTextSegments,
      //     segment_idx: index,
      //     timestamp_end: item.segments[item.segments.length - 1].timestamp_end,
      //     timestamp_start: item.segments[0].timestamp_start,
      //     transcription_segment: index,
      //     // segments: item.segments.map((segment) => {
      //     //   return {
      //     //     ...segment,
      //     //     words: segment.words?.map((word) => {
      //     //       return {
      //     //         ...word,
      //     //         confidence: 0.8,
      //     //       };
      //     //     }),
      //     //   };
      //     // }),
      //     segments: item.segments,
      //   };
      // });
      // const closeCaptions = transcripts.map((item) => {
      //   return item.segments.map((segment: ISegments) => {
      //     return {
      //       ...segment,
      //       transcription_segment: item.transcription_segment,
      //       proofread: segment.proofread ? segment.proofread : false,
      //     };
      //   });
      // });
      // const flatCloseCaption = closeCaptions.flat(1).map((item) => {
      //   const timestamp = {
      //     _id: item._id,
      //     proofread: item.proofread,
      //     speaker: item.speaker || undefined,
      //     segment_idx: item.segment_idx, // here segment_idx is not fix
      //     timestamp_cpl: calculateCpl({ text: item.timestamp_text }),
      //     timestamp_cpm: calculateCpm({
      //       text: item.timestamp_text,
      //       endTimeInSec: timestampToSeconds(item.timestamp_end),
      //       startTimeInSec: timestampToSeconds(item.timestamp_start),
      //     }),
      //     timestamp_wpm: calculateWpm({
      //       text: item.timestamp_text,
      //       endTimeInSec: timestampToSeconds(item.timestamp_end),
      //       startTimeInSec: timestampToSeconds(item.timestamp_start),
      //     }),
      //     timestamp_cps: calculateCps({
      //       text: item.timestamp_text,
      //       endTimeInSec: timestampToSeconds(item.timestamp_end),
      //       startTimeInSec: timestampToSeconds(item.timestamp_start),
      //     }),
      //     timestamp_wps: calculateWps({
      //       text: item.timestamp_text,
      //       endTimeInSec: timestampToSeconds(item.timestamp_end),
      //       startTimeInSec: timestampToSeconds(item.timestamp_start),
      //     }),
      //     timestamp_end: item.timestamp_end,
      //     timestamp_start: item.timestamp_start,
      //     timestamp_text: item.timestamp_text,
      //     transcription_segment: item.transcription_segment,
      //     words: item.words,
      //   };
      //   return timestamp;
      // });
      // const uuniqueCloseCaption =
      //   removeDuplicateObjectBaseOnTimestamp(flatCloseCaption);
      // setTranscriptDetails(uniqueTranscripts);
      // setCloseCaptionDetails(flatCloseCaption);
    }
  }, [transcription]);

  useEffect(() => {
    resetReactVirtualized();
    if (
      parsedCloseCaption &&
      parsedCloseCaption.length > 0 &&
      transcriptDetails &&
      transcriptDetails.length > 0
    ) {
      const parsedTranscription = parseTranslation(
        parsedCloseCaption as any,
        transcriptDetails,
      );

      const closeCaptions = parsedTranscription.map((item) => {
        return item.segments.map((segment: any, index: number) => {
          return {
            ...segment,
            transcription_segment: index,
            proofread: segment.proofread ? segment.proofread : false,
          };
        });
      });

      setShowTranslatedData(
        parsedTranscription.map((item, index) => {
          return {
            ...item,
            transcription_segment: index,
            segments: item.segments,
          };
        }),
      );

      const finalCloseCaptions = closeCaptions.flat(1).map((item) => {
        const timestamp: ITranslatedCloseCaption = {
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
          timestamp_end: item.timestamp_end,
          timestamp_start: item.timestamp_start,
          timestamp_text: item.timestamp_text,
          transcription_segment: item.transcription_segment,
          ...(item.words && { words: item.words }),
          _id: item._id,
          proofread: item.proofread,
        };

        return timestamp;
      });

      setShowTranslatedCloseCaption(finalCloseCaptions);
    }
  }, [parsedCloseCaption, transcriptDetails]);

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

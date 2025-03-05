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
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  IProgressiveTranscription,
  ISegments,
} from '@/zustand/stores/videoStore';
import { useEffect } from 'react';
import VideoTranscriptionOutlet from './VideoTranscriptionOutlet';

interface Props {
  transcription?: IProgressiveTranscription[];
  parsedCloseCaption?: ISegments[];
  // setParsedCloseCaption?: (value: ISegments[]) => void;
}

// type SegmentTypeFromWeb = {
//   timestamp_start: string;
//   timestamp_end: string;
//   text: string;
//   words: string[];
//   proofread: boolean;
// };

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
  const { setTranscriptDetails, setCloseCaptionDetails, transcriptDetails } =
    transcribeStore([
      'setTranscriptDetails',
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

  // const sample = [
  //   {
  //     timestamp_text: 'Attorney Christina',
  //     segment_idx: 0,
  //     timestamp_cpl: 902,
  //     timestamp_cpm: 858.0397628182769,
  //     timestamp_cps: 14.30066271363795,
  //     timestamp_wpm: 143.6408028664743,
  //     timestamp_wps: 2.394013381107905,
  //     timestamp_end: '00:01:03.263',
  //     timestamp_start: '00:00:00.189',
  //     transcription_segment: 0,
  //     segments: [
  //       {
  //         _id: '67b8056693ca744e089f3a48',
  //         segment_idx: 0,
  //         timestamp_end: '00:00:01.905',
  //         timestamp_start: '00:00:00.001',
  //         timestamp_text: 'Attorney Christina Conti, International',
  //         words: [
  //           {
  //             word_segment_idx: 0,
  //             timestamp_text: 'Attorney',
  //             timestamp_start: '00:00:00.695',
  //             timestamp_end: '00:00:00.951',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 1,
  //             timestamp_text: 'Christina',
  //             timestamp_start: '00:00:00.983',
  //             timestamp_end: '00:00:01.391',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 2,
  //             timestamp_text: 'Conti,',
  //             timestamp_start: '00:00:01.463',
  //             timestamp_end: '00:00:02.055',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 3,
  //             timestamp_text: 'International',
  //             timestamp_start: '00:00:02.175',
  //             timestamp_end: '00:00:02.599',
  //             speaker: 'A',
  //           },
  //         ],
  //       },
  //       {
  //         _id: '67b8056asdasd',
  //         segment_idx: 1,
  //         timestamp_end: '00:00:04.855',
  //         timestamp_start: '00:00:02.687',
  //         timestamp_text: 'Criminal Court or ICC Assistant to',
  //         words: [
  //           {
  //             word_segment_idx: 0,
  //             timestamp_text: 'Criminal',
  //             timestamp_start: '00:00:02.687',
  //             timestamp_end: '00:00:03.103',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 1,
  //             timestamp_text: 'Court',
  //             timestamp_start: '00:00:03.159',
  //             timestamp_end: '00:00:03.351',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 2,
  //             timestamp_text: 'or',
  //             timestamp_start: '00:00:03.383',
  //             timestamp_end: '00:00:03.551',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 3,
  //             timestamp_text: 'ICC',
  //             timestamp_start: '00:00:03.583',
  //             timestamp_end: '00:00:04.231',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 4,
  //             timestamp_text: 'Assistant',
  //             timestamp_start: '00:00:04.303',
  //             timestamp_end: '00:00:04.615',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 5,
  //             timestamp_text: 'to',
  //             timestamp_start: '00:00:04.655',
  //             timestamp_end: '00:00:04.855',
  //             speaker: 'A',
  //           },
  //         ],
  //       },
  //       {
  //         _id: '67b8056693ca744e089f3a49',
  //         segment_idx: 1,
  //         timestamp_end: '00:00:04.855',
  //         timestamp_start: '00:00:02.687',
  //         timestamp_text: 'Criminal Court or ICC Assistant to',
  //         words: [
  //           {
  //             word_segment_idx: 0,
  //             timestamp_text: 'Criminal',
  //             timestamp_start: '00:00:02.687',
  //             timestamp_end: '00:00:03.103',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 1,
  //             timestamp_text: 'Court',
  //             timestamp_start: '00:00:03.159',
  //             timestamp_end: '00:00:03.351',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 2,
  //             timestamp_text: 'or',
  //             timestamp_start: '00:00:03.383',
  //             timestamp_end: '00:00:03.551',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 3,
  //             timestamp_text: 'ICC',
  //             timestamp_start: '00:00:03.583',
  //             timestamp_end: '00:00:04.231',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 4,
  //             timestamp_text: 'Assistant',
  //             timestamp_start: '00:00:04.303',
  //             timestamp_end: '00:00:04.615',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 5,
  //             timestamp_text: 'to',
  //             timestamp_start: '00:00:04.655',
  //             timestamp_end: '00:00:04.855',
  //             speaker: 'A',
  //           },
  //         ],
  //       },
  //     ],
  //   },

  //   {
  //     timestamp_text: 'serve the people we give glory to God.',
  //     segment_idx: 2,
  //     timestamp_cpl: 38,
  //     timestamp_cpm: 1250.0000000000014,
  //     timestamp_cps: 20.833333333333357,
  //     timestamp_wpm: 263.15789473684237,
  //     timestamp_wps: 4.3859649122807065,
  //     timestamp_end: '00:01:56.175',
  //     timestamp_start: '00:01:54.351',
  //     transcription_segment: 2,
  //     segments: [
  //       {
  //         _id: '67b8056693ca744e089f3a6e',
  //         segment_idx: 2,
  //         timestamp_end: '00:01:56.175',
  //         timestamp_start: '00:01:54.351',
  //         timestamp_text: 'serve the people we give glory to God.',
  //         words: [
  //           {
  //             word_segment_idx: 0,
  //             timestamp_text: 'serve',
  //             timestamp_start: '00:01:54.351',
  //             timestamp_end: '00:01:54.599',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 1,
  //             timestamp_text: 'the',
  //             timestamp_start: '00:01:54.647',
  //             timestamp_end: '00:01:54.807',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 2,
  //             timestamp_text: 'people',
  //             timestamp_start: '00:01:54.831',
  //             timestamp_end: '00:01:55.183',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 3,
  //             timestamp_text: 'we',
  //             timestamp_start: '00:01:55.279',
  //             timestamp_end: '00:01:55.487',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 4,
  //             timestamp_text: 'give',
  //             timestamp_start: '00:01:55.511',
  //             timestamp_end: '00:01:55.671',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 5,
  //             timestamp_text: 'glory',
  //             timestamp_start: '00:01:55.703',
  //             timestamp_end: '00:01:55.951',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 6,
  //             timestamp_text: 'to',
  //             timestamp_start: '00:01:55.983',
  //             timestamp_end: '00:01:56.103',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 7,
  //             timestamp_text: 'God.',
  //             timestamp_start: '00:01:56.119',
  //             timestamp_end: '00:01:56.175',
  //             speaker: 'A',
  //           },
  //         ],
  //       },

  //       {
  //         _id: '67b8056693ca744e089f3a6e',
  //         segment_idx: 3,
  //         timestamp_end: '00:01:56.175',
  //         timestamp_start: '00:01:54.351',
  //         timestamp_text: '',
  //         words: [],
  //       },
  //       {
  //         _id: '67b8056693ca744e089f3a6e',
  //         segment_idx: 3,
  //         timestamp_end: '00:01:56.175',
  //         timestamp_start: '00:01:54.351',
  //         timestamp_text: '',
  //         words: [
  //           {
  //             word_segment_idx: 0,
  //             timestamp_text: 'serve',
  //             timestamp_start: '00:01:54.351',
  //             timestamp_end: '00:01:54.599',
  //             speaker: 'A',
  //           },
  //           {
  //             word_segment_idx: 1,
  //             timestamp_text: 'the',
  //             timestamp_start: '00:01:54.647',
  //             timestamp_end: '00:01:54.807',
  //             speaker: 'A',
  //           },
  //         ],
  //       },
  //     ],
  //   },
  // ];

  // const adjustAndCombineSegments = (data: typeof sample) => {
  //   let globalSegmentIdx = 0;

  //   return data.map((item) => {
  //     const combinedText = item.segments.map((s) => s.timestamp_text).join(' ');
  //     const timestampStart = item.segments[0]?.timestamp_start || '';
  //     const timestampEnd = item.segments.at(-1)?.timestamp_end || '';

  //     return {
  //       ...item,
  //       timestamp_text: combinedText, // Merged text from all segments
  //       timestamp_start: timestampStart, // Start from first segment
  //       timestamp_end: timestampEnd, // End from last segment
  //       segments: item.segments.map((segment) => ({
  //         ...segment,
  //         segment_idx: globalSegmentIdx++, // Ensure incremental indexing
  //       })),
  //     };
  //   });
  // };

  // // Run the function to get updated data
  // const updatedSample = adjustAndCombineSegments(sample);

  // console.log({ updatedSample, sample });

  useEffect(() => {
    resetReactVirtualized();

    if (transcription) {
      const renamedText = transcription.map((item: any) => {
        return {
          ...item,
          text: item.text || item.timestamp_text,
        };
      });

      const transcripts = renamedText.map((item, index) => {
        const combinedTextSegments = item.segments
          .map((segment: ISegments) => {
            return segment.timestamp_text;
          })
          .join(' ');

        return {
          timestamp_text: combinedTextSegments,
          segment_idx: index,
          timestamp_cpl: calculateCpl({ text: combinedTextSegments }),
          timestamp_cpm: calculateCpm({
            text: combinedTextSegments,
            endTimeInSec: timestampToSeconds(
              item.segments[item.segments.length - 1].timestamp_end,
            ),
            startTimeInSec: timestampToSeconds(
              item.segments[0].timestamp_start,
            ),
          }),
          timestamp_cps: calculateCps({
            text: combinedTextSegments,
            endTimeInSec: timestampToSeconds(
              item.segments[item.segments.length - 1].timestamp_end,
            ),
            startTimeInSec: timestampToSeconds(
              item.segments[0].timestamp_start,
            ),
          }),
          timestamp_wpm: calculateWpm({
            text: combinedTextSegments,
            endTimeInSec: timestampToSeconds(
              item.segments[item.segments.length - 1].timestamp_end,
            ),
            startTimeInSec: timestampToSeconds(
              item.segments[0].timestamp_start,
            ),
          }),
          timestamp_wps: calculateWps({
            text: combinedTextSegments,
            endTimeInSec: timestampToSeconds(
              item.segments[item.segments.length - 1].timestamp_end,
            ),
            startTimeInSec: timestampToSeconds(
              item.segments[0].timestamp_start,
            ),
          }),
          timestamp_end: item.segments[item.segments.length - 1].timestamp_end,

          timestamp_start: item.segments[0].timestamp_start,

          transcription_segment: index,
          segments: item.segments,
        };
      });

      const closeCaptions = transcripts.map((item) => {
        return item.segments.map((segment: ISegments) => {
          return {
            ...segment,
            transcription_segment: item.transcription_segment,
            proofread: segment.proofread ? segment.proofread : false,
          };
        });
      });

      const flatCloseCaption = closeCaptions.flat(1).map((item) => {
        const timestamp = {
          _id: item._id,
          proofread: item.proofread,
          segment_idx: item.segment_idx, // here segment_idx is not fix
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
          words: item.words,
        };

        return timestamp;
      });

      setTranscriptDetails(transcripts);

      setCloseCaptionDetails(flatCloseCaption);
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

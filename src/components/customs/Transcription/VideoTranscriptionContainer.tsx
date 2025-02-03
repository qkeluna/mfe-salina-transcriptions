/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
import {
  parseInitialTranscript,
  parseTranslation,
} from '@/lib/helpers/parseTranscript';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import {
  ITranscriptTimestamps,
  ITranslatedCloseCaption,
} from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  IProgressiveTranscription,
  IProgressiveTranslation,
} from '@/zustand/stores/videoStore';
import { useEffect } from 'react';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import VideoTranscriptionOutlet from './VideoTranscriptionOutlet';

interface Props {
  transcription?: IProgressiveTranscription[];
  parsedCloseCaption?: IProgressiveTranslation[];
  setParsedCloseCaption?: (value: IProgressiveTranslation[]) => void;
}

/**
 * Handles the display and management of video transcriptions.
 * It processes the provided transcription data and parsed close captions, allowing for dynamic updates
 * and rendering of transcription segments.
 *
 * @param {IProgressiveTranscription[]} [props.transcription] - The transcription data to be displayed.
 * @param {IProgressiveTranslation[]} [props.parsedCloseCaption] - The parsed close caption data.
 * @param {React.Dispatch<React.SetStateAction<IProgressiveTranslation[]>>} [props.setParsedCloseCaption] - Function to update the parsed close caption state.
 */
const VideoTranscriptionContainer = ({
  transcription,
  parsedCloseCaption,
  setParsedCloseCaption,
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

  useEffect(() => {
    resetReactVirtualized();
    if (transcription) {
      const parsedTranscription = transcription.map((item, index) => {
        return parseInitialTranscript(item.segments, undefined, index);
      });

      const closeCaptions = transcription.map((item, index) => {
        return item.segments.map((segment: any) => {
          return {
            ...segment,
            transcription_segment: index,
            proofread: segment.proofread ? segment.proofread : false,
          };
        });
      });

      setTranscriptDetails(
        parsedTranscription.flat(1).map((item, index) => {
          return {
            timestamp_text: item.text,
            segment_idx: index,
            timestamp_cpl: calculateCpl({ text: item.text }),
            timestamp_cpm: calculateCpm({
              text: item.text,
              endTimeInSec: timestampToSeconds(
                item.segments[item.segments.length - 1].timestamp_end,
              ),
              startTimeInSec: timestampToSeconds(
                item.segments[0].timestamp_start,
              ),
            }),
            timestamp_cps: calculateCps({
              text: item.text,
              endTimeInSec: timestampToSeconds(
                item.segments[item.segments.length - 1].timestamp_end,
              ),
              startTimeInSec: timestampToSeconds(
                item.segments[0].timestamp_start,
              ),
            }),
            timestamp_wpm: calculateWpm({
              text: item.text,
              endTimeInSec: timestampToSeconds(
                item.segments[item.segments.length - 1].timestamp_end,
              ),
              startTimeInSec: timestampToSeconds(
                item.segments[0].timestamp_start,
              ),
            }),
            timestamp_wps: calculateWps({
              text: item.text,
              endTimeInSec: timestampToSeconds(
                item.segments[item.segments.length - 1].timestamp_end,
              ),
              startTimeInSec: timestampToSeconds(
                item.segments[0].timestamp_start,
              ),
            }),
            timestamp_end:
              item.segments[item.segments.length - 1].timestamp_end,

            timestamp_start: item.segments[0].timestamp_start,

            transcription_segment: item.transcription_segment,
            segments: item.segments,
          };
        }),
      );

      setCloseCaptionDetails(
        closeCaptions.flat(1).map((item) => {
          const timestamp: ITranscriptTimestamps = {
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
        }),
      );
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
        parsedCloseCaption,
        transcriptDetails,
      );

      const closeCaptions = parsedCloseCaption.map((item, index) => {
        return item.segments
          .filter(
            (segment, idx, self) =>
              idx ===
              self.findIndex(
                (t) => t.timestamp_start === segment.timestamp_start,
              ),
          )
          .map((segment: any) => {
            return {
              ...segment,
              transcription_segment: index,
              proofread: segment.proofread ? segment.proofread : false,
            };
          });
      });

      // console.log({ parsedTranscription });

      setShowTranslatedData(
        parsedTranscription.map((item, index) => {
          return {
            ...item,
            transcription_segment: index,
            segments: item.segments,
          };
        }),
      );

      setShowTranslatedCloseCaption(
        closeCaptions
          .flat(1)
          .filter(
            (segment, idx, self) =>
              idx ===
              self.findIndex(
                (t) => t.timestamp_start === segment.timestamp_start,
              ),
          )
          .map((item) => {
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
              words: item.words,
              _id: item._id,
            };

            return timestamp;
          }),
      );
    }
  }, [parsedCloseCaption, transcriptDetails]);

  return (
    <div>
      <VideoTranscriptionOutlet
        transcription={transcription}
        parsedCloseCaption={parsedCloseCaption}
        setParsedCloseCaption={setParsedCloseCaption}
        key="transcript-key-outlet"
      />
    </div>
  );
};

export default VideoTranscriptionContainer;

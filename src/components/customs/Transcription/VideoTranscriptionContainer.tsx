/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
// import TranscriptionHeader from '@/components/customs/Transcription/TranscriptionHeader';
// import { filterTimestamps } from '@/lib/helpers/chunkTimestamps';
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
  // useVideoStore,
} from '@/zustand/stores/videoStore';
import { useEffect } from 'react';
import VideoTranscriptionOutlet from './VideoTranscriptionOutlet';
// import TranslatedTo from '@/components/customs/Transcription/TranslatedTo';
// import { useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { userVideoInfo } from '@/dataServices/salina';
// import { useMutation } from 'react-query';
// import { toast } from '@/components/ui/use-toast';
// import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
// import { REDIRECT_TIMEOUT } from '@/lib/constants';
// import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { useReprocessLink } from '@/dataServices/salina/reprocessLink';
// import { useVideo } from '@/hooks/useVideo';
// import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';

interface Props {
  transcription?: IProgressiveTranscription[];
  parsedCloseCaption?: IProgressiveTranslation[];
  setParsedCloseCaption?: React.Dispatch<
    React.SetStateAction<IProgressiveTranslation[]>
  >;
}

const VideoTranscriptionContainer = ({
  transcription,
  parsedCloseCaption,
  setParsedCloseCaption,
}: Props) => {
  // const navigate = useNavigate();
  const {
    setTranscriptDetails,
    setCloseCaptionDetails,
    // setChunkedCloseCaptionDetails,
    transcriptDetails,
  } = transcribeStore([
    'setTranscriptDetails',
    'setCloseCaptionDetails',

    // setChunkedCloseCaptionDetails,
    'transcriptDetails',
  ]);

  // const { setTranscription } = useVideoStore(['setTranscription']);

  const { setShowTranslatedData, setShowTranslatedCloseCaption } =
    useTranslatedStore([
      'showTranslatedCloseCaption',
      'setShowTranslatedData',
      'setShowTranslatedCloseCaption',
    ]);
  // const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  // const chunckedTranscript = (transcriptionSegments: ISegments[]) => {
  // console.log(transcriptionSegments);
  // };

  useEffect(() => {
    if (transcription) {
      // let segmentCounter = 0;

      // console.log({ transcription });

      // console.log(transcription);

      // const cc = transcription.map((item) => item.segments).flat();

      // chunckedTranscript(cc);

      const parsedTranscription = transcription.map((item, index) => {
        return parseInitialTranscript(item.segments, undefined, index);
      });

      // add language code

      // console.log(parsedTranscription.flat(1));

      const closeCaptions = transcription.map((item, index) => {
        return item.segments.map((segment: any) => {
          return {
            ...segment,
            transcription_segment: index,
            proofread: segment.proofread ? segment.proofread : false,
          };
        });
      });

      // setTranscription(
      //   parsedTranscription.flat(1).map((item, index) => {
      //     return {
      //       timestamp_text: item.text,
      //       segment_idx: index,
      //       timestamp_cpl: calculateCpl({ text: item.text }),
      //       timestamp_cpm: calculateCpm({
      //         text: item.text,
      //         endTimeInSec: timestampToSeconds(
      //           item.segments[item.segments.length - 1].timestamp_end,
      //         ),
      //         startTimeInSec: timestampToSeconds(
      //           item.segments[0].timestamp_start,
      //         ),
      //       }),
      //       timestamp_cps: calculateCps({
      //         text: item.text,
      //         endTimeInSec: timestampToSeconds(
      //           item.segments[item.segments.length - 1].timestamp_end,
      //         ),
      //         startTimeInSec: timestampToSeconds(
      //           item.segments[0].timestamp_start,
      //         ),
      //       }),
      //       timestamp_wpm: calculateWpm({
      //         text: item.text,
      //         endTimeInSec: timestampToSeconds(
      //           item.segments[item.segments.length - 1].timestamp_end,
      //         ),
      //         startTimeInSec: timestampToSeconds(
      //           item.segments[0].timestamp_start,
      //         ),
      //       }),
      //       timestamp_wps: calculateWps({
      //         text: item.text,
      //         endTimeInSec: timestampToSeconds(
      //           item.segments[item.segments.length - 1].timestamp_end,
      //         ),
      //         startTimeInSec: timestampToSeconds(
      //           item.segments[0].timestamp_start,
      //         ),
      //       }),
      //       timestamp_end:
      //         item.segments[item.segments.length - 1].timestamp_end,

      //       timestamp_start: item.segments[0].timestamp_start,

      //       transcription_segment: item.transcription_segment,
      //       segments: item.segments,
      //       language_code: item.language_code,
      //       text: item.text,
      //     };
      //   }),
      // );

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

  // console.log(transcriptDetails);

  useEffect(() => {
    if (
      parsedCloseCaption &&
      parsedCloseCaption.length > 0 &&
      transcriptDetails &&
      transcriptDetails.length > 0
    ) {
      // let segmentCounter = 0;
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

  // console.log({ transcriptDetails });

  // useEffect(() => {
  //   if (closeCaptionDetails && closeCaptionDetails.length > 0) {
  //     // const chunkTimestamps = filterTimestamps(
  //     //   closeCaptionDetails,
  //     //   videoPlayer.videoCurrentTime,
  //     //   120,
  //     // );
  //     // const chunkTranslated = filterTimestamps(
  //     //   showTranslatedCloseCaption,
  //     //   videoPlayer.videoCurrentTime,
  //     //   120,
  //     // );
  //     // const chunkTimestamps = closeCaptionDetails;
  //     // const chunkTranslated = showTranslatedCloseCaption;
  //     // // console.log({ chunkTimestamps, transcription });
  //     // setChunkTranslatedCloseCaption(
  //     //   chunkTranslated as ITranslatedCloseCaption[],
  //     // );
  //     // setChunkedCloseCaptionDetails(chunkTimestamps as ITranscriptTimestamps[]);
  //   }
  // }, [videoCurrentTime, closeCaptionDetails, showTranslatedCloseCaption]);

  // const [throwError, setThrowError] = useState(true);

  // if (throwError) {
  //   throw new Error('Something went wrong!');
  // }

  return (
    <div>
      {/* <TranslatedTo /> */}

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

/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { persistVideoTranslationIDB } from '@/lib/helpers/localforagehelper';
import {
  removeDuplicateObjectBaseOnTimestamp,
  sortByTimestampStart,
} from '@/lib/helpers/stringHelpers';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import {
  TranscriptData,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { TranscriptionType } from '@/zustand/stores/videoStore';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
// import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { getTranslationService } from '@/lib/utils';
import VideoTranscriptionOutlet from './VideoTranscriptionOutlet';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import { toast } from '@/components/ui/use-toast';

interface Props {
  transcription?: TranscriptionType[];
  // parsedCloseCaption?: ISegments[];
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

const VideoTranscriptionContainer = ({ transcription }: Props) => {
  const [searchParams] = useSearchParams();

  const { socket } = useWebSocket();

  const processId = searchParams.get('processId');
  const translationService = searchParams.get('translationService');
  const target_translation_iso_code = searchParams.get('translationLanguage');
  // const [callSegments, setCallSegments] = useState(false);

  const { setCloseCaptionDetails } = transcribeStore([
    'setCloseCaptionDetails',
  ]);

  const {
    setShowTranslatedData,
    parsedTranslatedParagraphs,
    isWordCountMatch,
  } = useTranslatedStore([
    'showTranslatedCloseCaption',
    'setShowTranslatedData',
    'parsedTranslatedParagraphs',
    'isWordCountMatch',
  ]);

  const { setTranscriptByParagraphs, transcriptionAndSegments } =
    transcriptionStore([
      'setTranscriptByParagraphs',
      'transcriptionAndSegments',
    ]);

  const { translatedSentencesDetails, setTranslatedSentencesDetails } =
    useIdiomsStore([
      'translatedSentencesDetails',
      'setTranslatedSentencesDetails',
    ]);

  // const { getInfiniteSegmentsUpdatedTimestamp } = syncTranscript();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  // const { data: segmentsUpdatedTimestamp } =
  //   getInfiniteSegmentsUpdatedTimestamp({
  //     payload: {
  //       process_id: processId || '',
  //       target_translation_iso_code: target_translation_iso_code || '',
  //       model_used: isWordCountMatch
  //         ? TRANSLATION_SERVICE.O1MINI
  //         : TRANSLATION_SERVICE.GPT4O,
  //       skip: 0,
  //       limit: 10,
  //     },
  //     enable:
  //       showTranslatedData && showTranslatedData.length > 0 && callSegments,
  //   });

  useEffect(() => {
    resetReactVirtualized();

    if (transcriptionAndSegments) {
      const transcformedTranscription = transcriptionAndSegments.map((item) => {
        return {
          _id: item._id || '',
          version: 0,
          timestamp_end: item.timestamp_end || '',
          timestamp_start: item.timestamp_start || '',
          // timestamp_end: item.segments.at(-1)?.timestamp_end || '',
          // timestamp_start: item.segments[0].timestamp_start,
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

      const uniqueExtractSegments =
        removeDuplicateObjectBaseOnTimestamp(extractSegments);

      setCloseCaptionDetails(uniqueExtractSegments);

      const extractedTranscriptByParagraphs =
        removeDuplicateObjectBaseOnTimestamp(transcriptByParagraphs);

      setTranscriptByParagraphs(extractedTranscriptByParagraphs);
    }
  }, [transcription, transcriptionAndSegments]);

  // translated version
  useEffect(() => {
    resetReactVirtualized();
    if (parsedTranslatedParagraphs && parsedTranslatedParagraphs.length > 0) {
      const reformedTranscription: TranscriptData[] =
        parsedTranslatedParagraphs.map((item) => {
          return {
            _id: item.paragraph_id,
            index_item: item.paragraph_idx,
            segments: item.segments,
            timestamp_cpl: 0,
            timestamp_cpm: 0,
            timestamp_cps: 0,
            timestamp_start: item.segments?.[0]?.timestamp_start || '',
            timestamp_end: item.segments.at(-1)?.timestamp_end || '',
            timestamp_text: item.segments
              .map((segment) => segment.timestamp_text)
              .join(' '),
            timestamp_wpm: 0,
            timestamp_wps: 0,
            transcription_segment: 0,
          };
        });

      const uniqueTranscription = removeDuplicateObjectBaseOnTimestamp(
        reformedTranscription,
      );

      const sortedTranscription = sortByTimestampStart(uniqueTranscription);

      setShowTranslatedData(sortedTranscription);

      //     _id: string;
      // sentence_id?: string;
      // idioms?: z.infer<typeof TranscribeTimestampIdiom>[];
      // timestamp_start: string;
      // timestamp_end: string;
      // version: number;
      // // segments: TranscribeSegment[];
      // timestamp_text?: string;
      // sentence: string;
      // sentence_idx: number;
      // words: TranscribeWord[];

      const sentences = parsedTranslatedParagraphs.flatMap((item) => {
        return (
          item.sentences?.map((sentence) => {
            return {
              _id: sentence._id,
              timestamp_start: sentence.timestamp_start,
              timestamp_end: sentence.timestamp_end,
              sentence: sentence.timestamp_text,
              sentence_idx: sentence.segment_idx,
              words: sentence.words || [],
            };
          }) || []
        );
      });

      const uniqueSentences = removeDuplicateObjectBaseOnTimestamp(sentences);

      const sortedSentences = sortByTimestampStart(uniqueSentences);

      setTranslatedSentencesDetails(sortedSentences);
    }
  }, [parsedTranslatedParagraphs]);

  // useEffect(() => {
  //   if (showTranslatedData && showTranslatedData.length > 0) {
  //     const reformedCloseCaptions = showTranslatedData.flatMap((item) => {
  //       return item.segments.map((segment) => {
  //         return {
  //           _id: segment._id,
  //           // segment_idx: segment.segment_idx,
  //           // timestamp_cpl: calculateCpl({ text: segment.timestamp_text }),
  //           // timestamp_cpm: calculateCpm({
  //           //   text: segment.timestamp_text,
  //           //   endTimeInSec: timestampToSeconds(segment.timestamp_end),
  //           //   startTimeInSec: timestampToSeconds(segment.timestamp_start),
  //           // }),
  //           // timestamp_wpm: calculateWpm({
  //           //   text: segment.timestamp_text,
  //           //   endTimeInSec: timestampToSeconds(segment.timestamp_end),
  //           //   startTimeInSec: timestampToSeconds(segment.timestamp_start),
  //           // }),
  //           // timestamp_cps: calculateCps({
  //           //   text: segment.timestamp_text,
  //           //   endTimeInSec: timestampToSeconds(segment.timestamp_end),
  //           //   startTimeInSec: timestampToSeconds(segment.timestamp_start),
  //           // }),
  //           // timestamp_wps: calculateWps({
  //           //   text: segment.timestamp_text,
  //           //   endTimeInSec: timestampToSeconds(segment.timestamp_end),
  //           //   startTimeInSec: timestampToSeconds(segment.timestamp_start),
  //           // }),
  //           timestamp_end: segment.timestamp_end,
  //           timestamp_start: segment.timestamp_start,
  //           timestamp_text: segment.timestamp_text,
  //           words:
  //             segment?.words?.map((word) => ({
  //               // _id: word._id,
  //               // timestamp_text: word.timestamp_text,
  //               // timestamp_start: word.timestamp_start,
  //               // timestamp_end: word.timestamp_end,
  //               // process_id: word.process_id || '',
  //               // target_translation_iso_code:
  //               //   word.target_translation_iso_code || '',
  //               // model_used: word.model_used || '',
  //               _id: word._id,
  //               timestamp_start: word.timestamp_start || '',
  //               timestamp_end: word.timestamp_end || '',
  //               timestamp_text: word.timestamp_text || '',
  //             })) || [],
  //         };
  //       });
  //     });

  //     const sortedCloseCaptions = sortByTimestampStart(reformedCloseCaptions);

  //     const uniqueCloseCaptions =
  //       removeDuplicateObjectBaseOnTimestamp(sortedCloseCaptions);

  //     setShowTranslatedCloseCaption(uniqueCloseCaptions);
  //   }
  // }, [showTranslatedData]);

  useEffect(() => {
    if (
      processId &&
      translatedSentencesDetails &&
      translatedSentencesDetails.length > 0 &&
      target_translation_iso_code
    ) {
      persistVideoTranslationIDB(
        processId,
        `${translationService}-${getTranslationService(isWordCountMatch)}`,
        target_translation_iso_code,
        translatedSentencesDetails,
        'sentence',
      );
    }
  }, [translatedSentencesDetails]);

  useEffect(() => {
    socket.on('Status', (data: any) => {
      const parseData = JSON.parse(data);
      if (
        parseData.hasOwnProperty('status') &&
        parseData.status ===
          'invalid request, please process raw document first'
      ) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: parseData.status || 'Something went wrong in translation',
        });
      }
    });

    return () => {
      socket.off('Status');
    };
  }, []);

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

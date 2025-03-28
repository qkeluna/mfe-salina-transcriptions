// Speaker services
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-plusplus */
/* eslint-disable no-await-in-loop */
import { SALINA } from '@/shared/endpoints/endpoints';
import { useAxios } from '@/hooks/useAxios';
import { TranscriptBySegmentsResponse } from '@/lib/typings/salinaV2/ISalinaTranscribe';

interface WordSegment {
  _id: string;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
  speaker: string;
  version: number;
  confidence?: number;
  word?: string;
  word_segment_idx?: number | undefined;
  is_deleted?: boolean;
}

export interface Speaker {
  speaker: string;
  timestamp_start: string;
  timestamp_end: string;
  segment_idx: number;
  timestamp_text?: string;
  _id: string | undefined;
  words?: WordSegment[];
  currentPage: number;
  lastPage: number;
  version: string | number;
}

// Define the structure of closeCaptionDetails for better type safety
export interface CloseCaptionDetail {
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  speaker: string;
  version: number;
  words: WordSegment[];
  timestamp_text: string;
  segment_idx?: number;
}

interface IUpdateSpeaker {
  process_id: string;
  speaker_updates: {
    segment_id: string;
    new_speaker: string;
  }[];
}

const { GET, PUT } = useAxios();

export type SpeakersPayloadType = {
  process_id: string | undefined;
};

export const updateSpeakerName = async (payload: IUpdateSpeaker) => {
  const response = await PUT({
    url: SALINA.TRANSCRIBE.PUT.UPDATE_SPEAKER,
    data: payload,
  });

  return response.data;
};

// New batched update function with compatible return type
export const updateSpeakerNameInBatches = async (payload: IUpdateSpeaker) => {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  const { process_id, speaker_updates } = payload;
  const BATCH_SIZE = 100;

  // Split speaker_updates into batches of BATCH_SIZE
  const batches = [];
  for (let i = 0; i < speaker_updates.length; i += BATCH_SIZE) {
    batches.push(speaker_updates.slice(i, i + BATCH_SIZE));
  }

  console.log(
    `Processing ${speaker_updates.length} updates in ${batches.length} batches`,
  );

  // If no updates, return empty success response
  if (batches.length === 0) {
    return { success: true, message: 'No updates to process' };
  }

  // Process each batch sequentially to avoid overwhelming the server
  let lastResponse = null;
  for (let i = 0; i < batches.length; i++) {
    const batchPayload = {
      process_id,
      speaker_updates: batches[i],
    };

    try {
      // Show progress in console
      console.log(
        `Processing batch ${i + 1}/${batches.length} (${batches[i].length} updates)`,
      );

      const response = await PUT({
        url: SALINA.TRANSCRIBE.PUT.UPDATE_SPEAKER,
        data: batchPayload,
      });

      // Store the last response to return
      lastResponse = response;
    } catch (error) {
      console.error(`Error in batch ${i + 1}:`, error);
      throw error; // Re-throw to let caller handle the error
    }
  }

  // Return the last response to maintain the same structure
  return lastResponse!.data;
};

// New function that uses closeCaptionDetails instead of API calls
export const getSpeakersFromCloseCaptions = (
  closeCaptionDetails: CloseCaptionDetail[],
) => {
  try {
    if (!closeCaptionDetails || closeCaptionDetails.length === 0) {
      return [];
    }

    // Create a mapping of unique original speakers
    const speakerMap = new Map();

    closeCaptionDetails.forEach((segment) => {
      // This ensures we keep track of the original speaker names for proper grouping
      const speakerName = segment.speaker || 'etc';

      // We want to preserve any original speaker designations
      if (!speakerMap.has(speakerName)) {
        speakerMap.set(speakerName, true);
      }
    });

    const speakers = closeCaptionDetails.map((segment, index) => ({
      speaker: segment?.speaker || 'etc',
      timestamp_start: segment?.timestamp_start || '',
      timestamp_end: segment?.timestamp_end || '',
      timestamp_text: String(segment?.timestamp_text || ''),
      version: typeof segment?.version === 'number' ? segment.version : 1,
      _id: segment?._id || '',
      segment_idx:
        segment.segment_idx !== undefined ? segment.segment_idx : index,
      words:
        segment?.words?.map((word) => ({
          _id: word._id || '',
          speaker: word.speaker || segment?.speaker || 'etc',
          version: typeof word.version === 'number' ? word.version : 1,
          word_segment_idx: word.word_segment_idx || 0,
          timestamp_text: word.timestamp_text,
          timestamp_start: word.timestamp_start,
          timestamp_end: word.timestamp_end,
          confidence: word.confidence,
          word: word.word || word.timestamp_text,
        })) || [],
    }));

    return speakers;
  } catch (error) {
    console.error('Error processing closeCaptionDetails:', error);
    return [];
  }
};

// Keep the original function for compatibility, but make it use the local data if provided
export const getSpeakers = async ({
  process_id,
  closeCaptionDetails,
}: {
  process_id: string;
  closeCaptionDetails?: CloseCaptionDetail[];
}) => {
  // If we have closeCaptionDetails, use them directly
  if (closeCaptionDetails && closeCaptionDetails.length > 0) {
    return getSpeakersFromCloseCaptions(closeCaptionDetails);
  }

  // Otherwise, fallback to the original API-based implementation
  try {
    let allSpeakers: Array<{
      speaker: string;
      timestamp_start: string;
      timestamp_end: string;
      timestamp_text: string;
      _id: string;
      segment_idx: number;
      words: WordSegment[];
      version: number;
    }> = [];
    let currentPage = 1;
    let hasMorePages = true;

    while (hasMorePages) {
      const response = await GET<TranscriptBySegmentsResponse>({
        url: SALINA.TRANSCRIBE.GET.TRANSCRIPT_BY_SEGMENTS,
        params: {
          process_id,
          page: currentPage.toString(),
        },
      });

      const speakers = response.data.data.map((segment) => ({
        speaker: segment?.speaker || 'etc',
        timestamp_start: segment?.timestamp_start || '',
        timestamp_end: segment?.timestamp_end || '',
        timestamp_text: String(segment?.timestamp_text || ''),
        version: typeof segment?.version === 'number' ? segment.version : 1,
        _id: segment?._id || '',
        segment_idx:
          segment.segment_idx !== undefined ? segment.segment_idx : -1,
        words:
          segment?.words?.map((word) => ({
            _id: word._id || '',
            speaker: word.speaker || segment?.speaker || 'etc',
            version: typeof word.version === 'number' ? word.version : 1,
            word_segment_idx: word.word_segment_idx || 0,
            timestamp_text: word.timestamp_text,
            timestamp_start: word.timestamp_start,
            timestamp_end: word.timestamp_end,
            confidence: word.confidence,
            word: word.word,
          })) || [],
      }));
      allSpeakers = [...allSpeakers, ...speakers];

      if (
        !response?.data?.meta?.total_pages ||
        currentPage >= response.data.meta.total_pages
      ) {
        hasMorePages = false;
      } else {
        currentPage++;
      }
    }
    return allSpeakers;
  } catch (error) {
    return [];
  }
};

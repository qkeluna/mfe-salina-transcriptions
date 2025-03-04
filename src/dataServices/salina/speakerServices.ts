/* eslint-disable no-plusplus */
/* eslint-disable no-await-in-loop */
import { SALINA } from '@/shared/endpoints/endpoints';
import { useAxios } from '@/hooks/useAxios';
import { ITranscribeSchemaResponseSpeakerSchema } from '@/lib/typings/ISalina';

interface WordSegment {
  word_segment_idx: number;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
}

export interface Speaker {
  speaker: string;
  timestamp_start: string;
  timestamp_end: string;
  segment_idx: number;
  text?: string;
  words?: WordSegment[];
  currentPage: number;
  lastPage: number;
}

const { GET } = useAxios();

export type SpeakersPayloadType = {
  process_id: string | undefined;
};

export const getSpeakers = async ({ process_id }: { process_id: string }) => {
  try {
    let allSpeakers: Array<{
      speaker: string;
      timestamp_start: string;
      timestamp_end: string;
      text: string;
      segment_idx: number;
      words: WordSegment[];
    }> = [];
    let currentPage = 1;
    let hasMorePages = true;

    while (hasMorePages) {
      const response = await GET<ITranscribeSchemaResponseSpeakerSchema>({
        url: SALINA.TRANSCRIBE.SYNCH_TRANSCRIPT,
        params: {
          process_id,
          page: currentPage.toString(),
        },
      });
      console.log('//');
      console.log(currentPage);
      console.log(response.data.meta.pagination.total_number_of_page);
      console.log('//');
      console.log(allSpeakers);
      if (
        !response?.data?.meta?.pagination?.total_number_of_page ||
        currentPage > response.data.meta.pagination.total_number_of_page
      ) {
        hasMorePages = false;
        break;
      }

      const speakers = response.data.data.transcribe_timestamps.map(
        (segment) => ({
          speaker: segment?.speaker || 'Unknown',
          timestamp_start: segment?.timestamp_start || '',
          timestamp_end: segment?.timestamp_end || '',
          text: String(segment?.timestamp_text || ''),
          segment_idx: segment.segment_idx !== null ? segment.segment_idx : -1,
          words:
            segment?.words?.map((word) => ({
              word_segment_idx: word.word_segment_idx,
              timestamp_text: word.timestamp_text,
              timestamp_start: word.timestamp_start,
              timestamp_end: word.timestamp_end,
            })) || [],
        }),
      );
      allSpeakers = [...allSpeakers, ...speakers];
      currentPage++;
    }
    return allSpeakers;
  } catch (error) {
    return [];
  }
};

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
  version: string;
}

interface IUpdateSpeaker {
  process_id: string;
  speaker_updates: [
    {
      segment_id: string;
      new_speaker: string;
    },
  ];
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

// = async (payload: IUpdateSegment) => {

export const getSpeakers = async ({ process_id }: { process_id: string }) => {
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

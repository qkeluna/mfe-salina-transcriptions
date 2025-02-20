/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-restricted-syntax */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  ISyncTranscriptionRequestSchema,
  IUpdateSentenceRequest,
  IUpdateSentenceResponse,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { ISegments, IWordSegments } from '@/zustand/stores/videoStore';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

export interface IUpdateTimestampPayload {
  _id?: string;
  segment_idx: number;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
  proofread?: boolean;
  words?: IWordSegments[];
}

export interface IUpdateTranscriptPayload {
  process_id: string;
  remove_tags?: string[];
  transcribe_timestamps?: IUpdateTimestampPayload[];
}

interface IUpdateTranslationPayload {
  process_id: string;
  language_code: string;
  google_translated_timestamps?: any[];
  gpt_translated_timestamps?: any[];
  sieve_translated_timestamp?: any[];
}

interface IUpdateSentenceTranslationPayload {
  process_id: string;
  timestamp_start: string;
  sentence: string;
  model: string;
  language: string;
  reference: number;
}

interface ITranscriptParagraphsResponse {
  segments: ISegments[];
  text: string;
  transcription_segment: number;
}

type TranscriptParagraphsResponseType = {
  data: ITranscriptParagraphsResponse[];
};

/**
 * Synchronizes transcript operations including fetching and updating transcripts and translations.
 */
const syncTranscript = () => {
  /**
   * Fetches the transcript data based on the provided schema.
   *
   * @param {ISyncTranscriptionRequestSchema} payload - The request payload for fetching the transcript.
   * @returns {Promise<Object>} The transcript data along with pagination information.
   */
  const getTranscript = async (payload: ISyncTranscriptionRequestSchema) => {
    const urlParams = new URLSearchParams();

    for (const [key, value] of Object.entries(payload)) {
      if (Array.isArray(value)) {
        // Handle array (fields) by appending each value as a separate key
        value.forEach((item) => {
          urlParams.append(key, item);
        });
      } else {
        // For non-array fields, append them normally
        urlParams.append(key, value as string);
      }
    }

    const response = await GET({
      url: SALINA.TRANSCRIBE.GET.SYNC_TRANSCRIPTION,
      params: urlParams,
    });

    return {
      ...(response.data as any).data,
      pagination: { ...(response.data as any).meta.pagination },
    };
  };

  const getTranscriptDetails = async (payload: { process_id: string }) => {
    const response = await GET({
      url: SALINA.TRANSCRIBE.GET.SYNC_TRANSCRIPTION,
      params: payload,
    });
    return response.data;
  };

  /**
   * Updates the transcript with the provided payload.
   *
   * @param {IUpdateTranscriptPayload} payload - The request payload for updating the transcript.
   * @returns {Promise<Object>} The response from the update operation.
   */
  const updateTranscript = async (payload: IUpdateTranscriptPayload) => {
    const response = await POST({
      url: SALINA.TRANSCRIBE.POST.SYNC_TRANSCRIPTION,
      data: payload,
    });

    return response;
  };

  /**
   * Updates the translation with the provided payload.
   *
   * @param {IUpdateTranslationPayload} payload - The request payload for updating the translation.
   * @returns {Promise<Object>} The response from the update operation.
   */
  const updateTranslation = async (payload: IUpdateTranslationPayload) => {
    const transformedPayload = transformPayload(payload);

    // const { process_id, language_code, ...rest } = payload;

    const response = await POST({
      url: SALINA.TRANSCRIBE.SYNC.TRANSLATION.UPDATE,
      params: {
        token: transformedPayload,
        // process_id,
        // language_code,
      },

      // data: rest,
    });

    return response;
  };

  /**
   * Updates a specific sentence based on the provided request.
   *
   * @param {IUpdateSentenceRequest} payload - The request payload for updating the sentence.
   * @returns {Promise<Object>} The updated sentence data.
   */
  const updateSentence = async (payload: IUpdateSentenceRequest) => {
    const response = await POST<IUpdateSentenceResponse>({
      url: SALINA.TRANSCRIBE.POST.UPDATE_SENTENCE,
      data: payload,
    });
    return response.data;
  };

  /**
   * Updates a specific sentence based on the provided request.
   *
   * @param {IUpdateSentenceRequest} payload - The request payload for updating the sentence.
   * @returns {Promise<Object>} The updated sentence data.
   */
  const updateSentenceTranslation = async (
    payload: IUpdateSentenceTranslationPayload,
  ) => {
    const response = await POST<IUpdateSentenceResponse>({
      url: SALINA.TRANSCRIBE.POST.UPDATE_SENTENCE_TRANSLATION,
      data: payload,
    });
    return response.data;
  };

  const getTranscriptParagraphs = async (payload: { processId: string }) => {
    const response = await GET<TranscriptParagraphsResponseType>({
      url: SALINA.TRANSCRIBE.GET.TRANSRIPT_PARAGRAPH,
      params: { process_id: payload.processId },
    });

    return response.data;
  };

  const useTranscriptParagraphsQuery = ({
    payload,
    enable,
  }: {
    payload: { processId: string };
    enable: boolean;
  }) => {
    const responseQuery = useQuery<TranscriptParagraphsResponseType, Error>({
      queryKey: ['transcript-paragraphs'],
      queryFn: () => getTranscriptParagraphs(payload),
      enabled: enable,
      // staleTime: Infinity,
    });

    return responseQuery;
  };

  return {
    useTranscriptParagraphsQuery,
    getTranscriptParagraphs,
    updateTranscript,
    updateTranslation,
    getTranscript,
    updateSentence,
    updateSentenceTranslation,
    getTranscriptDetails,
  };
};

export default syncTranscript;

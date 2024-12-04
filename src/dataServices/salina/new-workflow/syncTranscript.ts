import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  ISyncTranscriptionRequestSchema,
  IUpdateSentenceRequest,
  IUpdateSentenceResponse,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { IWordSegments } from '@/zustand/stores/videoStore';

const { GET, POST } = useAxios();

interface IUpdateTimestampPayload {
  _id?: string;
  segment_idx: number;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
  proofread?: boolean;
  words?: IWordSegments[];
}

interface IUpdateTranscriptPayload {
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
    const transformedPayload = transformPayload(payload);

    const response = await GET({
      url: SALINA.NEW_WORKFLOW.SYNC_TRANSCRIPTION,
      params: {
        token: transformedPayload,
      },
    });

    return {
      ...(response.data as any).data,
      pagination: { ...(response.data as any).meta.pagination },
    };
  };

  /**
   * Updates the transcript with the provided payload.
   *
   * @param {IUpdateTranscriptPayload} payload - The request payload for updating the transcript.
   * @returns {Promise<Object>} The response from the update operation.
   */
  const updateTranscript = async (payload: IUpdateTranscriptPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.SYNC.UPDATE,
      data: {
        token: transformedPayload,
      },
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

    const response = await POST({
      url: SALINA.TRANSCRIBE.SYNC.TRANSLATION.UPDATE,
      params: {
        token: transformedPayload,
      },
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
    const transformedPayload = transformPayload(payload);
    const response = await POST<IUpdateSentenceResponse>({
      url: SALINA.TRANSCRIPT.POST.UPDATE_SENTENCE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    updateTranscript,
    updateTranslation,
    getTranscript,
    updateSentence,
  };
};

export default syncTranscript;

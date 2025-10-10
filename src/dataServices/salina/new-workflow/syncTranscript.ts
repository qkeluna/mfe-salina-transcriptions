/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-restricted-syntax */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  ISyncTranscriptionRequestSchema,
  IUpdateSentenceRequest,
  IUpdateSentenceResponse,
} from '@/lib/typings/ISalina';
import {
  ChangeLanguagePayload,
  GetSegmentsUpdatedTimestampResponse,
  IEditMissingTranscriptPayload,
  IEditMissingTranscriptResponse,
  IMissingTranscriptResponse,
  IReprocessTranscriptPayload,
  IVADAnalysisResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { SALINA } from '@/shared/endpoints/endpoints';
import { ISegments, IWordSegments } from '@/zustand/stores/videoStore';
import { useInfiniteQuery, useMutation, useQuery } from 'react-query';

const { GET, POST, PUT } = useAxios();

export interface IUpdateTimestampPayload {
  _id?: string;
  segment_idx: number;
  speaker?: string;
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
  success: boolean;
  server_response: string;
  data: ITranscriptParagraphsResponse[];
  metadata: {
    from_: null;
    limit: 10;
    page: 1;
    to: null;
    total: 13;
    total_pages: 2;
  };
};

interface IFindAndReplaceAllOriginalPayload {
  process_id: string;
  find: string;
  replace_with: string;
}

interface IFindAndReplaceSinglePayload {
  word_id: string;
  replace_with: string;
}

interface IFindAndReplaceAllTranslatedPayload {
  process_id: string;
  target_translation_iso_code: string;
  model_used: string;
  find: {
    word_id: string;
    word_text: string;
  }[];
  replace: string;
}

interface IGetSegmentsUpdatedTimestampPayload {
  process_id: string;
  target_translation_iso_code?: string;
  model_used?: string;
  skip?: number;
  limit?: number;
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
      },

      // data: payload,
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

  type Payload = { processId: string; skip?: number; limit?: number };

  const getTranscriptParagraphs = async (payload: Payload) => {
    const response = await GET<TranscriptParagraphsResponseType>({
      url: SALINA.TRANSCRIBE.GET.TRANSRIPT_PARAGRAPH,
      params: { process_id: payload.processId, skip: payload.skip },
    });

    return response.data;
  };

  const useTranscriptParagraphsQuery = ({
    payload,
    enable,
  }: {
    payload: Payload;
    enable: boolean;
  }) => {
    const responseQuery = useQuery<TranscriptParagraphsResponseType, Error>({
      queryKey: ['transcript-paragraphs', payload.skip],
      queryFn: () => getTranscriptParagraphs(payload),
      enabled: enable,
      // staleTime: Infinity,
    });

    return responseQuery;
  };

  const getInfiniteTranscripts = ({
    payload,
    enable,
  }: {
    payload: Payload;
    enable: boolean;
  }) => {
    const responseQuery = useInfiniteQuery({
      queryKey: ['transcript-paragraphs', payload.skip],
      queryFn: async ({ pageParam }) => {
        const pagePayload: Payload = {
          ...payload,
          skip: pageParam || payload.skip,
        };

        const response = await getTranscriptParagraphs(pagePayload);
        return response;
      },

      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.metadata.page || 0) + 1;
        return nextPage <= lastPage.metadata.total_pages ? nextPage : null;
      },

      keepPreviousData: true,
      enabled: enable,
      staleTime: Infinity,
      retry: 0,
    });

    return responseQuery;
  };

  const getSegmentsUpdatedTimestamp = async (
    payload: IGetSegmentsUpdatedTimestampPayload,
  ) => {
    const response = await GET<GetSegmentsUpdatedTimestampResponse>({
      url: SALINA.TRANSCRIBE.TRANSLATE.GET_TRANSLATED_SEGMENT_TIMESTAMPS,
      params: payload,
    });

    return response.data;
  };

  const getInfiniteSegmentsUpdatedTimestamp = ({
    payload,
    enable,
  }: {
    payload: IGetSegmentsUpdatedTimestampPayload;
    enable: boolean;
  }) => {
    const responseQuery = useInfiniteQuery({
      queryKey: ['segments-updated-timestamp', payload.skip],
      queryFn: async ({ pageParam }) => {
        const pagePayload: IGetSegmentsUpdatedTimestampPayload = {
          ...payload,
          skip: pageParam || payload.skip,
        };

        const response = await getSegmentsUpdatedTimestamp(pagePayload);
        return response;
      },

      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.metadata.skip || 0) + 1;
        return nextPage <= lastPage.metadata.total ? nextPage : null;
      },

      enabled: enable,
      staleTime: Infinity,
      retry: 0,
    });

    return responseQuery;
  };

  // New Workflow for Find and Replace All Original
  const findAndReplaceAllOriginal = async (
    payload: IFindAndReplaceAllOriginalPayload,
  ) => {
    const response = await PUT({
      url: SALINA.TRANSCRIBE.PUT.FIND_AND_REPLACE_ALL_ORIGINAL,
      data: payload,
    });

    return response;
  };

  // New Workflow for Find and Replace Single
  const findAndReplaceSingle = async (
    payload: IFindAndReplaceSinglePayload,
  ) => {
    const response = await PUT({
      url: SALINA.TRANSCRIBE.PUT.FIND_AND_REPLACE_ORIGINAL,
      data: payload,
    });

    return response;
  };

  // New Workflow for Find and Replace All Translated
  const findAndReplaceAllTranslated = async (
    payload: IFindAndReplaceAllTranslatedPayload,
  ) => {
    const response = await PUT({
      url: SALINA.TRANSCRIBE.PUT.FIND_AND_REPLACE_ALL_TRANSLATED,
      data: payload,
    });

    return response;
  };

  const proofreadSegment = async (payload: {
    process_id: string;
    proofread_updates: {
      segment_id: string;
      proofread: boolean;
    }[];
  }) => {
    const response = await PUT({
      url: SALINA.TRANSCRIBE.SYNC.PROOFREAD_SEGMENT,
      data: payload,
    });
    return response;
  };

  // New Workflow for VAD Analysis and Missing Transcripts
  const getMissingTranscript = async (payload: { process_id: string }) => {
    const response = await GET<IMissingTranscriptResponse>({
      url: SALINA.TRANSCRIBE.GET.MISSING_TRANSCRIPT,
      params: payload,
    });
    return response.data;
  };

  const editMissingTranscript = async (
    payload: IEditMissingTranscriptPayload,
  ): Promise<IEditMissingTranscriptResponse> => {
    const response = await POST<IEditMissingTranscriptResponse>({
      url: SALINA.TRANSCRIBE.POST.EDIT_MISSING_TRANSCRIPT,
      data: payload,
    });

    return response.data;
  };

  const editMissingTranscriptMutation = () => {
    const mutate = useMutation<
      IEditMissingTranscriptResponse,
      Error,
      IEditMissingTranscriptPayload
    >({
      mutationFn: editMissingTranscript,
    });

    return mutate;
  };

  const getVADAnalysis = async ({ process_id }: { process_id: string }) => {
    const response = await GET<IVADAnalysisResponse>({
      url: SALINA.VAD.ANALYSIS,
      params: {
        process_id,
      },
    });
    return response.data;
  };

  const reprocessTranscript = async (payload: IReprocessTranscriptPayload) => {
    const response = await POST({
      url: SALINA.VAD.REPROCESS_TRANSCRIPT,
      params: payload,
    });
    return response.data;
  };

  const changeLanguage = async (payload: ChangeLanguagePayload) => {
    const response = await POST({
      url: SALINA.VAD.CHANGE_LANGUAGE,
      data: payload,
    });
    return response.data;
  };

  return {
    getInfiniteTranscripts,
    useTranscriptParagraphsQuery,
    getTranscriptParagraphs,
    updateTranscript,
    updateTranslation,
    getTranscript,
    updateSentence,
    updateSentenceTranslation,
    getTranscriptDetails,
    findAndReplaceAllOriginal,
    findAndReplaceSingle,
    findAndReplaceAllTranslated,
    proofreadSegment,
    getInfiniteSegmentsUpdatedTimestamp,
    getMissingTranscript,
    getVADAnalysis,
    reprocessTranscript,
    editMissingTranscript,
    editMissingTranscriptMutation,
    changeLanguage,
  };
};

export default syncTranscript;

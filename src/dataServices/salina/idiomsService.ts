import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  ICommonServerResponseSchema,
  ITranscribedIdiomsResponse,
} from '@/lib/typings/ISalina';
import { TranscriptBySentencesResponse } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { NEW_WORKFLOW, SALINA } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useQuery } from 'react-query';

const { GET, POST } = useAxios();

type SentencesPayloadType = {
  process_id: string;
  page?: number;
  limit?: number;
};

export type TranslatedSentencePayloadType = {
  target_translation_iso_code: string;
  translated_by: string;
  origin_translation_iso_code?: string;
  model: string;
  version?: number;
} & SentencesPayloadType;

type TranscriptAnylyzerPayloadType = {
  process_id: string;
  type: 'idiom' | 'sentence';
  language_code?: string;
  model?: string;
};

type GetSentenceProps = {
  url: string;
  process_id: string;
};
type ReprocessSuggestedCorrectionPayload = {
  process_id: string;
  language_code: string;
  model: string;
  sentence_idx: number;
  idiom_idx: number;
};

type SentenceWord = {
  _id: string;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
  speaker?: string;
};

type TranslatedSentence = {
  _id: string;
  process_id: string;
  timestamp_text: string;
  timestamp_end: string;
  timestamp_start: string;
  version: number;
  idioms?: any[];

  words: SentenceWord[];
};

type GetTranslatedSentenceResponse = {
  data: TranslatedSentence[];
  metadata: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  };
};

/**
 * Provides idiom-related services for fetching and processing sentences.
 */
export const useIdiomServices = () => {
  /**
   * Fetches sentences based on the provided payload.
   * @param {SentencesPayloadType} payload - The payload containing parameters for fetching sentences.
   * @returns {Promise<ITranscribedIdiomsResponse>} The response data containing transcribed idioms.
   */
  const getSentence = async (payload: SentencesPayloadType) => {
    const response = await GET<ITranscribedIdiomsResponse>({
      url: SALINA.TRANSCRIBE.GET.GET_SENTENCES,
      params: payload,
    });

    return response.data;
  };

  /**
   * Retrieves a query for fetching sentences with React Query.
   * @param {Object} options - The options for the query.
   * @param {SentencesPayloadType} options.payload - The payload for fetching sentences.
   * @param {boolean} [options.enabled] - Determines if the query should be enabled.
   * @param {number|false} [options.refetchInterval] - The interval for refetching the query.
   * @param {any[]} [options.queryKey] - The query key for React Query.
   * @returns {QueryResult<any, Error>} The query result for fetching sentences.
   */
  const getSentenceQuery = ({
    payload,
    enabled,
    refetchInterval,
    queryKey = ['idiom_sentence'],
  }: {
    payload: SentencesPayloadType;
    enabled?: boolean;
    refetchInterval?: number | false;
    queryKey?: any[];
  }) => {
    return useQuery({
      queryKey,
      queryFn: () => getSentence(payload),
      enabled,
      refetchInterval,
      retry: 0,
      keepPreviousData: true,
    });
  };

  /**
   * Retrieves query data for fetching sentences with React Query.
   * @param {Object} options - The options for the query.
   * @param {SentencesPayloadType} options.payload - The payload for fetching sentences.
   * @param {boolean} [options.enabled] - Determines if the query should be enabled.
   * @param {number|false} [options.refetchInterval] - The interval for refetching the query.
   * @param {any[]} [options.queryKey] - The query key for React Query.
   * @returns {Object} The response data, loading state, refetch function, and error.
   */
  const getSentenceQueryData = ({
    payload,
    enabled,
    refetchInterval,
    queryKey = ['idiom_sentence'],
  }: {
    payload: SentencesPayloadType;
    enabled?: boolean;
    refetchInterval?: number | false;
    queryKey?: any[];
  }) => {
    const { data, isLoading, refetch, error } = useQuery({
      queryKey,
      queryFn: () => getSentence(payload),
      enabled,
      refetchInterval,
      retry: 0,
      keepPreviousData: true,
    });

    return {
      response: data,
      isLoading,
      refetch,
      error,
    };
  };

  const getInfiniteSentences = ({
    payload,
  }: {
    payload: SentencesPayloadType;
  }) => {
    const responseInfiniteQuery = useInfiniteQuery({
      queryKey: ['transcript-sentences', payload.page],
      queryFn: async ({ pageParam }) => {
        const pagePayload = {
          ...payload,
          page: pageParam || payload.page,
        };

        const response = await getSentence(pagePayload);
        return response;
      },

      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.metadata.current_page || 0) + 1;
        return nextPage <= lastPage.metadata.total_pages ? nextPage : null;
      },

      keepPreviousData: true,
      enabled: true,
      staleTime: Infinity,
      retry: 0,
    });

    return responseInfiniteQuery;
  };

  /**
   * Analyzes the transcript based on the provided payload.
   * @param {TranscriptAnylyzerPayloadType} payload - The payload containing parameters for transcript analysis.
   * @returns {Promise<ICommonServerResponseSchema>} The response data from the transcript analysis.
   */
  const transcriptAnalyzer = async (payload: TranscriptAnylyzerPayloadType) => {
    const response = await POST<ICommonServerResponseSchema>({
      url: SALINA.TRANSCRIBE.POST.TRANSCRIPT_ANALYZER,
      data: payload,
    });

    return response.data;
  };

  /**
   * Reprocesses suggested corrections based on the provided payload.
   * @param {ReprocessSuggestedCorrectionPayload} payload - The payload containing parameters for reprocessing.
   * @returns {Promise<ICommonServerResponseSchema>} The response data from the reprocessing.
   */
  const reprocessSuggestedCorrection = async (
    payload: ReprocessSuggestedCorrectionPayload,
  ) => {
    const parsedToken = transformPayload(payload);

    const response = await POST<ICommonServerResponseSchema>({
      url: SALINA.TRANSCRIPT.POST.REPROCESS_SUGGETED_CORRECTION,
      data: {
        token: parsedToken,
      },
    });

    return response.data;
  };

  /**
   * Generates a sentence based on the provided payload.
   * @param {GetSentenceProps} payload - The payload containing parameters for sentence generation.
   * @returns {Promise<ICommonServerResponseSchema>} The response data from the sentence generation.
   */
  const generateSentence = async (payload: GetSentenceProps) => {
    const parsedToken = transformPayload(payload);

    const response = await POST<ICommonServerResponseSchema>({
      url: NEW_WORKFLOW.push,
      data: {
        token: parsedToken,
      },
    });

    return response.data;
  };

  /**
   * Fetches the translated sentence based on the provided payload.
   * @param {TranslatedSentencePayloadType} payload - The payload containing parameters for fetching the translated sentence.
   * @returns {Promise<ITranscribedIdiomsResponse>} The response data containing the translated sentence.
   */
  const getTranslatedSentence = async (
    payload: TranslatedSentencePayloadType,
  ) => {
    //   const response = await GET<ITranscribedIdiomsResponse>({
    //     url: SALINA.TRANSCRIBE.GET.TRANSLATED_SENTENCE,
    //     params: payload,
    //   });

    //   return response.data;
    // };
    const response = await GET<GetTranslatedSentenceResponse>({
      url: SALINA.TRANSCRIBE.TRANSLATE.GET_TRANSLATED_SENTENCE,
      params: payload,
    });

    return response.data;
  };

  const getSentences = async (payload: SentencesPayloadType) => {
    const response = await GET<TranscriptBySentencesResponse>({
      url: SALINA.TRANSCRIBE.GET.TRANSCRIPT_BY_SENTENCES,
      params: payload,
    });

    return response.data;
  };

  const getInfiniteSentences1 = ({
    payload,
    enabled,
  }: {
    payload: SentencesPayloadType;
    enabled?: boolean;
  }) => {
    const responseInfiniteQuery = useInfiniteQuery({
      queryKey: ['transcript-sentences-v1', payload.page],
      queryFn: async ({ pageParam }) => {
        const pagePayload = {
          ...payload,
          page: pageParam || payload.page,
        };

        const response = await getSentences(pagePayload);
        return response;
      },

      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.meta.page || 0) + 1;
        return nextPage <= lastPage.meta.total_pages ? nextPage : null;
      },

      keepPreviousData: true,
      enabled,
      staleTime: Infinity,
      retry: 0,
    });

    return responseInfiniteQuery;
  };

  return {
    getInfiniteSentences1,
    getInfiniteSentences,
    reprocessSuggestedCorrection,
    getSentenceQueryData,
    getTranslatedSentence,
    generateSentence,
    getSentence,
    getSentenceQuery,
    transcriptAnalyzer,
  };
};

import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IDocumentsTranslateRequest,
  IPaginatedTranslateDocsRequest,
  IPaginatedTranslateDocsResponse,
  ITranslateProgressResponse,
  // IDocumentsTranslateMDRequest,
  // ITranslateProgressResponse,
  IUpdateTranslatedDocsRequest,
} from '@/lib/typings/IDocumentsTranslate';
import { TranscriptBySentencesResponse } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import {
  TranslatedParagraphApiResponse,
  TranslatedParagraphByIdApiResponse,
  TranslatedSegmentsResponse,
} from '@/lib/typings/salinaV2/ISalinaTranslated';
import { BEBOT, SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST, PUT } = useAxios();

export type OnDemandTranslatePayloadType = {
  text: string;
  source_lang: string;
  target_lang: string;
  model: string;
};

type OnDemandTranslateResponse = {
  success: boolean;
  message: string;
  data: {
    translated_text: string;
    source_lang: string;
    target_lang: string;
  };
};

type TranslateQueryPayload = {
  transcribe_id: string;
  target_translation_iso_code: string;
  // target_translation_iso_code: string;
  translated_by: string;
  length?: number;
  model_used?: string;
  segment_idx?: number;
};

export interface TranslatedData {
  _id: string;
  original_paragraph_id: string;
  process_id: string;
  target_translation_iso_code: string;
  model_used: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  segments?: Segment[];
  words?: Word[];
}

export interface Segment {
  _id: string;
  process_id: string;
  target_translation_iso_code: string;
  model_used: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  words: Word[];
}

export interface Word {
  _id: string;
  process_id: string;
  target_translation_iso_code: string;
  timestamp_text: string;
  model_used: string;
  timestamp_start: string;
  timestamp_end: string;
}

type TranslateParagrapResponse = {
  data: TranslatedData[];
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  };
};

/**
 * Provides translation-related queries and functions.
 */
export const useTranslateQuery = () => {
  /**
   * Transforms the payload and retrieves user translation data.
   * @param {any} payload - The payload containing translation data.
   * @returns {Promise<any>} The translation response data.
   */
  const getUserTranslate = async (payload: TranslateQueryPayload) => {
    // const transformedPayload = transformPayload(payload);

    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.GET.VIDEO_TRANSLATION,
      params: payload,
    });

    return response.data;
  };

  const getUserTranslateBySegment = async (payload: TranslateQueryPayload) => {
    // const transformedPayload = transformPayload(payload);
    const newPayload = {
      process_id: payload.transcribe_id,
      target_translation_iso_code: payload.target_translation_iso_code,
      translated_by: payload.translated_by,
      model: payload.model_used,
      ...(typeof payload.segment_idx === 'number' && {
        segments: payload.segment_idx,
      }),
    };

    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.GET.VIDEO_TRANSLATION_SEGMENTS,
      params: newPayload,
    });

    return response.data;
  };

  /**
   * Fetches user translation query using React Query.
   * @param {any} payload - The payload for the translation query.
   * @param {boolean} enabled - Determines if the query should be enabled.
   * @returns {QueryResult<any, Error>} The query result.
   */
  const getUserTranslateQuery = (payload: any, enabled: boolean) => {
    return useQuery<any, Error>(
      ['translate_query', payload],
      () => getUserTranslate(payload),
      { enabled, refetchInterval: 500 },
    );
  };

  /**
   * Sends an on-demand translation request.
   * @param {OnDemandTranslatePayloadType} payload - The payload for on-demand translation.
   * @returns {Promise<OnDemandTranslateResponse>} The on-demand translation response data.
   */
  const getOnDemandTranslate = async (
    payload: OnDemandTranslatePayloadType,
  ) => {
    const response = await POST<OnDemandTranslateResponse>({
      url: SALINA.ON_DEMAND_TRANSLATE,
      data: payload,
    });

    return response.data;
  };

  /**
   * Retrieves the translation progress for documents.
   * @param {IDocumentsTranslateRequest} payload - The payload for document translation progress.
   * @returns {Promise<ITranslateProgressResponse>} The translation progress response data.
   */
  const getTranslateProgress = async (payload: IDocumentsTranslateRequest) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<ITranslateProgressResponse>({
      url: BEBOT.DOCUMENT.CREATE_TRANSLATION,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Retrieves the edit translation progress for documents.
   * @param {IDocumentsTranslateRequest} payload - The payload for document edit translation progress.
   * @returns {Promise<ITranslateProgressResponse>} The edit translation progress response data.
   */
  const getEditTranslateProgress = async (
    payload: IDocumentsTranslateRequest,
  ) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<ITranslateProgressResponse>({
      url: BEBOT.DOCUMENT.EDIT_TRANSLATION,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Retrieves paginated translated documents.
   * @param {IPaginatedTranslateDocsRequest} payload - The payload for paginated translated documents.
   * @returns {Promise<IPaginatedTranslateDocsResponse>} The paginated translated documents response data.
   */
  const getPaginatedTranslateDocs = async (
    payload: IPaginatedTranslateDocsRequest,
  ) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IPaginatedTranslateDocsResponse>({
      url: BEBOT.DOCUMENT.PAGINATED_TRANSLATED,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Updates the translated documents.
   * @param {IUpdateTranslatedDocsRequest} payload - The payload for updating translated documents.
   * @returns {Promise<any>} The response data after updating translated documents.
   */
  const updateTranslatedDocs = async (
    payload: IUpdateTranslatedDocsRequest,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await PUT({
      url: BEBOT.DOCUMENT.EDIT_TRANSLATION,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getUserTranslateParagraph = async (payload: {
    process_id: string;
    language_code: string;
    model_used: string;
    page?: number;
    limit?: number;
    // model_used: string;
  }) => {
    const response = await GET<TranslateParagrapResponse>({
      url: SALINA.TRANSCRIBE.GET.TRANSRIPT_TRANSLATION_PARAGRAPH,
      params: payload,
    });

    return response.data;
  };

  const getTranslatedSegments = async (payload: {
    process_id: string;
    target_translation_iso_code: string;
    model_used: string;
    skip?: number;
    limit?: number;
  }) => {
    const response = await GET<TranslatedSegmentsResponse>({
      url: SALINA.TRANSCRIBE.TRANSLATE.GET_TRANSLATED_SEGMENT,
      params: payload,
    });

    return response.data;
  };

  const getTanslatedParagraph = async (payload: {
    transcribe_id: string;
    target_translation_iso_code: string;
  }) => {
    const response = await GET<TranslatedParagraphApiResponse>({
      url: SALINA.TRANSCRIBE.TRANSLATE.GET_TRANSLATED_PARAGRAPH,
      params: payload,
    });

    return response.data;
  };

  // Fetch paragraph by id
  const getTranslatedParagraphById = async (payload: {
    process_id: string;
    ids: string[];
  }) => {
    const searchParams = new URLSearchParams();

    searchParams.append('process_id', payload.process_id);

    payload.ids.forEach((id) => {
      searchParams.append('ids', id);
    });

    const queryString = searchParams.toString();

    const url = `${SALINA.TRANSCRIBE.TRANSLATE.GET_SINGLE_PARAGRAPH}?${queryString}`;

    const response = await GET<TranslatedParagraphByIdApiResponse>({
      url,
    });

    return response.data;
  };

  // Fetch segment by id
  const getTranslatedSegmentById = async (payload: {
    process_id: string;
    ids: string[];
  }) => {
    const searchParams = new URLSearchParams();

    searchParams.append('process_id', payload.process_id);

    payload.ids.forEach((id) => {
      searchParams.append('ids', id);
    });

    const queryString = searchParams.toString();

    const url = `${SALINA.TRANSCRIBE.TRANSLATE.GET_SINGLE_SEGMENT}?${queryString}`;

    const response = await GET<TranslatedSegmentsResponse>({
      url,
    });

    return response.data;
  };

  // Fetch sentence by id
  const getTranslatedSentenceById = async (payload: {
    process_id: string;
    ids: string[];
  }) => {
    const searchParams = new URLSearchParams();

    searchParams.append('process_id', payload.process_id);

    payload.ids.forEach((id) => {
      searchParams.append('ids', id);
    });

    const queryString = searchParams.toString();

    const url = `${SALINA.TRANSCRIBE.TRANSLATE.GET_SINGLE_SENTENCE}?${queryString}`;

    const response = await GET<TranscriptBySentencesResponse>({
      url,
    });

    return response.data;
  };

  return {
    getTranslatedSegments,
    getTanslatedParagraph,
    getUserTranslateParagraph,
    getUserTranslateQuery,
    getUserTranslate,
    getOnDemandTranslate,
    getTranslateProgress,
    getEditTranslateProgress,
    getPaginatedTranslateDocs,
    updateTranslatedDocs,
    getUserTranslateBySegment,
    getTranslatedParagraphById,
    getTranslatedSegmentById,
    getTranslatedSentenceById,
  };
};

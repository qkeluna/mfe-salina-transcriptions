import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IDocumentsTranslateRequest,
  IDocumentsTranslateResponse,
} from '@/lib/typings/IDocumentsTranslate';
import { BEBOT, SALINA } from '@/shared/endpoints/endpoints';

type TranslatePayload = {
  process_id: string;
  origin_translation_iso_code: string;
  target_translation_iso_code: string;
  translated_by: string;
  is_reprocess: boolean;
  is_match_word_count: boolean;
  model: string;
  to_reprocess: {
    transcript_segment_idx?: number;
    segments?: any[];
  };
};

// type TranslateWordMatchPayload = Omit<TranslatePayload, 'to_reprocess'> & {
//   update_segments: {
//     transcript_segment_idx?: number;
//     segments?: any[];
//   };
// };

type GetTranslationProgressResponse = {
  success: boolean;
  server_response: string;
  data: {
    _id: string;
    status: string;
    progress_percent_whole: number;
    process_id: string;
  };
};

type reprocessTrasnlatePayload = {
  process_id: string;
  translated_by: string;
  paragraph_id?: string;
  origin_translation_iso_code: string;
  target_translation_iso_code: string;
  is_reprocess: boolean;
  is_match_word_count: boolean;
  model: string;
};

const { POST, GET } = useAxios();

/**

 * Handles user translation requests.
 *
 * Transforms the provided payload and sends a request to create a translation.
 *
 * @param {any} payload - The data to be translated.
 * @returns {Promise<any>} The response data from the server.
 */
const userTranslateRequestService = () => {
  const userTranslateRequest = async (payload: TranslatePayload) => {
    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.POST.CREATE_TRANSLATION,
      data: payload,
    });

    return response.data;
  };

  const userTranslateRequestForWordMathchCount = async (
    payload: reprocessTrasnlatePayload,
  ) => {
    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.POST.CREATE_TRANSLATION_WORD_MATCH_COUNT,
      data: payload,
    });

    return response.data;
  };

  /**
   * Handles user document translation requests.
   *
   * Transforms the provided document payload and sends a request to create a document translation.
   *
   * @param {IDocumentsTranslateRequest} payload - The document data to be translated.
   * @returns {Promise<IDocumentsTranslateResponse>} The response data from the server.
   */
  const userTranslateDocsRequest = async (
    payload: IDocumentsTranslateRequest,
  ) => {
    const transformedPayload = transformPayload(payload);
    const response = await POST<IDocumentsTranslateResponse>({
      url: BEBOT.DOCUMENT.CREATE_TRANSLATION,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getTranslationProgress = async (payload: {
    process_id: string;
    target_translation_iso_code: string;
    model_used?: string;
  }) => {
    const response = await GET<GetTranslationProgressResponse>({
      url: SALINA.TRANSCRIBE.GET.TRANSLATION_PROGRESS,
      params: payload,
    });

    return response.data;
  };

  const createVideoTranslation = async (payload: {
    process_id: string;
    translated_by: string;
    origin_translation_iso_code: string;
    target_translation_iso_code: string;
    model: string;
  }) => {
    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.POST.CREATE_VIDEO_TRANSLATION,
      data: payload,
    });

    return response.data;
  };

  const getMergeTranslatedIds = async (payload: {
    process_id: string;
    language: string;
    model_used: string;
    timestamp_start: string;
    timestamp_end: string;
    version: number;
    limit?: number;
  }) => {
    const response = await GET<any>({
      url: SALINA.TRANSLATED_TRANSCRIPT.GET.MERGE_TRANSLATED_IDS,
      params: payload,
    });

    return response.data;
  };

  return {
    createVideoTranslation,
    getTranslationProgress,
    userTranslateRequest,
    userTranslateDocsRequest,
    userTranslateRequestForWordMathchCount,
    getMergeTranslatedIds,
  };
};

export default userTranslateRequestService;

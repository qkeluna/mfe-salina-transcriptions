import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IUpdateSegment } from '@/lib/typings/ISalina';
import { ApplyFosSuggestionResponse } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import {
  AddNewTranslatedSegmentPayload,
  AddTranslatedSegmentResponse,
} from '@/lib/typings/salinaV2/ISalinaTranslated';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useMutation } from 'react-query';

const { POST, DELETE, PUT } = useAxios();

type AddTranslatedSegmentPayload = {
  process_id: string;
  translated_by: string;
  language_code: string;
  timestamp_start: string;
  timestamp_end: string;
  segment_idx: number;
  timestamp_text?: string;
};

type DeleteTranslatedSegmentPayload = {
  process_id: string;
  translated_by: string;
  language_code: string;
  segment_id: string;
};

type UpdateSentencePayload = {
  process_id: string;
  timestamp_start: string;
  sentence: string;
  language: string;
  model: string;
  reference: number;
};
type ApplyAllSuggestedChangePayload = {
  process_id: string;
  translated_by: string;
  target_translation_iso_code: string;
};

/**
 * Provides translation services for managing translated segments.
 */
export const useTranslateService = () => {
  /**
   * Adds a translated segment.
   * @param {AddTranslatedSegmentPayload} payload - The payload containing segment details.
   * @returns {Promise<any>} The response data from the API.
   */
  const addTranslatedSegment = async (payload: AddTranslatedSegmentPayload) => {
    // const transformedPayload = transformPayload(payload);

    // const formData = new FormData();
    // formData.append('token', transformedPayload);

    const response = await POST({
      // url: SALINA.TRANSLATED_TRANSCRIPT.POST.ADD_SEGMENT,
      url: SALINA.TRANSCRIBE.POST.ADD_SEGMENT_TRANSLATION,
      data: payload,
    });

    return response.data;
  };

  const addTranslatedSegmentV2 = async (
    payload: AddNewTranslatedSegmentPayload,
  ) => {
    const response = await POST<AddTranslatedSegmentResponse>({
      url: SALINA.TRANSCRIBE.POST.ADD_SEGMENT_TRANSLATION_V2,
      data: payload,
    });

    return response.data;
  };

  /**
   * Updates a translated segment.
   * @param {IUpdateSegment} payload - The payload containing updated segment details.
   * @returns {Promise<any>} The response data from the API.
   */
  const updateTranslatedSegment = async (payload: IUpdateSegment) => {
    // const transformedPayload = transformPayload(payload);

    // const formData = new FormData();
    // formData.append('token', transformedPayload);

    const response = await PUT({
      url: SALINA.TRANSCRIBE.PUT.UPDATE_TRANSLATION_SEGMENT,

      data: payload,
    });

    return response.data;
  };

  /**
   * Updates a translated sentence.
   * @param {UpdateSentencePayload} payload - The payload containing sentence details.
   * @returns {Promise<any>} The response data from the API.
   */
  const updateTranslatedSetence = async (payload: UpdateSentencePayload) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSLATED_TRANSCRIPT.POST.UPDATE_SENTENCE,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  /**
   * Applies all suggested changes to the translation.
   * @param {ApplyAllSuggestedChangePayload} payload - The payload containing change details.
   * @returns {Promise<any>} The response data from the API.
   */
  const applyAllSuggestedChange = async (
    payload: ApplyAllSuggestedChangePayload,
  ) => {
    const response = await POST<{ message: string }>({
      url: SALINA.TRANSLATED_TRANSCRIPT.POST.APPLY_ALL_SUGGESTED_CHANGE,
      data: payload,
    });

    return response.data;
  };

  const applyFosSuggestion = async (payload: {
    process_id: string;
    sentence_id: string;
    idiom_indices: number[];
    translated_by: string;
    target_translation_iso_code: string;
  }) => {
    const response = await POST<ApplyFosSuggestionResponse>({
      url: SALINA.TRANSLATED_TRANSCRIPT.POST.APPLY_FOS_SUGGESTION,
      data: payload,
    });

    return response.data;
  };

  const applyAllSuggestionsMutationFn = () => {
    const mutate = useMutation({
      mutationFn: applyFosSuggestion,
    });

    return mutate;
  };

  const mergeTranslatedParagraphs = async (payload: {
    process_id: string;
    target_translation_iso_code: string;
    model_used: string;
    paragraph_ids: string[];
    new_paragraph_start: string;
    new_paragraph_end: string;
  }) => {
    const response = await POST({
      url: SALINA.TRANSLATED_TRANSCRIPT.POST.MERGE_PARAGRAPHS,
      data: payload,
    });

    return response.data;
  };

  /**
   * Deletes a translated segment.
   * @param {DeleteTranslatedSegmentPayload} payload - The payload containing segment ID.
   * @returns {Promise<any>} The response data from the API.
   */
  const deleteTranslatedSegment = async (
    payload: DeleteTranslatedSegmentPayload,
  ) => {
    const response = await DELETE({
      url: SALINA.TRANSLATED_TRANSCRIPT.DELETE.SEGMENT_TRANSLATION,
      params: payload,
    });
    return response.data;
  };

  const deleteTranslatedSegmentMutation = () => {
    const mutate = useMutation({
      mutationFn: deleteTranslatedSegment,
    });

    return mutate;
  };

  const createWordTranslation = async (payload: {
    transcribe_id: string;
    translate_by: string;
    language: string;
  }) => {
    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.TRANSLATE.CREATE_WORD_TRANSLATION,
      data: payload,
    });

    return response.data;
  };

  return {
    createWordTranslation,
    applyAllSuggestedChange,
    deleteTranslatedSegmentMutation,
    updateTranslatedSetence,
    deleteTranslatedSegment,
    addTranslatedSegment,
    updateTranslatedSegment,
    applyFosSuggestion,
    mergeTranslatedParagraphs,
    addTranslatedSegmentV2,
    applyAllSuggestionsMutationFn,
  };
};

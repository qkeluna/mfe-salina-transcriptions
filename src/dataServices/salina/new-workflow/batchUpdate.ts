import { toast } from '@/components/ui/use-toast';
import { useAxios } from '@/hooks/useAxios';
import {
  BatchUpdateParagraphPayload,
  BatchUpdateParagraphResponse,
  BatchUpdateSegmentPayload,
  BatchUpdateSegmentResponse,
  BatchUpdateSentencePayload,
  BatchUpdateSentenceResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import {
  BatchUpdateTranslatedParagraphPayload,
  BatchUpdateTranslatedParagraphResponse,
  BatchUpdateTranslatedSegmentPayload,
  BatchUpdateTranslatedSegmentResponse,
  BatchUpdateTranslatedSentencePayload,
  BatchUpdateTranslatedSentenceResponse,
} from '@/lib/typings/salinaV2/ISalinaTranslated';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useMutation } from 'react-query';

const { POST } = useAxios();

const batchUpdate = () => {
  const batchUpdateSegment = async (payload: BatchUpdateSegmentPayload) => {
    const response = await POST<BatchUpdateSegmentResponse>({
      url: SALINA.TRANSCRIBE.SYNC.BATCH_UPDATE_SEGMENT,
      data: payload,
    });

    return response;
  };

  const batchUpdateParagraph = async (
    payload: BatchUpdateParagraphPayload,
  ): Promise<BatchUpdateParagraphResponse> => {
    const response = await POST<BatchUpdateParagraphResponse>({
      url: SALINA.TRANSCRIBE.SYNC.BATCH_UPDATE_PARAGRAPH,
      data: payload,
    });

    return response.data;
  };

  const batchUpdateParagraphMutation = () => {
    const mutate = useMutation<
      BatchUpdateParagraphResponse,
      Error,
      BatchUpdateParagraphPayload
    >({
      mutationFn: batchUpdateParagraph,
      onSuccess: () => {
        toast({
          variant: 'success',
          title: 'Transcript updated successfully',
          duration: 1000,
        });
      },
    });

    return mutate;
  };
  // New Workflow for Batch Update Sentence
  const batchUpdateSentence = async (payload: BatchUpdateSentencePayload) => {
    const response = await POST<BatchUpdateSentenceResponse>({
      url: SALINA.TRANSCRIBE.SYNC.BATCH_UPDATE_SENTENCE,
      data: payload,
    });

    return response;
  };

  const batchUpdateTranslatedParagraph = async (
    payload: BatchUpdateTranslatedParagraphPayload,
  ) => {
    const response = await POST<BatchUpdateTranslatedParagraphResponse>({
      url: SALINA.TRANSCRIBE.TRANSLATE.BATCH_UPDATE_PARAGRAPH_TRANSLATED,
      data: payload,
    });

    return response;
  };

  const batchUpdateTranslatedSegment = async (
    payload: BatchUpdateTranslatedSegmentPayload,
  ) => {
    const response = await POST<BatchUpdateTranslatedSegmentResponse>({
      url: SALINA.TRANSCRIBE.TRANSLATE.BATCH_UPDATE_SEGMENT_TRANSLATED,
      data: payload,
    });

    return response;
  };

  const batchUpdateTranslatedSentence = async (
    payload: BatchUpdateTranslatedSentencePayload,
  ) => {
    const response = await POST<BatchUpdateTranslatedSentenceResponse>({
      url: SALINA.TRANSCRIBE.TRANSLATE.BATCH_UPDATE_SENTENCE_TRANSLATED,
      data: payload,
    });

    return response;
  };

  const updateSegmentTimestamp = async (payload: {
    process_id: string;
    segment_id: string;
    timestamp_start: string;
    timestamp_end: string;
  }) => {
    const response = await POST({
      url: SALINA.TRANSCRIBE.POST.UPDATE_SEGMENT_TIMESTAMP,
      data: payload,
    });
    return response.data;
  };

  return {
    batchUpdateSegment,
    batchUpdateParagraphMutation,
    batchUpdateSentence,
    batchUpdateTranslatedParagraph,
    batchUpdateTranslatedSegment,
    batchUpdateTranslatedSentence,
    updateSegmentTimestamp,
  };
};

export default batchUpdate;

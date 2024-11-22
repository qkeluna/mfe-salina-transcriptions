import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ITranscribeExportRequest } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

/**
 * Provides a service to download transcripts.
 *
 * Downloads a transcript based on the provided export request payload.
 *
 * @param {ITranscribeExportRequest} payload - The request payload containing details for the transcript export.
 * @returns {Promise<Object>} The response data from the transcript download request.
 */
export const useDownloadTranscriptService = () => {
  const downloadTranscript = async (payload: ITranscribeExportRequest) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: payload.target_translation_iso_code
        ? `${SALINA.TRANSCRIBE.EXPORT_TRANSLATION}${payload.type}`
        : `${SALINA.TRANSCRIBE.EXPORT}${payload.type}`,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  return {
    downloadTranscript,
  };
};

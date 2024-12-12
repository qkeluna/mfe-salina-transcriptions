import { useAxios } from '@/hooks/useAxios';
import { ITranscribeExportRequest } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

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
    // const transformedPayload = transformPayload(payload);

    // const formData = new FormData();
    // formData.append('token', transformedPayload);

    const response = await GET({
      url: payload.origin_translation_iso_code
        ? `${SALINA.TRANSCRIBE.GET.DOWNLOAD_TRANSLATED_FILE}`
        : `${SALINA.TRANSCRIBE.GET.DOWNLOAD_FILE}`,

      // url: SALINA.TRANSCRIBE.GET.DOWNLOAD_FILE,
      params: payload,
      // headers: {
      //   'Content-Type': 'multipart/form-data',
      // },
    });

    return response.data;
  };

  return {
    downloadTranscript,
  };
};

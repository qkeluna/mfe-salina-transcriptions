import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export type IGetVttLinkRequestPayload = {
  process_id: string;
  // original_language: string;
  target_language?: string;
  translation_model?: string;
};

/**
 * Retrieves the VTT link for the specified translation request.
 * Transforms the payload and makes a POST request to the VTT link endpoint.
 *
 * @param {IGetVttLinkRequestPayload} payload - The request payload containing process ID, original language, target language, and translation model.
 * @returns {Promise<{ original: string; translated: string }>} The original and translated VTT links.
 */
export const getVttLink = async (payload: IGetVttLinkRequestPayload) => {
  // const transformedPayload = transformPayload(payload);
  const response = await POST<{
    original_vtt_file: string;
    translated_vtt_file: string;
  }>({
    url: SALINA.TRANSCRIBE.GET.VIDEO_SUBTITLE,
    data: payload,
  });

  return response.data;
};

import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IStreamUrlRequest,
  IStreamUrlResponseSchema,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import {
  getVttLink,
  IGetVttLinkRequestPayload,
} from './new-workflow/vttFileService';

const { GET } = useAxios();

/**
 * Provides a service to retrieve file links for a given stream URL request.
 */
const getFileLinksService = () => {
  const { setVttLink } = useTranslatedStore(['setVttLink']);

  /**
   * Retrieves file links by transforming the payload and making a GET request.
   *
   * @param {IStreamUrlRequest} payload - The request payload containing stream URL details.
   * @returns {Promise<IStreamUrlResponseSchema>} The response data containing the file links.
   */
  const getFileLinks = async (payload: IStreamUrlRequest) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IStreamUrlResponseSchema>({
      url: SALINA.TRANSCRIBE.GET_FILE_URL,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Fetches VTT links for captions based on the provided payload.
   * Updates the state with original and translated VTT links.
   *
   * @param {IGetVttLinkRequestPayload} payload - The payload containing parameters for fetching VTT links.
   */
  const handleGetVttLink = async (payload: IGetVttLinkRequestPayload) => {
    try {
      const response = await getVttLink(payload);

      setVttLink({
        original: response.original_vtt_file,
        translated: response.translated_vtt_file || '',
      });
    } catch (error) {
      console.warn(error);
    }
  };

  return {
    getFileLinks,
    handleGetVttLink,
  };
};

export default getFileLinksService;

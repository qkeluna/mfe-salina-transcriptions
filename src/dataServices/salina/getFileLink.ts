import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IStreamUrlRequest,
  IStreamUrlResponseSchema,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

/**
 * Provides a service to retrieve file links for a given stream URL request.
 */
const getFileLinksService = () => {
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

  return {
    getFileLinks,
  };
};

export default getFileLinksService;

import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IStreamUrlResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

/**
 * Retrieves the share file link for a given payload.
 *
 * Transforms the payload and makes a GET request to fetch the share file link.
 *
 * @param {Object} payload - The request payload containing the token.
 * @param {string} payload.token - The token used for authentication.
 * @returns {Promise<IStreamUrlResponseSchema>} The response data containing the share file link.
 */
const getShareFileLinkService = () => {
  const getShareFileLink = async (payload: { token: string }) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IStreamUrlResponseSchema>({
      url: SALINA.TRANSCRIBE.GET_SHARE_FILE_LINK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    getShareFileLink,
  };
};

export default getShareFileLinkService;

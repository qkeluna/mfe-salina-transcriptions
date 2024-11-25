import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IContextClearRequestPayload,
  IContextClearResponsePayload,
} from '@/lib/typings/IBuboyContextClear';
import { BUBOY } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

/**
 * Clears the context by sending a request with the provided payload.
 *
 * @param {IContextClearRequestPayload} [payload] - The request payload to clear the context.
 * @returns {Promise<IContextClearResponsePayload>} - The response data from the clear context request.
 */
export const useContextClearService = () => {
  const clearContext = async (payload?: IContextClearRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('access_token', transformedPayload);
    const response = await POST<IContextClearResponsePayload>({
      url: BUBOY.AGENTS.MESSAGE.UPDATE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    clearContext,
  };
};

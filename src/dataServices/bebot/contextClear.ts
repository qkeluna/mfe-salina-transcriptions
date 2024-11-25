import { useAxios } from '@/hooks/useAxios';
import {
  IContextClearRequestPayload,
  IContextClearResponsePayload,
} from '@/lib/typings/IBebotContextClear';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useLogStore } from '@/zustand/stores/logStore';

const { POST } = useAxios();

/**
 * Clears the context by sending a request to the context cleared endpoint.
 *
 * @param {IContextClearRequestPayload} [payload] - The payload containing context clear request data.
 * @returns {Promise<IContextClearResponsePayload>} The response data from the context clear request.
 */
export const useContextClearService = () => {
  const { logsParameter } = useLogStore();
  const { user } = useAuthStore();
  const clearContext = async (payload?: IContextClearRequestPayload) => {
    const response = await POST<IContextClearResponsePayload>({
      url: BEBOT.UTILS.CONTEXT_CLEARED,
      data: JSON.stringify({
        ...payload,
        timezone: logsParameter?.timezone,
        access_token: user?.token || undefined,
      }),
    });
    return response.data;
  };

  return {
    clearContext,
  };
};

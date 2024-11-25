import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ITranscribeSchemaResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

/**
 * Reprocesses a link by sending a transformed payload to the server.
 *
 * @returns {Object} An object containing the reprocessLink function.
 */
export const useReprocessLink = () => {
  type Payload = {
    process_id: string;
  };

  /**
   * Sends the reprocess request with the given payload.
   *
   * @param {Payload} payload - The payload containing the process ID.
   * @returns {Promise<ITranscribeSchemaResponseSchema>} The response data from the server.
   */
  const reprocessLink = async (payload: Payload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.REPROCESS_LINK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    reprocessLink,
  };
};

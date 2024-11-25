import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

/**
 * Manages transcript tags by providing functions to add and remove tags.
 *
 * @returns {Object} An object containing methods to add and remove transcript tags.
 */
const transcriptTags = () => {
  /**
   * Adds a transcribe tag by sending a POST request with the transformed payload.
   *
   * @param {any} payload - The data to be transformed and sent.
   * @returns {Promise<any>} The response from the POST request.
   */
  const addTranscribeTag = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.TAGS.ADD,
      data: {
        token: transformedPayload,
      },
    });

    return response;
  };

  /**
   * Removes a transcribe tag by sending a POST request with the transformed payload.
   *
   * @param {any} payload - The data to be transformed and sent.
   * @returns {Promise<any>} The response from the POST request.
   */
  const removeTranscribeTag = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.TAGS.REMOVE,
      data: {
        token: transformedPayload,
      },
    });

    return response;
  };

  return {
    addTranscribeTag,
    removeTranscribeTag,
  };
};

export default transcriptTags;

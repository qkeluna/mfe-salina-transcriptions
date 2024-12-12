import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

type TagsPayload = {
  process_id: string;
  tags: string[];
};

type TagsResponse = {
  success: boolean;
  server_response: string;
  message: string;
};

/**
 * Manages transcript tags by providing functions to add and remove tags.
 *
 * @returns {Object} An object containing methods to add and remove transcript tags.
 */
const transcriptTags = () => {
  /**
   * Adds a transcribe tag by sending a POST request with the transformed payload.
   *
   * @param {TagsPayload} payload - The data to be transformed and sent.
   * @returns {Promise<any>} The response from the POST request.
   */
  const addTranscribeTag = async (payload: TagsPayload) => {
    const response = await POST<TagsResponse>({
      url: SALINA.TRANSCRIBE.POST.ADD_TAGS,
      data: payload,
    });

    return response;
  };

  /**
   * Removes a transcribe tag by sending a POST request with the transformed payload.
   *
   * @param {any} payload - The data to be transformed and sent.
   * @returns {Promise<any>} The response from the POST request.
   */
  const removeTranscribeTag = async (payload: TagsPayload) => {
    const response = await POST<TagsResponse>({
      url: SALINA.TRANSCRIBE.POST.REMOVE_TAGS,
      data: payload,
    });

    return response.data;
  };

  return {
    addTranscribeTag,
    removeTranscribeTag,
  };
};

export default transcriptTags;

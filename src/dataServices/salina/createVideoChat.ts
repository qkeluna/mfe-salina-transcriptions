import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export interface CreateChatRoomPayload {
  transcription_id: string;
  file_name?: string;
  file_size?: number;
  extension?: string;
  platform?: 'unified';
  file?: {
    type: string;
    transcription_name: string;
    progress_bar?: string;
    processId?: string;
  };
  chat_room_id?: string;
  to_be_summarized?: boolean;
}

/**
 * Creates a video chat by sending a transformed payload to the server.
 *
 * @param {CreateChatRoomPayload} payload - The payload containing chat room details.
 * @returns {Promise<Object>} The response data from the server.
 */
const useCreateVideoChatService = () => {
  const useCreateVideoChat = async (payload: CreateChatRoomPayload) => {
    // const transformedPayload = transformPayload(payload);

    const response = await POST({
      url: SALINA.CHAT.CREATE_VIDEO_CHAT,
      data: payload,
    });

    return response.data;
  };

  return {
    useCreateVideoChat,
  };
};

export default useCreateVideoChatService;

import { useAxios } from '@/hooks/useAxios';
import {
  ISuggestedRepliesRequestPayload,
  ISuggestedRepliesResponsePayload,
} from '@/lib/typings/ISuggestReply';
import { BEBOT } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();
export const suggestReplyService = () => {
  const generateSuggestedReplies = async (
    payload?: ISuggestedRepliesRequestPayload,
  ) => {
    const response = await POST<ISuggestedRepliesResponsePayload>({
      url: `${BEBOT.UTILS.SUGGESTED_REPLIES}`,
      data: JSON.stringify(payload),
    });
    return response.data;
  };

  return {
    generateSuggestedReplies,
  };
};

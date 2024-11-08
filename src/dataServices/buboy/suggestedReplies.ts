/* eslint-disable @typescript-eslint/naming-convention */
import { useAxios } from '@/hooks/useAxios';
import {
  IFollowUpRequestPayload,
  IFollowUpResponsePayload,
} from '@/lib/typings/IAgentChatThread';
import { BUBOY } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();
export const suggestedReplyService = () => {
  const sendSuggestedReplies = async (payload: IFollowUpRequestPayload) => {
    const {
      message_id,
      content,
      access_token,
      agent_id,
      api_key,
      remaining_tokens,
    } = payload;

    const response = await POST<IFollowUpResponsePayload>({
      url: BUBOY.AGENTS.LLM.SUGGESTED_REPLIES,
      data: {
        message_id,
        content,
        access_token,
        agent_id,
        api_key,
        remaining_tokens,
      },
    });

    return response.data;
  };

  return {
    sendSuggestedReplies,
  };
};

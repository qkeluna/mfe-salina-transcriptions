import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IChatFeedbackRequestPayload,
  IChatFeedbackResponsePayload,
  IChatHistoryRequestPayload,
  IChatHistoryResponsePayload,
  IContinueChatRequestPayload,
  IContinueChatResponsePayload,
  IDeleteChatRequestPayload,
  IDeleteChatResponsePayload,
  ISelectAgentRequestPayload,
  ISelectAgentResponsePayload,
  IShareChatRequestPayload,
  IShareChatResponsePayload,
  ISharedChatRequestPayload,
  ISharedChatResponsePayload,
  IUpdateActivityMetadataRequestPayload,
  IUpdateChatRequestPayload,
} from '@/lib/typings/IBebotChatHistory';
import { IUpdateChatRoomResponsePayload } from '@/lib/typings/IBebotChatroom';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

/**
 * Creates a service for managing chat history operations.
 *
 * @returns {Object} An object containing methods for fetching and managing chat history.
 */
export const chatHistoryService = () => {
  /**
   * Fetches chat history from the server.
   *
   * @param {IChatHistoryRequestPayload} payload - The request payload for fetching chat history.
   * @returns {Promise<IChatHistoryResponsePayload>} The chat history response.
   */
  const getChatHistoryDao = async (payload?: IChatHistoryRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IChatHistoryResponsePayload>({
      url: BEBOT.CHAT.HISTORY,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Retrieves chat history with pagination support.
   *
   * @param {Object} options - Options for fetching chat history.
   * @param {IChatHistoryRequestPayload} options.payload - The request payload.
   * @param {boolean} options.enabled - Flag to enable the query.
   * @param {number} options.retry - Number of retry attempts.
   * @returns {Object} The query result from useInfiniteQuery.
   */
  const getChatHistory = ({
    payload,
    enabled,
    retry,
  }: {
    payload?: IChatHistoryRequestPayload;
    enabled?: boolean;
    retry?: number;
  }) => {
    return useInfiniteQuery<IChatHistoryResponsePayload, Error>(
      ['chat_history', payload],
      async ({ pageParam }: any) => {
        const pagePayload: IChatHistoryRequestPayload = {
          ...(payload as IChatHistoryRequestPayload),
          page: pageParam,
        };
        const response = await getChatHistoryDao(pagePayload);

        return response;
      },
      {
        enabled: enabled && !!payload,
        getNextPageParam: (lastPage: IChatHistoryResponsePayload) => {
          const nextPage = (lastPage?.meta?.pagination?.current_page || 0) + 1;
          return nextPage <= lastPage?.meta?.pagination?.total_pages
            ? nextPage
            : null;
        },
        retry,
        keepPreviousData: false,
        staleTime: Infinity,
      },
    );
  };

  /**
   * Deletes a chat based on the provided payload.
   *
   * @param {IDeleteChatRequestPayload} payload - The request payload for deleting a chat.
   * @returns {Promise<IDeleteChatResponsePayload>} The response after deletion.
   */
  const deleteChat = async (payload: IDeleteChatRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE<IDeleteChatResponsePayload, any>({
      url: BEBOT.CHAT.DELETE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Updates chat information based on the provided payload.
   *
   * @param {IUpdateChatRequestPayload} payload - The request payload for updating a chat.
   * @returns {Promise<IUpdateChatRoomResponsePayload>} The response after updating.
   */
  const updateChat = async (payload: IUpdateChatRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IUpdateChatRoomResponsePayload>({
      url: BEBOT.CHAT.UPDATE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Updates activity metadata for a chat.
   *
   * @param {IUpdateActivityMetadataRequestPayload} payload - The request payload for updating activity metadata.
   * @returns {Promise<IUpdateChatRoomResponsePayload>} The response after updating.
   */
  const updateActivityMetadata = async (
    payload: IUpdateActivityMetadataRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IUpdateChatRoomResponsePayload>({
      url: BEBOT.CHAT.UPDATE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Provides feedback for a chat.
   *
   * @param {IChatFeedbackRequestPayload} payload - The request payload for chat feedback.
   * @returns {Promise<IChatFeedbackResponsePayload>} The response after providing feedback.
   */
  const chatFeedback = async (payload: IChatFeedbackRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IChatFeedbackResponsePayload>({
      url: BEBOT.CHAT.FEEDBACK,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Selects an agent for the chat.
   *
   * @param {ISelectAgentRequestPayload} payload - The request payload for selecting an agent.
   * @returns {Promise<ISelectAgentResponsePayload>} The response after selecting an agent.
   */
  const selectAgent = async (payload: ISelectAgentRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<ISelectAgentResponsePayload>({
      url: BEBOT.CHAT.SELECT_AGENT,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Continues a chat session based on the provided payload.
   *
   * @param {IContinueChatRequestPayload} payload - The request payload for continuing a chat.
   * @returns {Promise<IContinueChatResponsePayload>} The response after continuing the chat.
   */
  const continueChat = async (payload: IContinueChatRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IContinueChatResponsePayload>({
      url: BEBOT.CHAT.SHARE.CONTINUE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Shares a chat based on the provided payload.
   *
   * @param {IShareChatRequestPayload} payload - The request payload for sharing a chat.
   * @returns {Promise<IShareChatResponsePayload>} The response after sharing the chat.
   */
  const shareChat = async (payload: IShareChatRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IShareChatResponsePayload>({
      url: BEBOT.CHAT.SHARE.CREATE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Fetches shared chat history from the server.
   *
   * @param {ISharedChatRequestPayload} payload - The request payload for fetching shared chat history.
   * @returns {Promise<ISharedChatResponsePayload>} The shared chat history response.
   */
  const getSharedChatDao = async (payload: ISharedChatRequestPayload) => {
    const response = await GET<ISharedChatResponsePayload>({
      url: `${BEBOT.CHAT.SHARE.HISTORY}`,
      params: {
        share_id: payload.share_id,
        page: payload.page,
      },
    });
    return response.data;
  };

  /**
   * Retrieves shared chat history with pagination support.
   *
   * @param {Object} options - Options for fetching shared chat history.
   * @param {ISharedChatRequestPayload} options.payload - The request payload.
   * @param {boolean} options.enabled - Flag to enable the query.
   * @param {number} options.retry - Number of retry attempts.
   * @returns {Object} The query result from useInfiniteQuery.
   */
  const getSharedChat = ({
    payload,
    enabled,
    retry,
  }: {
    payload: ISharedChatRequestPayload;
    enabled?: boolean;
    retry?: number;
  }) => {
    return useInfiniteQuery<ISharedChatResponsePayload, Error>(
      ['shared_chat_history', payload],
      async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getSharedChatDao(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: ISharedChatResponsePayload) => {
          const nextPage = (lastPage?.meta?.pagination?.current_page || 0) + 1;
          return nextPage <= lastPage?.meta?.pagination?.total_pages
            ? nextPage
            : null;
        },
        keepPreviousData: false,
        staleTime: Infinity,
        retry,
      },
    );
  };

  type PayloadLearnBot = {
    chat_room_id: string;
    agent_id: string;
  };

  /**
   * Fetches chat history for the learning bot.
   *
   * @param {PayloadLearnBot} payload - The request payload for fetching chat history.
   * @returns {Promise<any>} The chat history response for the learning bot.
   */
  const getChatHistoryLeanBot = async (payload: PayloadLearnBot) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<any>({
      url: BEBOT.CHAT.HISTORY,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    getChatHistoryLeanBot,
    getChatHistory,
    deleteChat,
    updateChat,
    updateActivityMetadata,
    chatFeedback,
    selectAgent,
    shareChat,
    getSharedChat,
    continueChat,
  };
};

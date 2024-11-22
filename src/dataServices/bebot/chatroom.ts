import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAddNotesToChatRequestPayload,
  IAddNotesToChatResponsePayload,
  IChatRoomAutoGenerateResponsePayload,
  IChatRoomRequestPayload,
  IChatRoomResponsePayload,
  IChatroomAutoGenerateRequestPayload,
  ICreateChatRoomRequestPayload,
  ICreateChatRoomResponsePayload,
  IDeleteChatRoomRequestPayload,
  IDeleteChatRoomResponsePayload,
  IUpdateChatRoomRequestPayload,
  IUpdateChatRoomResponsePayload,
} from '@/lib/typings/IBebotChatroom';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

/**
 * Creates a service for managing chatroom operations.
 *
 * @returns {Object} An object containing methods for chatroom management.
 */
export const bebotChatroomService = () => {
  /**
   * Fetches chatroom data from the server.
   *
   * @param {IChatRoomRequestPayload} [payload] - The request payload for fetching chatroom data.
   * @returns {Promise<IChatRoomResponsePayload>} The chatroom response data.
   */
  const getChatRoomDao = async (payload?: IChatRoomRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.ROOMS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Retrieves chatroom data with query support.
   *
   * @param {Object} options - Options for fetching chatroom data.
   * @param {IChatRoomRequestPayload} options.payload - The request payload.
   * @param {boolean} options.enabled - Flag to enable the query.
   * @param {number} [options.retry=3] - Number of retry attempts.
   * @returns {Object} The query result from useQuery.
   */
  const getChatRoom = ({
    payload,
    enabled,
    retry = 3,
  }: {
    payload: IChatRoomRequestPayload;
    enabled: boolean;
    retry?: number;
  }) => {
    return useQuery<IChatRoomResponsePayload, Error>(
      ['chatrooms', payload],
      () => getChatRoomDao(payload),
      { enabled, staleTime: Infinity, retry },
    );
  };

  /**
   * Retrieves chatrooms with pagination support.
   *
   * @param {Object} options - Options for fetching chatrooms.
   * @param {IChatRoomRequestPayload} options.payload - The request payload.
   * @param {boolean} [options.enabled] - Flag to enable the query.
   * @param {string} [options.queryKeyName='infinite_chatrooms'] - The query key name.
   * @param {number} [options.staleTime=Infinity] - The stale time for the query.
   * @returns {Object} The query result from useInfiniteQuery.
   */
  const getInfiniteChatrooms = ({
    payload,
    enabled,
    queryKeyName = 'infinite_chatrooms',
    staleTime = Infinity,
  }: {
    payload: IChatRoomRequestPayload;
    enabled?: boolean;
    queryKeyName?: string;
    staleTime?: number;
  }) => {
    return useInfiniteQuery<IChatRoomResponsePayload, Error>(
      [queryKeyName, payload],
      async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getChatRoomDao(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: IChatRoomResponsePayload) => {
          const nextPage = (lastPage?.meta?.pagination?.current_page || 0) + 1;
          return nextPage <= lastPage?.meta?.pagination?.total_pages
            ? nextPage
            : null;
        },
        keepPreviousData: false,
        staleTime,
      },
    );
  };

  /**
   * Creates a new chatroom.
   *
   * @param {ICreateChatRoomRequestPayload} payload - The request payload for creating a chatroom.
   * @returns {Promise<ICreateChatRoomResponsePayload>} The response data for the created chatroom.
   */
  const createChatRoom = async (payload: ICreateChatRoomRequestPayload) => {
    const formData = new FormData();
    const transformedPayload = transformPayload(payload);

    formData.append('token', transformedPayload);

    const response = await POST<ICreateChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.CREATE,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  /**
   * Updates an existing chatroom.
   *
   * @param {IUpdateChatRoomRequestPayload} payload - The request payload for updating a chatroom.
   * @returns {Promise<IUpdateChatRoomResponsePayload>} The response data for the updated chatroom.
   */
  const updateChatRoom = async (payload: IUpdateChatRoomRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IUpdateChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.UPDATE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Deletes a chatroom.
   *
   * @param {IDeleteChatRoomRequestPayload} payload - The request payload for deleting a chatroom.
   * @returns {Promise<IDeleteChatRoomResponsePayload>} The response data for the deleted chatroom.
   */
  const deleteChatRoom = async (payload: IDeleteChatRoomRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE<IDeleteChatRoomResponsePayload, any>({
      url: BEBOT.CHATROOM.DELETE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Auto-generates a chatroom name.
   *
   * @param {IChatroomAutoGenerateRequestPayload} payload - The request payload for auto-generating a chatroom name.
   * @returns {Promise<IChatRoomAutoGenerateResponsePayload>} The response data for the auto-generated chatroom name.
   */
  const autoGenerateChatroomName = async (
    payload: IChatroomAutoGenerateRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IChatRoomAutoGenerateResponsePayload>({
      url: BEBOT.CHATROOM.AUTO_GENERATE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Adds notes to a chatroom.
   *
   * @param {IAddNotesToChatRequestPayload} payload - The request payload for adding notes to a chatroom.
   * @returns {Promise<IAddNotesToChatResponsePayload>} The response data for the added notes.
   */
  const addNotesToChatroom = async (payload: IAddNotesToChatRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IAddNotesToChatResponsePayload>({
      url: BEBOT.CHATROOM.ADD_REFERENCE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    getChatRoom,
    createChatRoom,
    updateChatRoom,
    getInfiniteChatrooms,
    deleteChatRoom,
    autoGenerateChatroomName,
    addNotesToChatroom,
  };
};

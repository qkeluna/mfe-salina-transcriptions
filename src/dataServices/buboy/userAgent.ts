import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAgentHomepageResponsePayload,
  IAgentHompageRequestPayload,
  IDeleteAgentRequestPayload,
} from '@/lib/typings/IAgentHomepage';
import {
  ICreateAgentRequestPayload,
  ICreateAgentResponsePayload,
} from '@/lib/typings/ICreateAgent';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useChatBotBuilderStore } from '@/zustand/stores/chatBotBuilderStore';
import { useState } from 'react';
import { useInfiniteQuery, useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

/**
 * Manages user agent operations including fetching, creating, updating, and deleting agents.
 */
export const userAgentService = () => {
  const { setIsError } = useChatBotBuilderStore();
  const [shouldRefetch, setShouldRefetch] = useState(true);

  /**
   * Fetches all agents from the API.
   * @param {IAgentHompageRequestPayload} [payload] - The request payload for fetching agents.
   * @returns {Promise<IAgentHomepageResponsePayload>} The response data containing agents information.
   */
  const getAgentsDao = async (payload?: IAgentHompageRequestPayload) => {
    const transformedPayload =
      transformPayload<IAgentHompageRequestPayload>(payload);

    const response = await GET<IAgentHomepageResponsePayload>({
      url: BUBOY.AGENTS.ALL,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Retrieves a single agent using a query.
   * @param {Object} params - The parameters for fetching a single agent.
   * @param {IAgentHompageRequestPayload} params.payload - The request payload for fetching the agent.
   * @param {string} [params.queryKey='single_agent'] - The query key for the request.
   * @param {boolean} [params.enabled] - Flag to enable or disable the query.
   * @returns {Object} The result of the useQuery hook.
   */
  const getSingleAgent = ({
    payload,
    queryKey = 'single_agent',
    enabled,
  }: {
    payload: IAgentHompageRequestPayload;
    queryKey?: string;
    enabled?: boolean;
  }) => {
    return useQuery({
      queryKey: [queryKey],
      queryFn: () => getAgentsDao(payload),
      enabled,
    });
  };

  /**
   * Retrieves agents with pagination support.
   * @param {Object} params - The parameters for fetching agents.
   * @param {IAgentHompageRequestPayload} params.initialPayload - The initial request payload for fetching agents.
   * @param {boolean} [params.enabled] - Flag to enable or disable the query.
   * @param {boolean} [params.refetch] - Flag to control refetching behavior.
   * @param {number} [params.retry] - Number of retry attempts.
   * @returns {Object} The result of the useInfiniteQuery hook.
   */
  const getAgents = ({
    initialPayload,
    enabled,
    refetch,
    retry,
  }: {
    initialPayload: IAgentHompageRequestPayload;
    enabled?: boolean;
    refetch?: boolean;
    retry?: number;
  }) => {
    return useInfiniteQuery<IAgentHomepageResponsePayload, Error>(
      ['agents_user_all', initialPayload],
      async ({ pageParam }) => {
        const payload: IAgentHompageRequestPayload = {
          ...initialPayload,
          page: pageParam,
        };
        const response = await getAgentsDao(payload);
        return response;
      },
      {
        getNextPageParam: (lastPage) => {
          const nextPage = lastPage.meta.pagination.current_page + 1;
          return nextPage <= lastPage.meta.pagination.total_pages
            ? nextPage
            : undefined;
        },
        enabled,
        retry,
        keepPreviousData: false,
        staleTime: Infinity,
        refetchInterval: shouldRefetch && refetch ? 3000 : undefined,
        onError: (error) => {
          if (error.message.includes('404')) {
            setIsError(true);
            setShouldRefetch(false);
          }
          if (error.message.includes('500')) {
            setShouldRefetch(false);
          }
        },
      },
    );
  };

  /**
   * Creates a new agent.
   * @param {ICreateAgentRequestPayload} payload - The request payload for creating an agent.
   * @returns {Promise<ICreateAgentResponsePayload>} The response data for the created agent.
   */
  const createAgent = async (payload: ICreateAgentRequestPayload) => {
    const transformedPayload =
      transformPayload<ICreateAgentRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);
    const response = await POST<ICreateAgentResponsePayload>({
      url: BUBOY.AGENTS.CREATE,
      data: formData,
    });
    return response.data;
  };

  /**
   * Updates an existing agent.
   * @param {Object} payload - The request payload for updating an agent.
   * @param {ICreateAgentRequestPayload} [payload.token] - The token for the agent to be updated.
   * @returns {Promise<ICreateAgentResponsePayload>} The response data for the updated agent.
   */
  const updateAgent = async (payload?: {
    token?: ICreateAgentRequestPayload;
  }) => {
    const transformedPayload = transformPayload<ICreateAgentRequestPayload>(
      payload?.token,
    );

    const formData = new FormData();
    formData.append('token', transformedPayload);
    const response = await POST<ICreateAgentResponsePayload>({
      url: BUBOY.AGENTS.UPDATE,
      data: formData,
    });
    return response.data;
  };

  /**
   * Deletes an agent.
   * @param {IDeleteAgentRequestPayload} payload - The request payload for deleting an agent.
   * @returns {Promise<any>} The response data for the deleted agent.
   */
  const deleteAgent = async (payload: IDeleteAgentRequestPayload) => {
    const transformedPayload =
      transformPayload<IDeleteAgentRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);
    const response = await DELETE({
      url: BUBOY.AGENTS.DELETE,
      data: formData,
    });
    return response.data;
  };

  return {
    getSingleAgent,
    getAgentsDao,
    getAgents,
    createAgent,
    updateAgent,
    deleteAgent,
  };
};

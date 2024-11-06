import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IMakeWithAIAgentsRequestPayload,
  IMakeWithAIAgentsResponsePayload,
} from '@/lib/typings/IMakeWithAI';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET } = useAxios();

export const makeWithAiService = () => {
  const getAgentsDao = async (payload?: IMakeWithAIAgentsRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IMakeWithAIAgentsResponsePayload>({
      url: BUBOY.MAKEWITHAI.AGENTS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getAgents = ({
    payload,
    enabled,
  }: {
    payload: IMakeWithAIAgentsRequestPayload;
    enabled?: boolean;
  }) => {
    return useInfiniteQuery<IMakeWithAIAgentsResponsePayload, Error>(
      ['makewithai_agents', payload],
      async ({ pageParam }) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getAgentsDao(pagePayload);
        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage) => {
          if (!lastPage?.meta?.pagination) {
            return undefined;
          }
          const nextPage = lastPage.meta.pagination.current_page + 1;
          return nextPage <= lastPage.meta.pagination.total_pages
            ? nextPage
            : undefined;
        },
        keepPreviousData: true,
        staleTime: Infinity,
      },
    );
  };

  return {
    getAgentsDao,
    getAgents,
  };
};

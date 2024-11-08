import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAgentTagRequestPayload,
  IAgentTagResponsePayload,
  IAgentTagsRequestPayload,
  IAgentTagsResponsePayload,
} from '@/lib/typings/IAgentHomepage';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET } = useAxios();

export const agentTagsService = () => {
  const getTags = async (payload: IAgentTagsRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IAgentTagsResponsePayload>({
      url: BUBOY.AGENTS.TAGS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getAgentTags = (initialPayload: IAgentTagsRequestPayload) => {
    return useInfiniteQuery<IAgentTagsResponsePayload, Error>(
      ['agent_all_tags', initialPayload],
      async ({ pageParam }) => {
        const payload: IAgentTagsRequestPayload = {
          ...initialPayload,
          page: pageParam,
        };
        const response = await getTags(payload);
        return response;
      },
      {
        getNextPageParam: (lastPage) => {
          const nextPage = lastPage.meta.pagination.current_page + 1;
          return nextPage <= lastPage.meta.pagination.total_pages
            ? nextPage
            : undefined;
        },
        keepPreviousData: false,
        staleTime: Infinity,
      },
    );
  };

  const getTag = async (payload: IAgentTagRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IAgentTagResponsePayload>({
      url: BUBOY.AGENTS.TAG,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    getAgentTags,
    getTag,
  };
};

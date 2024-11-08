import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IAgentIconsResponsePayload } from '@/lib/typings/IAgentIcon';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET } = useAxios();

export const agentIconService = () => {
  const getIconsDao = async () => {
    const transformedPayload = transformPayload();

    const response = await GET<IAgentIconsResponsePayload>({
      url: BUBOY.AGENTS.ALL_ICONS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getIcons = (enabled?: boolean) => {
    return useQuery<IAgentIconsResponsePayload, Error>(
      ['icons'],
      () => getIconsDao(),
      {
        // TO NOT REFETCH THE API CALL ON FOCUS OUT
        enabled,
        staleTime: Infinity,
      },
    );
  };

  return {
    getIcons,
  };
};

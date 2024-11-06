import { CONFIG } from '@/config/config';
import useAxiosForEmbed from '@/hooks/useAxiosForEmbed';
import { IAgentHomepageResponsePayload } from '@/lib/typings/IAgentHomepage';
import {
  UserData,
  UserDetailsResponse,
} from '@/lib/typings/IUserDetailsResponse';
import { BUBOY, SALINA } from '@/shared/endpoints/endpoints';
import sign from 'jwt-encode';
import { useQuery } from 'react-query';
import { useSearchParams } from 'react-router-dom';

export const embedChatDataService = () => {
  const { GET } = useAxiosForEmbed();

  const [searchParams] = useSearchParams();
  const accessTokenFromParams = searchParams.get('accessToken');
  const agentIdParams = searchParams.get('agentId');

  const userDetails = async () => {
    const token = {
      access_token: accessTokenFromParams!,
    };
    const transformedPayload = sign(token, CONFIG.ACCESS_SECRET);

    // const decodedToken = decodeToken(transformedPayload);
    // console.log(decodedToken, transformedPayload);

    try {
      const response = await GET<UserDetailsResponse<UserData>>({
        url: SALINA.GET_USER_DETAILS,
        params: {
          token: transformedPayload,
        },
      });
      return response.data;
    } catch (error) {
      console.error(error);

      throw new Error('error user');
    }
  };

  const getUserDetails = (refetch?: boolean) => {
    return useQuery<UserDetailsResponse<UserData>, Error>(
      ['embed_user_details'],
      () => userDetails(),
      {
        enabled: refetch,
      },
    );
  };

  //   payload?: IAgentHompageRequestPayload
  const agentDetails = async () => {
    const data = {
      _id: agentIdParams!,
      access_token: accessTokenFromParams!,
    };

    const transformedPayload = sign(data, CONFIG.ACCESS_SECRET);

    try {
      const response = await GET<IAgentHomepageResponsePayload>({
        url: BUBOY.AGENTS.ALL,
        params: {
          token: transformedPayload,
        },
      });

      //   setAgentDetails(response.data.data[0]);
      return response.data;
    } catch (error) {
      console.error(error);
      throw new Error('error');
    }
  };

  const getAgentDetails = (refetch?: boolean) => {
    return useQuery<IAgentHomepageResponsePayload, Error>(
      ['embed_agent_details'],
      () => agentDetails(),
      {
        enabled: refetch,
      },
    );
  };

  return {
    getAgentDetails,
    userDetails,
    getUserDetails,
  };
};

import { useQuery } from "react-query";
import {
  UserDetailsResponse,
  UserData,
} from "@/lib/types/IUserDetailsResponse";
import { ENDPOINTS } from "@/endpoints/endpoints";
import { useAxios } from "@/hooks/useAxios";
import { transformPayload } from "@/lib/transformPayload";
import Axios from "axios";
import { IUserAccessToken } from "@/lib/types/IUser";

const { GET } = useAxios();

const getUserDetails = () => {
  const userDetails = async (access_token: string) => {
    const transformedPayload = transformPayload(access_token);

    const data = new FormData();
    data.append("access_token", transformedPayload);

    const response = await GET<UserDetailsResponse<UserData>>({
      url: ENDPOINTS.GET_USER_DETAILS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const displayUserDetails = (access_token: string) => {
    return useQuery({
      queryKey: ["salina_userDetails"],
      queryFn: () => userDetails(access_token),
      staleTime: Infinity,
      cacheTime: Infinity,
    });
  };

  const refreshToken = async (refresh_token: string) => {
    const response: { data: IUserAccessToken } = await Axios.get(
      ENDPOINTS.NEW_TOKEN,
      {
        headers: {
          Authorization: `Bearer ${refresh_token}`,
        },
      }
    );
    return response.data;
  };

  return {
    displayUserDetails,
    userDetails,
    refreshToken,
  };
};

export default getUserDetails;

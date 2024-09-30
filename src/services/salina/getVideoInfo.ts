import { useAxios } from "@/hooks/useAxios";
import { SALINA } from "@/shared/endpoints/endpoints";
import { transformPayload } from "@/lib/transformPayload";

const { GET } = useAxios();

const userVideoInfoService = () => {
  const userVideoInfo = async (payload: any) => {
    const salinaToken = JSON.parse(
      localStorage.getItem("unified_salina_user") || ""
    );
    const access_token = salinaToken !== "" ? salinaToken.state.user.token : "";
    const transformedPayload = transformPayload(access_token, payload);
    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.GET_INFO,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };
  return {
    userVideoInfo,
  };
};

export default userVideoInfoService;

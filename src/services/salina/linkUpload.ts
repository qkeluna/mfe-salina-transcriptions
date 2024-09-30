import { useAxios } from "@/hooks/useAxios";
import { SALINA } from "@/shared/endpoints/endpoints";
import { transformPayload } from "@/lib/transformPayload";

const { POST } = useAxios();

type ResponseResult = {
  success: boolean;
  server_response: string;
  process_id?: string;
  cached?: true;
};

const useLinkUploadService = () => {
  const useLinkUpload = async (payload: any) => {
    const getSalinaToken = await JSON.parse(
      localStorage.getItem("unified_salina_user") || ""
    );
    const salinaToken = await getSalinaToken.state.salinaToken.access_token;
    console.log(salinaToken);
    const transformedPayload = transformPayload(
      getSalinaToken.state.user.token,
      payload
    );
    const formData = new FormData();
    formData.append("token", transformedPayload);

    const response = await POST<ResponseResult>({
      url: SALINA.TRANSCRIBE.UPLOAD_LINK,
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${salinaToken}`,
      },
    });

    return response.data;
  };

  return {
    useLinkUpload,
  };
};

export default useLinkUploadService;

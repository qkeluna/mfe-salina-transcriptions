import { useAxios } from "@/hooks/useAxios";
import { transformPayload } from "@/lib/transformPayload";
import {
  IAbortUploadRequestPayload,
  IGetLinks,
  IGetLinksResponse,
} from "@/lib/typings/ISalina";
import { NEW_WORKFLOW, SALINA } from "@/shared/endpoints/endpoints";

const { GET, POST, DELETE } = useAxios();

const useUploadVideoFileService = () => {
  const salinaToken = JSON.parse(
    localStorage.getItem("unified_salina_user") || ""
  );
  const access_token = salinaToken !== "" ? salinaToken.state.user.token : "";

  const useUploadVideoFile = async (payload: any) => {
    const transformedPayload = transformPayload(payload.data);
    const formData = new FormData();
    formData.append("token", transformedPayload);
    formData.append("video_source", payload.file);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.FILE_UPLOAD,
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  };

  const getVideoLinks = async (payload: IGetLinks) => {
    const transformedPayload = transformPayload(access_token, payload);

    const response = await GET<IGetLinksResponse>(
      {
        url: NEW_WORKFLOW.GET_FILE_URL,
        params: {
          token: transformedPayload,
        },
      },
      payload.newAccessToken
    );
    return response.data;
  };

  // const getVideoLinks = ({
  //   payload,
  //   retry = 3,
  // }: {
  //   payload: IGetLinks;
  //   retry?: number;
  // }) => {
  //   return useQuery<IGetLinksResponse, Error>(
  //     ["video_links", payload],
  //     () => getVideoLinksDao(payload),
  //     { cacheTime: Infinity, staleTime: Infinity, retry }
  //   );
  // };

  const pushAudioToSieve = async (
    file_url: string,
    process_id: string,
    newAccessToken?: string
  ) => {
    const transformedPayload = transformPayload(access_token, {
      url: file_url,
      process_id,
    });

    const formData = new FormData();
    formData.append("token", transformedPayload);

    if (newAccessToken) {
      const response = await POST<any>({
        url: NEW_WORKFLOW.SIEVE,
        params: {
          token: transformedPayload,
        },
        headers: {
          Authorization: `Bearer ${newAccessToken}`,
        },
      });

      return response.data;
    } else {
      const response = await POST<any>({
        url: NEW_WORKFLOW.SIEVE,
        params: {
          token: transformedPayload,
        },
      });

      return response.data;
    }
  };

  const abortUpload = async (payload: IAbortUploadRequestPayload) => {
    const transformedPayload = transformPayload(access_token, payload);
    const response = await DELETE({
      url: NEW_WORKFLOW.ABORT_UPLOAD,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    useUploadVideoFile,
    getVideoLinks,
    pushAudioToSieve,
    abortUpload,
  };
};

export default useUploadVideoFileService;


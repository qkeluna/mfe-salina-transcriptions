import { useAxios } from "@/hooks/useAxios";
import { transformPayload } from "@/lib/transformPayload";
import {
  IUploadProgressRequestPayload,
  IUploadProgressResponsePayload,
} from "@/lib/typings/IBebotUpload";
import { BEBOT } from "@/shared/endpoints/endpoints";
import { useQuery } from "react-query";

const { GET } = useAxios();

export const uploadProgressService = () => {
  const getFileProgressDao = async (
    payload?: IUploadProgressRequestPayload | any
  ) => {
    const salinaToken = JSON.parse(
      localStorage.getItem("unified_salina_user") || ""
    );
    const access_token = salinaToken !== "" ? salinaToken.state.user.token : "";
    const transformedPayload = transformPayload(access_token, payload);

    const response = await GET<IUploadProgressResponsePayload>({
      url: BEBOT.UPLOAD.PROGRESS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getFileProgress = (id?: string, refetch?: boolean) => {
    return useQuery<IUploadProgressResponsePayload, Error>(
      ["file_progress", id],
      () => getFileProgressDao({ file_id: id as string }),
      {
        refetchInterval: 900,
        enabled: refetch,
      }
    );
  };

  return {
    getFileProgressDao,
    getFileProgress,
  };
};


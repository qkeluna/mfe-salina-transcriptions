import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';

const { POST } = useAxios();

type ResponseResult = {
  success: boolean;
  server_response: string;
  process_id?: string;
  cached?: true;
};

/**
 * Handles the link upload service.
 * Transforms the payload and sends it to the server for processing.
 *
 * @param {any} payload - The data to be uploaded.
 * @returns {Promise<ResponseResult>} The response data from the server.
 */
const useLinkUploadService = () => {
  const useLinkUpload = async (payload: any) => {
    const transformedPayload = transformPayload(payload);
    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<ResponseResult>({
      url: SALINA.TRANSCRIBE.UPLOAD_LINK,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  return {
    useLinkUpload,
  };
};

export default useLinkUploadService;

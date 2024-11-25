import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';

const { POST } = useAxios();

/**
 * Provides a service to upload video files.
 */
const useUploadVideoFileService = () => {
  /**
   * Uploads a video file with the provided payload.
   * @param {Object} payload - The payload containing video data.
   * @param {Object} payload.data - The data to be transformed and sent.
   * @param {File} payload.file - The video file to upload.
   * @returns {Promise<any>} The response data from the API.
   */
  const useUploadVideoFile = async (payload: any) => {
    const transformedPayload = transformPayload(payload.data);
    const formData = new FormData();
    formData.append('token', transformedPayload);
    formData.append('video_source', payload.file);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.FILE_UPLOAD,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  return {
    useUploadVideoFile,
  };
};

export default useUploadVideoFileService;

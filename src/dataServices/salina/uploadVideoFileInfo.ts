/* eslint-disable no-plusplus */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/return-await */
import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';
import axios from 'axios';

type ThumbnailPayload = {
  thumbnailExtention: string;
  processId: string;
  fileSize?: number;
  thumbnail: File | string;
};

type ThumbnailResponse = {
  success: true;
  server_response: string;
  message: string;
  upload_id: null;
  presigned_url: string[];
  is_multipart: false;
};

const { POST, GET } = useAxios();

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

  const base64ToFile = (base64String: string) => {
    const replacedBase64String = base64String.replace(
      'data:image/jpeg;base64,',
      '',
    );

    // Convert Base64 string to a Blob
    const byteCharacters = atob(replacedBase64String);
    const byteNumbers = new Uint8Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const blob = new Blob([byteNumbers], { type: 'image/jpeg' });

    // Create a File object from the Blob
    const file = new File([blob], 'image.jpeg', { type: 'image/jpeg' });

    // Log the result

    return file;
  };

  const getLinkForThumbnailUpload = async (payload: ThumbnailPayload) => {
    try {
      const response = await GET<ThumbnailResponse>({
        url: SALINA.GET.UPLOAD_THUMBNAIL,
        params: {
          process_id: payload.processId,
          ...(payload.fileSize && { file_size: payload.fileSize }),
          extension: payload.thumbnailExtention,
          // thumbnail: payload.thumbnail,
        },
      });
      return response.data;
    } catch (error) {
      console.error(error);
    }
  };

  const useUploadVideoThumbnail = async (payload: ThumbnailPayload) => {
    const response = await getLinkForThumbnailUpload(payload);

    const responseFile = base64ToFile(payload.thumbnail as string);

    try {
      // [new Blob([payload.thumbnail as string])];

      const responseApi = await axios.put(
        `${response?.presigned_url[0]}`,
        responseFile,
        {
          headers: {
            'Content-Type': 'application/binary',
          },
        },
      );

      return responseApi;
    } catch (error) {
      console.log(error);
    }
  };

  // async function PromisedUploadRequest(url: string, file: any) {
  //   return await axios
  //     .put(`${url}`, file, {
  //       headers: {
  //         'Content-Type': 'application/binary',
  //       },
  //     })
  //     .then((response) => {
  //       console.log('ETag', url, file, response.headers['etag']);
  //       if (response.headers) {
  //         return response.headers['etag'];
  //       }
  //     })
  //     .catch((err) => {
  //       throw new Error(err);
  //     });
  // }

  return {
    useUploadVideoFile,
    useUploadVideoThumbnail,
  };
};

export default useUploadVideoFileService;

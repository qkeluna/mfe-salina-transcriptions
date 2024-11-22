/* eslint-disable @typescript-eslint/naming-convention */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IGetUrlRequestPayload,
  IUploadRequestPayload,
  IUploadResponsePayload,
} from '@/lib/typings/IBebotUpload';
import { IFilesResponse } from '@/lib/typings/IFile';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { POST, GET } = useAxios();

/**
 * Provides services for uploading files and retrieving URLs.
 *
 * @returns {Object} An object containing the upload function, getURL function, and getUrlQuery function.
 */
export const bebotUploadService = () => {
  /**
   * Uploads files to the server.
   *
   * @param {IUploadRequestPayload} payload - The payload containing file data and additional information.
   * @returns {Promise<IUploadResponsePayload>} The response data from the upload request.
   */
  const upload = async (payload: IUploadRequestPayload) => {
    const formData = new FormData();

    const { file_upload, ...transformpayload } = payload;

    const transformedPayload = transformPayload({
      ...transformpayload,
    });

    formData.append('token', transformedPayload);

    Array.from(file_upload).forEach((file) => {
      formData.append('file_upload[]', file);
    });

    const response = await POST<IUploadResponsePayload>({
      url: BEBOT.UPLOAD.CREATE,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  /**
   * Retrieves a URL from the server.
   *
   * @param {IGetUrlRequestPayload} payload - The payload containing request parameters.
   * @returns {Promise<IFilesResponse>} The response data containing the URL.
   */
  const getURL = async (payload: IGetUrlRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IFilesResponse>({
      url: BEBOT.UPLOAD.GET_URL,
      params: { token: transformedPayload },
    });

    return response.data;
  };

  /**
   * Creates a query for retrieving a URL.
   *
   * @param {Object} options - The options for the query.
   * @param {IGetUrlRequestPayload} options.payload - The payload for the URL request.
   * @param {string[]} [options.queryKey=['getUrl']] - The query key for caching.
   * @param {boolean} [options.enabled] - Whether the query is enabled.
   * @returns {Object} An object containing the API response data.
   */
  const getUrlQuery = ({
    payload,
    queryKey = ['getUrl'],
    enabled,
  }: {
    payload: IGetUrlRequestPayload;
    queryKey?: string[];
    enabled?: boolean;
  }) => {
    const { data } = useQuery({
      queryKey,
      queryFn: () => getURL(payload),
      enabled,
    });

    return {
      apiResponse: data,
    };
  };

  return {
    getUrlQuery,
    upload,
    getURL,
  };
};

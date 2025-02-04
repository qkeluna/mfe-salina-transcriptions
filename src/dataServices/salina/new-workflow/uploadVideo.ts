import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAbortUploadRequestPayload,
  ICompleteUploadRequestPayload,
  ICompleteUploadResponse,
  ICreateProcessIdRequestPayload,
  ICreateProcessIdResponsePayload,
  ICreateUploadLinksRequestPayload,
  ICreateUploadLinksResponsePayload,
  IGetLinks,
  IGetLinksResponse,
  IPushAudioToSieveRequestPayload,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { IWaveform } from '@/zustand/stores/videoStore';
import { useQuery } from 'react-query';
import axios from 'axios';

const { GET, POST, DELETE } = useAxios();

/**
 * Handles video upload operations.
 */
export const useUploadVideo = () => {
  /**
   * Creates a process ID for video upload.
   * @param {ICreateProcessIdRequestPayload} payload - The request payload for creating a process ID.
   * @returns {Promise<ICreateProcessIdResponsePayload>} The response containing the process ID.
   */
  const createProcessId = async (payload: ICreateProcessIdRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await POST<ICreateProcessIdResponsePayload>({
      url: SALINA.NEW_WORKFLOW.CREATE_PROCESS_ID,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Retrieves upload links for a video.
   * @param {ICreateUploadLinksRequestPayload} payload - The request payload for getting upload links.
   * @returns {Promise<ICreateProcessIdResponsePayload>} The response containing the upload links.
   */
  const getUploadLinks = async (payload: ICreateUploadLinksRequestPayload) => {
    const response = await GET<ICreateUploadLinksResponsePayload>({
      url: SALINA.NEW_WORKFLOW.UPLOAD_VIDEO,
      params: payload,
    });
    return response.data;
  };

  /**
   * Fetches video links from the data access object.
   * @param {IGetLinks} payload - The request payload for getting video links.
   * @returns {Promise<IGetLinksResponse>} The response containing the video links.
   */
  const getVideoLinksDao = async (payload: IGetLinks) => {
    const response = await GET<IGetLinksResponse>({
      url: SALINA.TRANSCRIBE.GET.FILE_URL,
      // url: SALINA.NEW_WORKFLOW.GET_FILE_URL,
      params: payload,
    });
    return response.data;
  };

  /**
   * Retrieves video links with optional retry logic.
   * @param {Object} options - The options for retrieving video links.
   * @param {IGetLinks} options.payload - The request payload for getting video links.
   * @param {number} [options.retry=3] - The number of retry attempts.
   * @returns {UseQueryResult<IGetLinksResponse, Error>} The query result for video links.
   */
  const getVideoLinks = ({
    payload,
    retry = 3,
  }: {
    payload: IGetLinks;
    retry?: number;
  }) => {
    return useQuery<IGetLinksResponse, Error>(
      ['chatrooms', payload],
      () => getVideoLinksDao(payload),
      {
        cacheTime: Infinity,
        staleTime: Infinity,
        retry,
        enabled: !!payload.process_id,
      },
    );
  };

  /**
   * Generates a waveform for the specified video file.
   * @param {string} file_url - The URL of the video file.
   * @returns {Promise<IWaveform>} The response containing the waveform data.
   */
  const generateWaveform = async (file_url: string) => {
    const response = await POST<IWaveform>({
      url: SALINA.NEW_WORKFLOW.GET_JSON_WAVEFORM,
      body: {
        file: file_url,
      },
    });
    return response.data;
  };

  /**
   * Pushes audio to the sieve for processing.
   * @param {string} file_url - The URL of the audio file.
   * @param {string} process_id - The ID of the process associated with the audio.
   * @returns {Promise<any>} The response from the sieve processing.
   */
  const pushAudioToSieve = async (payload: IPushAudioToSieveRequestPayload) => {
    // const transformedPayload = transformPayload({
    //   url: file_url,
    //   process_id,
    // });

    // const formData = new FormData();
    // formData.append('token', transformedPayload);

    const response = await POST<any>({
      url: SALINA.NEW_WORKFLOW.SIEVE,
      data: payload,
    });

    return response.data;
  };

  const promisedUploadRequest = async (url: string, file: any) => {
    try {
      const response = await axios.put(`${url}`, file, {
        headers: {
          'Content-Type': 'application/binary',
        },
      });

      if (response.headers) {
        return response.headers.etag;
      }
      throw new Error('No ETag found in response headers');
    } catch (err: unknown) {
      throw new Error((err as Error).message);
    }
  };

  const abortUpload = async (payload: IAbortUploadRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await DELETE({
      url: SALINA.NEW_WORKFLOW.ABORT_UPLOAD,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const completeUploadRequest = async (
    payload: ICompleteUploadRequestPayload,
  ) => {
    const response = await POST<ICompleteUploadResponse>({
      url: SALINA.NEW_WORKFLOW.COMPLETE_UPLOAD,
      data: payload,
    });
    return response.data;
  };

  return {
    getVideoLinksDao,
    createProcessId,
    getUploadLinks,
    getVideoLinks,
    generateWaveform,
    pushAudioToSieve,
    promisedUploadRequest,
    abortUpload,
    completeUploadRequest,
  };
};

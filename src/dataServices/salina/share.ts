import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ISharePayload, ITranscribeGetResponse } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

/**
 * Manages share transcriptions by providing functions to generate share links and retrieve share details.
 */
export const useShareTranscribe = () => {
  /**
   * Generates a share link for the provided payload.
   * @param {ISharePayload} payload - The payload containing share information.
   * @returns {Promise<any>} The response data from the POST request.
   */
  const generateShare = async (payload: ISharePayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.GENERATE_SHARE_LINK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Retrieves share details from the server using the provided share ID.
   * @param {string} payload - The share ID.
   * @returns {Promise<any>} The response data from the GET request.
   */
  const getShareDetailsDao = async (payload: string) => {
    const transformedPayload = transformPayload({ share_id: payload });

    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.GET_SHARE_DETAILS,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Fetches share details using a query with the specified parameters.
   * @param {Object} params - The parameters for the query.
   * @param {string} params.payload - The share ID.
   * @param {boolean} params.enabled - Enables or disables the query.
   * @param {number} [params.retry=3] - The number of retry attempts.
   * @returns {QueryResult<any, Error>} The result of the query.
   */
  const getShareDetails = ({
    payload,
    enabled,
    retry = 3,
  }: {
    payload: string;
    enabled: boolean;
    retry?: number;
  }) => {
    return useQuery<any, Error>(
      ['video_share_details', payload],
      () => getShareDetailsDao(payload),
      { enabled, retry },
    );
  };

  /**
   * Retrieves transcribe share details from the server using the provided payload.
   * @param {Object} payload - The payload containing share information.
   * @param {string} payload.token - The token for authentication.
   * @param {string} [payload.current_timestamp] - The current timestamp.
   * @param {number} [payload.timestamp_min_range] - The minimum timestamp range.
   * @returns {Promise<ITranscribeGetResponse>} The response data from the GET request.
   */
  const getTranscribeShareDao = async (payload: {
    token: string;
    current_timestamp?: string;
    timestamp_min_range?: number;
  }) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<ITranscribeGetResponse>({
      url: SALINA.TRANSCRIBE.GET_TRANSCRIBE_SHARE,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  /**
   * Fetches transcribe share details using a query with the specified payload.
   * @param {Object} payload - The payload containing share information.
   * @param {string} payload.token - The token for authentication.
   * @param {string} [payload.current_timestamp] - The current timestamp.
   * @param {number} [payload.timestamp_min_range] - The minimum timestamp range.
   * @returns {QueryResult<any, Error>} The result of the query.
   */
  const getTranscribeShare = (payload: {
    token: string;
    current_timestamp?: string;
    timestamp_min_range?: number;
  }) => {
    return useQuery<any, Error>(
      ['transcribe_share_details', payload],
      () => getTranscribeShareDao(payload),
      { staleTime: Infinity },
    );
  };

  return {
    generateShare,
    getShareDetails,
    getTranscribeShare,
  };
};

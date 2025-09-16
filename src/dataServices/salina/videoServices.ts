/* eslint-disable no-underscore-dangle */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ITranscribeSchemaResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

type VideoDetailsPayload = {
  _id: string;
  video_source?: string;
  created_by?: string;
  updated_by?: string;
  process_status?: string;
};

type ReprocessLinkPayload = {
  process_id: string;
};

export const baseQueryKeyVideoDetails = 'video_details';

/**
 * Provides video-related services for fetching and reprocessing video details.
 */
export const videoServices = () => {
  const { setVideoDetails } = transcribeStore(['setVideoDetails']);

  /**
   * Fetches video details based on the provided payload.
   * @param {VideoDetailsPayload} payload - The details of the video to fetch.
   * @returns {Promise<ITranscribeSchemaResponseSchema>} The video details response.
   */
  const getVideoDetails = async (payload: VideoDetailsPayload) => {
    const response = await GET<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.GET.VIDEO_DETAILS,
      params: payload,
    });

    return response.data;
  };

  /**
   * Retrieves a query for video details with optional parameters.
   * @param {Object} options - The options for the query.
   * @param {VideoDetailsPayload} options.payload - The details of the video to fetch.
   * @param {boolean} [options.enabled=true] - Determines if the query is enabled.
   * @param {number|false} [options.refetchInterval] - Interval for refetching the query.
   * @param {number} [options.retry=3] - Number of retry attempts for the query.
   * @returns {UseQueryResult<ITranscribeSchemaResponseSchema, Error>} The query result.
   */
  const getVideoDetailsQuery = ({
    payload,
    enabled = true,
    refetchInterval,
    retry = 3,
  }: {
    payload: VideoDetailsPayload;
    enabled?: boolean;
    refetchInterval?: number | false;
    retry?: number;
  }) => {
    return useQuery<ITranscribeSchemaResponseSchema, Error>({
      queryKey: [`${baseQueryKeyVideoDetails}`, { id: payload._id }],
      queryFn: () => getVideoDetails(payload),
      enabled,
      refetchInterval,
      retry,
      onSuccess: (data) => {
        setVideoDetails(data.data[0]);
      },
      refetchOnWindowFocus: false,
    });
  };

  /**
   * Reprocesses a video link based on the provided payload.
   * @param {ReprocessLinkPayload} payload - The payload containing the process ID.
   * @returns {Promise<ITranscribeSchemaResponseSchema>} The response from the reprocess link request.
   */
  const reprocessLink = async (payload: ReprocessLinkPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.REPROCESS_LINK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return { getVideoDetails, getVideoDetailsQuery, reprocessLink };
};

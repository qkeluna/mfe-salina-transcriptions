import { useAxios } from '@/hooks/useAxios';
import {
  TranscriptByParagraphsResponse,
  TranscriptBySegmentsResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET } = useAxios();

type Payload = {
  process_id: string;
  page?: number;
  per_page?: number;
};

const videoService = () => {
  const getSegments = async (payload: Payload) => {
    const response = await GET<TranscriptBySegmentsResponse>({
      url: SALINA.TRANSCRIBE.GET.TRANSCRIPT_BY_SEGMENTS,
      params: payload,
    });

    return response.data;
  };

  const getInfiniteSegments = ({
    payload,
    enabled = false,
  }: {
    payload: Payload;
    enabled?: boolean;
  }) => {
    return useInfiniteQuery({
      queryKey: ['close-caption-segments'],
      queryFn: async ({ pageParam = 1 }) => {
        const pagePayload: Payload = {
          ...payload,
          page: pageParam,
        };
        return await getSegments(pagePayload);
      },

      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.meta.page || 0) + 1;
        return nextPage <= lastPage.meta.total_pages ? nextPage : null;
      },

      enabled: enabled,
      keepPreviousData: true,
      staleTime: Infinity,
      retry: 0,
    });
  };

  const getParagraphs = async (payload: Payload) => {
    const response = await GET<TranscriptByParagraphsResponse>({
      url: SALINA.TRANSCRIBE.GET.TRANSRIPT_BY_PARAGRAPHS,
      params: payload,
    });

    console.log({ response: response.data });

    return response.data;
  };

  const getInfiniteParagraphs = ({
    payload,
    enabled = false,
  }: {
    payload: Payload;
    enabled?: boolean;
  }) => {
    return useInfiniteQuery({
      queryKey: ['transcript-infinite-paragraphs', payload.page],
      queryFn: async ({ pageParam = 1 }) => {
        const pagePayload: Payload = {
          ...payload,
          page: pageParam,
        };
        return await getParagraphs(pagePayload);
      },

      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.metadata.page || 0) + 1;
        return nextPage <= lastPage.metadata.total_pages ? nextPage : null;
      },

      enabled: enabled,
      keepPreviousData: true,
      staleTime: Infinity,
      retry: 0,
    });
  };

  

  return {
    getInfiniteSegments,
    getInfiniteParagraphs,
  };
};

export default videoService;

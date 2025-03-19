import { useAxios } from '@/hooks/useAxios';
import { TranscriptBySegmentsResponse } from '@/lib/typings/salinaV2/ISalinaTranscribe';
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

  const getInfiniteSegments = ({ payload }: { payload: Payload }) => {
    return useInfiniteQuery({
      queryKey: ['transcript-segments'],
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

      keepPreviousData: true,
      staleTime: Infinity,
      retry: 0,
    });
  };

  return {
    getInfiniteSegments,
  };
};

export default videoService;

/* eslint-disable @typescript-eslint/return-await */
import { useAxios } from '@/hooks/useAxios';
import {
  TranscriptByParagraphsResponse,
  TranscriptBySegmentsResponse,
  TranscriptBySentencesResponse,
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

      enabled,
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

      enabled,
      keepPreviousData: true,
      staleTime: Infinity,
      retry: 0,
    });
  };

  // Fetch paragraph by id
  const getParagraphById = async (payload: {
    process_id: string;
    ids: string[];
  }) => {
    const searchParams = new URLSearchParams();

    searchParams.append('process_id', payload.process_id);

    payload.ids.forEach((id) => {
      searchParams.append('ids', id);
    });

    const queryString = searchParams.toString();

    const url = `${SALINA.TRANSCRIBE.GET.PARAGRAPH_BY_ID}?${queryString}`;

    const response = await GET<TranscriptByParagraphsResponse>({
      url,
    });

    return response.data;
  };

  // Fetch segment by id
  const getSegmentById = async (payload: {
    process_id: string;
    ids: string[];
  }) => {
    const searchParams = new URLSearchParams();

    searchParams.append('process_id', payload.process_id);

    payload.ids.forEach((id) => {
      searchParams.append('ids', id);
    });

    const queryString = searchParams.toString();

    const url = `${SALINA.TRANSCRIBE.GET.SEGMENT_BY_ID}?${queryString}`;

    const response = await GET<TranscriptBySegmentsResponse>({
      url,
    });

    return response.data;
  };

  // Fetch sentence by id
  const getSentenceById = async (payload: {
    process_id: string;
    ids: string[];
  }) => {
    const searchParams = new URLSearchParams();

    searchParams.append('process_id', payload.process_id);

    payload.ids.forEach((id) => {
      searchParams.append('ids', id);
    });

    const queryString = searchParams.toString();

    const url = `${SALINA.TRANSCRIBE.GET.SENTENCE_BY_ID}?${queryString}`;

    const response = await GET<TranscriptBySentencesResponse>({
      url,
    });

    return response.data;
  };

  return {
    getInfiniteSegments,
    getInfiniteParagraphs,
    getParagraphById,
    getSegmentById,
    getSentenceById,
  };
};

export default videoService;

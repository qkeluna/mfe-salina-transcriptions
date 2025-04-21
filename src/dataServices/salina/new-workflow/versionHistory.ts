import { useAxios } from '@/hooks/useAxios';
import {
  VersionHistoryByParagraphPayload,
  VersionHistoryByParagraphResponse,
  VersionHistoryResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { VersionHistoryByParagraphTranslatedPayload } from '@/lib/typings/salinaV2/ISalinaTranslated';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useQuery } from 'react-query';

const { POST, GET } = useAxios();

const versionHistory = () => {
  const saveVersion = async (payload: {
    process_id: string;
    version: number;
  }) => {
    const response = await POST({
      url: SALINA.TRANSCRIBE.POST.SAVE_VERSION,
      params: payload,
    });
    return response.data;
  };

  const saveTranslatedVersion = async (payload: {
    process_id: string;
    model_used: string;
    language: string;
    version: number;
  }) => {
    const response = await POST({
      url: SALINA.TRANSCRIBE.POST.SAVE_TRANSLATED_VERSION,
      params: payload,
    });
    return response.data;
  };

  const getVersionHistory = async (payload: { process_id: string }) => {
    const response = await GET<VersionHistoryResponse>({
      url: SALINA.TRANSCRIBE.GET.VERSION_HISTORY,
      params: { process_id: payload.process_id },
    });
    return response.data;
  };

  const getVersionHistoryQuery = ({
    payload,
    enabled,
  }: {
    payload: { process_id: string };
    enabled: boolean;
  }) => {
    return useQuery({
      queryKey: ['version-history'],
      queryFn: async () => {
        const response = await getVersionHistory({
          process_id: payload.process_id,
        });
        return response.data;
      },
      keepPreviousData: true,
      enabled,
      staleTime: Infinity,
      retry: 0,
    });
  };

  const getVersionHistoryTranslated = async (payload: {
    process_id: string;
    model_used: string;
    language: string;
  }) => {
    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.GET.VERSION_HISTORY_TRANSLATED,
      params: payload,
    });
    return response;
  };

  const getVersionHistoryTranslatedQuery = ({
    payload,
    enabled,
  }: {
    payload: { process_id: string; model_used: string; language: string };
    enabled: boolean;
  }) => {
    return useQuery({
      queryKey: ['version-history-translated'],
      queryFn: async () => {
        const response = await getVersionHistoryTranslated(payload);
        return response.data;
      },
      keepPreviousData: true,
      enabled,
      staleTime: Infinity,
      retry: 0,
    });
  };

  const getVersion = async (payload: {
    process_id: string;
    version: number;
    limit?: number;
    page?: number;
  }) => {
    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.GET.VIEW_VERSION,
      params: payload,
    });
    return response.data;
  };

  const getVersionHistoryParagraphs = async (
    payload: VersionHistoryByParagraphPayload,
  ) => {
    const response = await GET<VersionHistoryByParagraphResponse>({
      url: SALINA.TRANSCRIBE.GET.VERSION_HISTORY_PARAGRAPH,
      params: payload,
    });
    return response.data;
  };

  const getInfiniteVersionHistoryParagraphs = ({
    payload,
    enabled,
    queryKeyVersion,
  }: {
    payload: VersionHistoryByParagraphPayload;
    enabled: boolean;
    queryKeyVersion?: number;
  }) => {
    return useInfiniteQuery({
      queryKey: [
        'version-history-paragraphs',
        payload.page,
        payload.version,
        queryKeyVersion || payload.version,
      ],
      queryFn: async ({ pageParam }) => {
        const pagePayload: VersionHistoryByParagraphPayload = {
          ...payload,
          page: pageParam || payload.page,
        };
        const response = await getVersionHistoryParagraphs(pagePayload);
        return response;
      },
      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.pagination.page || 0) + 1;
        return nextPage <= lastPage.pagination.total_pages ? nextPage : null;
      },
      keepPreviousData: true,
      enabled,
      staleTime: Infinity,
      retry: 0,
    });
  };

  const getVersionHistoryTranslatedParagraphs = async (
    payload: VersionHistoryByParagraphTranslatedPayload,
  ) => {
    const response = await GET<VersionHistoryByParagraphResponse>({
      url: SALINA.TRANSCRIBE.GET.VERSION_HISTORY_TRANSLATED_PARAGRAPH,
      params: payload,
    });

    return response.data;
  };

  const getInfiniteVersionHistoryTranslatedParagraphs = ({
    payload,
    enabled,
    queryKeyVersion,
  }: {
    payload: VersionHistoryByParagraphTranslatedPayload;
    enabled: boolean;
    queryKeyVersion?: number;
  }) => {
    return useInfiniteQuery({
      queryKey: [
        'version-history-translated-paragraphs',
        payload.page,
        payload.version,
        queryKeyVersion || payload.version,
      ],
      queryFn: async ({ pageParam }) => {
        const pagePayload: VersionHistoryByParagraphTranslatedPayload = {
          ...payload,
          page: pageParam || payload.page,
        };
        const response =
          await getVersionHistoryTranslatedParagraphs(pagePayload);
        return response;
      },
      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.pagination.page || 0) + 1;
        return nextPage <= lastPage.pagination.total_pages ? nextPage : null;
      },
      keepPreviousData: true,
      enabled,
      staleTime: Infinity,
      retry: 0,
    });
  };

  const getVersionHistorySentences = async (
    payload: VersionHistoryByParagraphPayload,
  ) => {
    const response = await GET<VersionHistoryByParagraphResponse>({
      url: SALINA.TRANSCRIBE.GET.VERSION_HISTORY_SENTENCE,
      params: payload,
    });
    return response.data;
  };

  const getInfiniteVersionHistorySentences = ({
    payload,
    enabled,
    queryKeyVersion,
  }: {
    payload: VersionHistoryByParagraphPayload;
    enabled: boolean;
    queryKeyVersion?: number;
  }) => {
    return useInfiniteQuery({
      queryKey: [
        'version-history-sentences',
        payload.page,
        payload.version,
        queryKeyVersion || payload.version,
      ],
      queryFn: async ({ pageParam }) => {
        const pagePayload: VersionHistoryByParagraphPayload = {
          ...payload,
          page: pageParam || payload.page,
        };
        const response = await getVersionHistorySentences(pagePayload);
        return response;
      },
      getNextPageParam: (lastPage) => {
        const nextPage = (lastPage.pagination.page || 0) + 1;
        return nextPage <= lastPage.pagination.total_pages ? nextPage : null;
      },
      keepPreviousData: true,
      enabled,
      staleTime: Infinity,
      retry: 0,
    });
  };

  return {
    saveVersion,
    saveTranslatedVersion,
    getVersionHistory,
    getVersionHistoryTranslated,
    getVersion,
    getVersionHistoryParagraphs,
    getInfiniteVersionHistoryParagraphs,
    getVersionHistorySentences,
    getInfiniteVersionHistorySentences,
    getVersionHistoryQuery,
    getVersionHistoryTranslatedQuery,
    getVersionHistoryTranslatedParagraphs,
    getInfiniteVersionHistoryTranslatedParagraphs,
  };
};

export default versionHistory;

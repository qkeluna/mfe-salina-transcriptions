import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAgentFilesRequest,
  IAgentFilesResponse,
  IReferenceFileRequest,
  IReferenceFileResponse,
} from '@/lib/typings/IBuboy';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useQuery } from 'react-query';

const { POST, DELETE, GET } = useAxios();

export const useUploadReferenceService = () => {
  const uploadReference = async (payload: {
    file: File[];
    agentId?: string;
    transcription_id?: string;
  }) => {
    const transformedPayload = transformPayload({
      agent_id: payload.agentId,
      transcription_id: payload.transcription_id,
    });

    const formData = new FormData();
    Array.from(payload.file).forEach((item) => {
      formData.append('files[]', item);
    });
    formData.append('token', transformedPayload);

    const response = await POST<IReferenceFileResponse>({
      url: BUBOY.AGENTS.UPLOAD,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  const getFilesUploadDao = async (payload: IReferenceFileRequest) => {
    const transformedPayload = transformPayload<IReferenceFileRequest>(payload);

    const response = await GET<IReferenceFileResponse>({
      url: BUBOY.AGENTS.FILES,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getFilesUploadProgress = (id?: string, refetch?: boolean) => {
    return useQuery<IReferenceFileResponse, Error>(
      ['upload_progress', id],
      () => getFilesUploadDao({ file_id: id as string }),
      {
        enabled: refetch && !!id,
        refetchInterval: 1000,
      },
    );
  };

  const getFilesDao = async (payload: IAgentFilesRequest) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IAgentFilesResponse>({
      url: BUBOY.AGENTS.AGENTFILES,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getAgentFiles = (payload: IAgentFilesRequest) => {
    return useQuery<IAgentFilesResponse, Error>(
      ['agent_files'],
      () => getFilesDao(payload),
      {
        staleTime: Infinity,
      },
    );
  };

  const getInfiniteFiles = (
    keyName: string,
    payload: IAgentFilesRequest,
    isEnabled?: boolean,
  ) => {
    return useInfiniteQuery({
      queryKey: [`${keyName}`, payload],

      queryFn: async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };

        const response = await getFilesDao(pagePayload);
        return response;
      },

      enabled: isEnabled,
      keepPreviousData: false,
    });
  };

  const deleteReference = async (payload: {
    file_id: string;
    agent_id?: string;
  }) => {
    const transformedPayload = transformPayload({
      file_id: payload.file_id,
      agent_id: payload.agent_id,
    });

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await DELETE({
      url: BUBOY.AGENTS.FILE_DELETE,
      data: formData,
    });
    return response.data;
  };

  return {
    uploadReference,
    deleteReference,
    getFilesUploadDao,
    getFilesUploadProgress,
    getFilesDao,
    getInfiniteFiles,
    getAgentFiles,
  };
};

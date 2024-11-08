import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  ICreateProcessIdRequestPayload,
  ICreateProcessIdResponsePayload,
  ICreateUploadLinksRequestPayload,
  IGetLinks,
  IGetLinksResponse,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { IWaveform } from '@/zustand/stores/videoStore';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();
export const useUploadVideo = () => {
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

  const getUploadLinks = async (payload: ICreateUploadLinksRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<ICreateProcessIdResponsePayload>({
      url: SALINA.NEW_WORKFLOW.UPLOAD_VIDEO,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getVideoLinksDao = async (payload: IGetLinks) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IGetLinksResponse>({
      url: SALINA.NEW_WORKFLOW.GET_FILE_URL,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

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

  const generateWaveform = async (file_url: string) => {
    const response = await POST<IWaveform>({
      url: SALINA.NEW_WORKFLOW.GET_JSON_WAVEFORM,
      body: {
        file: file_url,
      },
    });
    return response.data;
  };

  const pushAudioToSieve = async (file_url: string, process_id: string) => {
    const transformedPayload = transformPayload({
      url: file_url,
      process_id,
    });

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<any>({
      url: SALINA.NEW_WORKFLOW.SIEVE,
      params: {
        token: transformedPayload,
      },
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
  };
};

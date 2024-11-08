import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

export type IGetVttLinkRequestPayload = {
  process_id: string;
  original_language: string;
  target_language?: string;
  translation_model?: string;
};

export const getVttLink = async (payload: IGetVttLinkRequestPayload) => {
  const transformedPayload = transformPayload(payload);
  const response = await GET<{
    original: string;
    translated: string;
  }>({
    url: SALINA.NEW_WORKFLOW.GET_VTT_LINK,
    params: {
      token: transformedPayload,
    },
  });

  return response.data;
};

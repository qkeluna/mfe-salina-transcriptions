import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';
import { ITranscribeSchemaResponseSchema } from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';

const { GET } = useAxios();

const userVideoInfoService = () => {
  const { setVideoDetails } = transcribeStore(['setVideoDetails']);

  const userVideoInfo = async (payload: any) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.GET_INFO,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getUserVideoInfo = async (payload: { _id: string }) => {
    try {
      const response = await userVideoInfo(payload);
      setVideoDetails(response.data[0]);
      return response.data;
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  return {
    userVideoInfo,
    getUserVideoInfo,
  };
};

export default userVideoInfoService;

import { useAxios } from '@/hooks/useAxios';
import {
  ChangeLanguagePayload,
  ILanguageStatsResponse,
  IReprocessTranscriptPayload,
  IVADAnalysisResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { SALINA } from '@/shared/endpoints/endpoints';

const vadService = () => {
  const { GET, POST } = useAxios();

  const getVADAnalysis = async ({ process_id }: { process_id: string }) => {
    const response = await GET<IVADAnalysisResponse>({
      url: SALINA.VAD.ANALYSIS,
      params: {
        process_id,
      },
    });
    return response.data;
  };

  const reprocessTranscript = async (payload: IReprocessTranscriptPayload) => {
    const response = await POST({
      url: SALINA.VAD.REPROCESS_TRANSCRIPT,
      params: payload,
    });
    return response.data;
  };

  const changeLanguage = async (payload: ChangeLanguagePayload) => {
    const response = await POST({
      url: SALINA.VAD.CHANGE_LANGUAGE,
      data: payload,
    });
    return response.data;
  };

  const getLanguageStats = async ({ process_id }: { process_id: string }) => {
    const response = await GET<ILanguageStatsResponse>({
      url: SALINA.VAD.LANGUAGE_STATS,
      params: {
        process_id,
      },
    });
    return response.data;
  };

  return {
    getVADAnalysis,
    reprocessTranscript,
    changeLanguage,
    getLanguageStats,
  };
};

export default vadService;

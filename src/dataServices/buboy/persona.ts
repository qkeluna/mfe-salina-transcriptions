import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IUpdateChatRoomResponsePayload } from '@/lib/typings/IBebotChatroom';
import {
  ICreatePersonaRequestPayload,
  ICreatePersonaResponsePayload,
  IDeletePersonaRequestPayload,
  IPersonaRequestPayload,
  IPersonaResponsePayload,
  IUpdatePersonaRequestPayload,
} from '@/lib/typings/ICreateAgent';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export const useAgentPersonaService = () => {
  const getAllPersonaDao = async (payload?: IPersonaRequestPayload) => {
    const transformedPayload =
      transformPayload<IPersonaRequestPayload>(payload);

    const response = await GET<IPersonaResponsePayload>({
      url: BUBOY.AGENTS.PERSONA.GET_ALL_PERSONA,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getAllPersona = (payload?: IPersonaRequestPayload) => {
    return useQuery<IPersonaResponsePayload, Error>(
      ['persona'],
      () => getAllPersonaDao(payload),
      {
        staleTime: Infinity,
      },
    );
  };

  const createPersona = async (payload: ICreatePersonaRequestPayload) => {
    const transformedPayload =
      transformPayload<ICreatePersonaRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<ICreatePersonaResponsePayload>({
      url: BUBOY.AGENTS.PERSONA.CREATE_PERSONA,
      data: formData,
    });
    return response.data;
  };

  const updatePersona = async (payload: IUpdatePersonaRequestPayload) => {
    const transformedPayload =
      transformPayload<IUpdatePersonaRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<IUpdateChatRoomResponsePayload>({
      url: BUBOY.AGENTS.PERSONA.UPDATE_PERSONA,
      data: formData,
    });
    return response.data;
  };

  const deletePersona = async (payload: IDeletePersonaRequestPayload) => {
    const transformedPayload =
      transformPayload<IDeletePersonaRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await DELETE({
      url: BUBOY.AGENTS.PERSONA.DELETE_PERSONA,
      data: formData,
    });
    return response.data;
  };

  return {
    getAllPersona,
    createPersona,
    updatePersona,
    deletePersona,
  };
};

import { useAxios } from '@/hooks/useAxios';
import { UserData } from '@/lib/typings/IUserDetailsResponse';
import { AUTH } from '@/shared/endpoints/endpoints';

const { PUT } = useAxios();

export const updateUserDetailService = () => {
  const updateUserDetails = async (payload?: Partial<UserData>) => {
    const data = new FormData();

    if (payload?.salina_walkthrough) {
      data.append('salina_walkthrough', payload.salina_walkthrough.toString());
    }

    const response = await PUT({
      url: AUTH.UPDATE,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  };

  return {
    updateUserDetails,
  };
};

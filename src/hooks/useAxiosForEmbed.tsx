import axios, { AxiosResponse } from 'axios';
import { CONFIG } from '@/config/config';
import { IAxios } from '@/lib/typings/IAxios';
import { useSearchParams } from 'react-router-dom';
import newTokenService from '@/dataServices/auth/newToken';
import { useAuthStore } from '@/zustand/stores/authStore';
// import { newTokenService } from '@/dataServices/auth/newToken';

const useAxiosForEmbed = () => {
  const [searchParams] = useSearchParams();
  const accessToken = searchParams.get('t1');

  const { setSalinaToken, salinaToken } = useAuthStore();
  const { getNewToken } = newTokenService();

  const instance = axios.create({
    baseURL: CONFIG.API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  instance.interceptors.request.use(
    (request) => {
      if (
        !request.headers.Authorization &&
        (salinaToken.access_token || accessToken)
      ) {
        request.headers.Authorization = `Bearer ${salinaToken.access_token || accessToken!}`;
      }
      // if (CONFIG.isDevelopment) {
      //   console.log(
      //     `%c ${request?.method} request for ${request.url}\n`,
      //     'color:white;background-color:#fa8c16;padding:5px;border-radius:5px;',
      //     request.data
      //   );
      //   console.log({ params: request.params });
      // }
      return request;
    },
    (error) => {
      // if (CONFIG.isDevelopment) console.log(error);

      return Promise.reject(error);
    },
  );

  instance.interceptors.response.use(
    (response) => {
      // if (CONFIG.isDevelopment) {
      //   console.log(
      //     `%c response from ${response.config.url}\n`,
      //     'color:white;background-color:#1890ff;padding:5px;border-radius:5px;',
      //     response.data
      //   );
      // }

      return response;
    },
    async (error) => {
      if (error.response?.status === 401) {
        try {
          const newToken = await getNewToken();

          window.location.reload();

          setSalinaToken({
            access_token: newToken.access_token,
            refresh_token: newToken.refresh_token,
          });

          const originalRequest = error.config;
          originalRequest.headers.Authorization = `Bearer ${newToken.access_token}`;

          //   return await instance(originalRequest);
        } catch (tokenRefreshError) {
          //   const { removeSalinaToken, removeUser } = useAuthStore.getState();
          //   removeSalinaToken();
          //   removeUser();
          //   return Promise.reject(tokenRefreshError);
        }
      }

      if (error.response) {
        // if (error.response.status === 401) {
        //   ls.remove('user');
        //   // Alert.error('', 'Token expired!. Please Login Again.');
        //   setTimeout(() => {
        //     window.location.reload();
        //   }, 500);
        // }
      }
      // if (CONFIG.isDevelopment) console.log(error);
      return Promise.reject(error);
    },
  );

  const GET = async <R, P = unknown, B = unknown>(
    args: IAxios<P, B> & { signal?: AbortSignal },
  ): Promise<AxiosResponse<R>> => {
    // console.log('args', args);

    // abort api call using signal
    // const { signal, ...rest } = args;

    // const config: AxiosRequestConfig = {
    //   ...rest,
    //   method: 'GET',
    //   signal,
    // };

    // return axios(config);

    return instance({
      ...args,
      method: 'GET',
    });
  };
  const POST = async <R = unknown,>(args: any): Promise<AxiosResponse<R>> => {
    // console.log('args', args);

    // abort api call using signal
    // const { signal, ...rest } = args;

    // const config: AxiosRequestConfig = {
    //   ...rest,
    //   method: 'GET',
    //   signal,
    // };

    // return axios(config);

    return instance({
      ...args,
      method: 'POST',
    });
  };

  return {
    GET,
    POST,
  };
};

export default useAxiosForEmbed;

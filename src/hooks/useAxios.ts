/* eslint-disable import/no-cycle */
/* eslint-disable no-alert */
/* eslint-disable no-console */
import { toast } from '@/components/ui/use-toast';
import { CONFIG } from '@/config/config';
import newTokenService from '@/dataServices/auth/newToken';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { IAxios } from '@/lib/typings/IAxios';
import { AUTH, BEBOT, SALINA } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import Bugsnag from '@bugsnag/js';
import axios, { AxiosResponse } from 'axios'; // AxiosRequestConfig
// import { newTokenService } from '@/dataServices/auth/newToken';

const URL_WITHOUT_TOAST = [
  SALINA.TRANSCRIBE.GET.VIDEO_DETAILS,
  SALINA.TRANSCRIBE.UPLOAD_LINK,
  SALINA.TRANSCRIBE.GET.VIDEO_TRANSLATION,
  SALINA.TRANSCRIBE.GET.TRANSRIPT_TRANSLATION_PARAGRAPH,
  BEBOT.CHATROOM.ROOMS,
  BEBOT.CHAT.HISTORY,
  BEBOT.CHATROOM.CREATE,
  BEBOT.UPLOAD.PROGRESS,
  SALINA.TRANSCRIBE.GET.TRANSLATION_PROGRESS,
];

const errorRoutesWithoutToast = ({
  errorMessage,
  status,
  url,
}: {
  errorMessage: string;
  status: number;
  url: string;
}) => {
  return (
    (status === 403 && errorMessage === 'User not registered') ||
    (status === 404 && URL_WITHOUT_TOAST.includes(url)) ||
    errorMessage === 'No Translated Sentence Found'
  );
};

/**
 * Creates an Axios instance with interceptors for handling requests and responses.
 *
 * The instance includes request interception to attach the authorization token
 * and response interception to handle token expiration and errors.
 *
 * @returns {Object} The Axios instance and methods for making HTTP requests.
 */
export const useAxios = () => {
  const instance = axios.create({
    baseURL: CONFIG.API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  instance.interceptors.request.use(
    (request) => {
      const { salinaToken } = useAuthStore.getState();

      if (salinaToken.access_token) {
        request.headers.Authorization = `Bearer ${salinaToken.access_token}`;
      }

      return request;
    },
    (error) => {
      Bugsnag.notify(error);
      return Promise.reject(error);
    },
  );

  instance.interceptors.response.use(
    async (response) => {
      // try {
      //   const tryNewToken = await newTokenService().getNewToken();

      //   console.log('tryNewToken', tryNewToken);
      // } catch (err) {
      //   const { url } = err.response.config;
      //   console.log('err', url.includes(AUTH.NEW_TOKEN));
      // }
      return response;
    },
    // &&
    //     (error.response?.data?.error === 'Token expired' ||
    //       error.response?.data?.error === 'Token not provided' ||
    //       error.response?.data?.error === 'Invalid token signature' ||
    //       error.response?.data?.error === 'Token invalid' ||
    //       error.response?.data?.detail === 'Could not validate credentials' ||
    //       error.response?.data?.server_response ===
    //         'Could not validate credentials')
    async (error) => {
      if (error.response?.status === 401) {
        try {
          const newToken = await newTokenService().getNewToken();

          const { setSalinaToken } = useAuthStore.getState();
          setSalinaToken({
            access_token: newToken.access_token,
            refresh_token: newToken.refresh_token,
          });

          // Clone original request to avoid modifying the original request configuration
          const originalRequest = { ...error.config };

          // Set the new authorization header
          originalRequest.headers.Authorization = `Bearer ${newToken.access_token}`;

          // Retry the original request with the new token
          return await instance(originalRequest);
        } catch (tokenRefreshError) {
          const { url } = (tokenRefreshError as any).response.config;

          if (!url.includes(AUTH.NEW_TOKEN)) {
            Bugsnag.notify(tokenRefreshError as Error);
            return Promise.reject(tokenRefreshError);
          }

          const { removeSalinaToken, removeUser } = useAuthStore.getState();

          setTimeout(() => {
            removeSalinaToken();
            removeUser();
          }, 1000);

          toast({
            variant: 'destructive',
            title: 'Invalid token, please login again',
          });

          Bugsnag.notify(tokenRefreshError as Error);
          return Promise.reject(tokenRefreshError);
        }
      }

      if (
        !window.navigator.onLine &&
        !error.response &&
        error.code === 'ERR_NETWORK'
      ) {
        alert(`No internet connection (${error.code})

Try:
  · Checking the network cables, modem, and router
  · Reconnecting to Wi-Fi
  · Running Windows Network Diagnostics`);
        window.location.reload();

        Bugsnag.notify(error);
        return Promise.reject(error);
      }

      if (error.response) {
        const { message, serverResponse, detail } =
          extractServerErrorMessage(error);

        const { status } = error.response;
        const { url } = error.response.config;

        if (
          errorRoutesWithoutToast({
            errorMessage: message || serverResponse || detail,
            status,
            url,
          })
        ) {
          Bugsnag.notify(error);
          return Promise.reject(error);
        }

        const toastMessage = message || serverResponse || detail;
        console.log({ toastMessage });

        toast({
          variant: 'destructive',
          title: 'Something went wrong',
          ...(toastMessage && {
            description: toastMessage,
          }),
        });

        return Promise.reject(error);
      }

      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        // ...(toastMessage && {
        //   description: toastMessage,
        // }),
      });

      Bugsnag.notify(error);
      return Promise.reject(error);
    },
  );

  /**
   * Sends a GET request using the Axios instance.
   *
   * @param {IAxios<R, P, B>} args - The arguments for the GET request.
   * @param {IAxios<P, B> & { signal?: AbortSignal }} args - The arguments for the GET request, including optional AbortSignal for cancellation.
   * @returns {Promise<AxiosResponse<R>>} The response from the server.
   */
  const GET = async <R, P = unknown, B = unknown>(
    args: IAxios<P, B> & { signal?: AbortSignal },
  ): Promise<AxiosResponse<R>> => {
    return instance({
      ...args,
      method: 'GET',
    });
  };

  /**
   * Sends a POST request using the Axios instance.
   *
   * @param {Object} args - The arguments for the POST request.
   * @returns {Promise<AxiosResponse<R>>} The response from the server.
   */
  const POST = async <R>(args: any): Promise<AxiosResponse<R>> => {
    return instance({
      ...args,
      method: 'POST',
    });
  };

  /**
   * Sends a PUT request using the Axios instance.
   *
   * @param {IAxios<P, B>} args - The arguments for the PUT request.
   * @returns {Promise<AxiosResponse>} The response from the server.
   */
  const PUT = async <P, B>(args: IAxios<P, B>): Promise<AxiosResponse> => {
    return instance({
      ...args,
      method: 'PUT',
    });
  };

  /**
   * Sends a DELETE request using the Axios instance.
   *
   * @param {IAxios<P, B>} args - The arguments for the DELETE request.
   * @returns {Promise<AxiosResponse>} The response from the server.
   */
  const DELETE = async <P, B>(args: IAxios<P, B>): Promise<AxiosResponse> => {
    return instance({
      ...args,
      method: 'DELETE',
    });
  };

  return {
    instance,
    GET,
    POST,
    PUT,
    DELETE,
  };
};

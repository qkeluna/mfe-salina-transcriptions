/* eslint-disable no-alert */
/* eslint-disable no-console */

import { CONFIG } from "@/config/config";
import { IAxios } from "@/lib/types/IAxios";
import axios, { AxiosResponse } from "axios"; // AxiosRequestConfig

export const useAxios = () => {
  const salinaToken = JSON.parse(
    localStorage.getItem("unified_salina_user") || ""
  );
  const accessToken =
    salinaToken !== "" ? salinaToken.state.salinaToken.access_token : "";
  const instance = axios.create({
    baseURL: CONFIG.API_URL,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  instance.interceptors.request.use(
    (request) => {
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
    }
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
    (error) => {
      if (
        !window.navigator.onLine &&
        !error.response &&
        error.code === "ERR_NETWORK"
      ) {
        alert(`No internet connection (${error.code})

Try:
  · Checking the network cables, modem, and router
  · Reconnecting to Wi-Fi
  · Running Windows Network Diagnostics`);
        window.location.reload();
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
    }
  );

  const GET = async <R, P = unknown, B = unknown>(
    args: IAxios<P, B> & { signal?: AbortSignal },
    temporaryAccessToken?: string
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

    if (temporaryAccessToken) {
      return instance({
        ...args,
        method: "GET",
        headers: {
          Authorization: `Bearer ${temporaryAccessToken}`,
        },
      });
    }

    return instance({
      ...args,
      method: "GET",
    });
  };
  const POST = async <R>(args: any): Promise<AxiosResponse<R>> => {
    // try {
    //   return await instance({
    //     ...args,
    //     method: 'POST',
    //   });
    // } catch (e) {
    //   throw e;
    // }
    return instance({
      ...args,
      method: "POST",
    });
  };

  const PUT = async <P, B>(args: IAxios<P, B>): Promise<AxiosResponse> => {
    return instance({
      ...args,
      method: "PUT",
    });
  };

  const DELETE = async <P, B>(args: IAxios<P, B>): Promise<AxiosResponse> => {
    return instance({
      ...args,
      method: "DELETE",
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


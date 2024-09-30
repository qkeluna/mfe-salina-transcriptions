import {
  CreateProcessIDPayloadInterface,
  CreateUploadLinksRequestPayloadInterface,
  ICompeteUploadRequestPayload,
  IProcessVideoRequestPayload,
} from "@/schema/uploads";
import sign from "jwt-encode";
import Axios from "axios";
import { TRANSCODER } from "@/endpoints/endpoints";
import { CONFIG } from "@/config/config";
import axios from "axios";

async function CreateProcessIDRequest(
  payload: CreateProcessIDPayloadInterface
) {
  const encodedToken = sign(payload, CONFIG.ACCESS_SECRET);

  return await Axios.post(
    `${TRANSCODER.CREATE_PROCESS_ID}`,
    {
      token: encodedToken,
    },
    {
      headers: {
        Authorization: `Bearer ${payload.primary_access_token}`,
      },
    }
  )
    .then((response) => {
      return response;
    })
    .catch((error) => {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data.error);
      } else {
        throw new Error(error);
      }
    });
}

async function GetUploadLinksRequest(
  payload: CreateUploadLinksRequestPayloadInterface
) {
  const encodedToken = sign(payload, CONFIG.ACCESS_SECRET);

  return await Axios.get(`${TRANSCODER.UPLOAD_VIDEO}?token=${encodedToken}`, {
    headers: {
      Authorization: `Bearer ${payload.primary_access_token}`,
    },
  })
    .then((response) => {
      return response;
    })
    .catch((error) => {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data.error);
      } else {
        throw new Error(error);
      }
    });
}

async function CompleteUploadRequest(payload: ICompeteUploadRequestPayload) {
  const encodedToken = sign(payload, CONFIG.ACCESS_SECRET);
  const formdata = new FormData();
  formdata.append("token", encodedToken);

  return await Axios.post(`${TRANSCODER.COMPLETE_UPLOAD}`, formdata, {
    headers: {
      Authorization: `Bearer ${payload.primary_access_token}`,
    },
  })
    .then((response) => {
      return response;
    })
    .catch((error) => {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data.error);
      } else {
        throw new Error(error);
      }
    });
}

async function ProcessVideoRequest(payload: IProcessVideoRequestPayload) {
  const encodedToken = sign(payload, CONFIG.ACCESS_SECRET);
  const formdata = new FormData();
  formdata.append("token", encodedToken);

  return await Axios.post(`${TRANSCODER.PROCESS_VDEO}`, formdata, {
    headers: {
      Authorization: `Bearer ${payload.primary_access_token}`,
    },
  })
    .then((response) => {
      return response;
    })
    .catch((error) => {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data.error);
      } else {
        throw new Error(error);
      }
    });
}

async function PromisedUploadRequest(url: string, file: any) {
  return await Axios.put(`${url}`, file, {
    headers: {
      "Content-Type": "application/binary",
    },
  })
    .then((response) => {
      // console.log("ETag", response.headers['etag']);
      if (response.headers) {
        return response.headers["etag"];
      }
    })
    .catch((err) => {
      throw new Error(err);
    });
}

export {
  // UploadFile,
  CreateProcessIDRequest,
  GetUploadLinksRequest,
  PromisedUploadRequest,
  CompleteUploadRequest,
  ProcessVideoRequest,
};


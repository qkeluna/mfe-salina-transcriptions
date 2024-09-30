import { CONFIG } from "@/config/config";

export const ENDPOINTS = {
  GET_USER_DETAILS: `${CONFIG.API_URL}/user/me`,
  NEW_TOKEN: `${CONFIG.API_URL}/auth/v1/auth/new_tokens`,
};

export const TRANSCODER = {
  CREATE_PROCESS_ID: `${CONFIG.API_URL}/transcribed/process_id`,
  UPLOAD_VIDEO: `${CONFIG.API_URL}/transcribed/upload_file`,
  COMPLETE_UPLOAD: `${CONFIG.API_URL}/transcribed/complete_upload`,
  PROCESS_VDEO: `${CONFIG.API_URL}/transcribed/process_video`,
};

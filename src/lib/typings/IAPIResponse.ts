export type APIResponse<T> = {
  success: boolean;
  server_response: string;
  data?: T;
};

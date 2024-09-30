export const CONFIG = {
  API_URL: import.meta.env.VITE_API_URL || "",
  BEBOT_API_URL: import.meta.env.VITE_BEBOT_API_URL || "",
  ACCESS_SECRET: import.meta.env.VITE_APP_API_ACCESS_TOKEN_SECRET || "",
  BASENAME: import.meta.env.VITE_APP_BASENAME,
  APP_VERSION: import.meta.env.VITE_APP_VERSION || "",
  WS_URL: import.meta.env.VITE_WS_BASE_URL || "wss://dl-staging.salina.page/v1",
  SALINA_URL: import.meta.env.VITE_SALINA_URL,
};

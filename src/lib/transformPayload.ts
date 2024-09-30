import sign from "jwt-encode";
import { CONFIG } from "@/config/config";
import { jwtDecode } from "jwt-decode";

export const transformPayload = <T>(
  access_token: string,
  payload?: T
): string => {
  const data = {
    ...payload,
    access_token: access_token,
  };

  const jwt = sign(data, CONFIG.ACCESS_SECRET);
  return jwt;
};

export function decodeToken<T>(token?: string | null): T | null {
  if (!token) return null;

  return jwtDecode(token);
}

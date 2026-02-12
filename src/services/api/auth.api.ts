import { apiClient } from "./axios.client";
import {
  MagicLoginRequestPayload,
  AuthResponse,
  GuestLoginPayload,
  MagicLoginResponse,
  ExchangeTokenPayload,
} from "@/domain/models/Auth";

export const authApi = {
  requestMagicLink: async (
    payload: MagicLoginRequestPayload,
  ): Promise<MagicLoginResponse> => {
    const res = await apiClient.post(
      "/api/v1/auth/magic-login-request",
      payload,
    );
    return res.data;
  },

  exchangeToken: async (
    payload: ExchangeTokenPayload,
  ): Promise<AuthResponse> => {
    const res = await apiClient.post("/api/v1/auth/exchange-token", payload);
    return res.data;
  },

  updatePushToken: async (
    payload: { expo_push_token: string },
  ): Promise<void> => {
    await apiClient.patch("/api/v1/users/me/push-token", payload);
  },

  logout: async (): Promise<void> => {
    await apiClient.post("/api/v1/auth/logout");
  },
};

export async function guestLoginApi(payload: GuestLoginPayload) {
  const res = await apiClient.post("/api/v1/auth/guest", payload);
  return res.data;
}

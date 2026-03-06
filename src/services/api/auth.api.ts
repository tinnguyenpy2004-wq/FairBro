import { apiClient } from "./axios.client";
import {
  MagicLoginRequestPayload,
  MagicLoginResponse,
  ExchangeTokenPayload,
  AuthResponse,
  GuestLoginPayload,
  GuestAuthResponse,
  UserProfile,
} from "@/domain/models/Auth";

/**
 * Helper unwrap axios response
 */
async function unwrap<T>(
  promise: Promise<{ data: T }>
): Promise<T> {
  const { data } = await promise;
  return data;
}

export const authApi = {
  /**
   * Request magic login link
   */
  requestMagicLink: (
    payload: MagicLoginRequestPayload
  ): Promise<MagicLoginResponse> =>
    unwrap(
      apiClient.post<MagicLoginResponse>(
        "/api/v1/auth/magic-login-request",
        payload
      )
    ),

  /**
   * Exchange token after magic link
   */
  exchangeToken: (
    payload: ExchangeTokenPayload
  ): Promise<AuthResponse> =>
    unwrap(
      apiClient.post<AuthResponse>(
        "/api/v1/auth/exchange-token",
        payload
      )
    ),

  /**
   * Guest login
   */
  guestLoginApi: (
    payload: GuestLoginPayload
  ): Promise<GuestAuthResponse> =>
    unwrap(
      apiClient.post<GuestAuthResponse>(
        "/api/v1/auth/guest",
        payload
      )
    ),

  /**
   * Update device push token
   */
  updatePushToken: (payload: {
    expo_push_token: string;
    device_id: string;
    platform: string;
  }): Promise<void> =>
    apiClient.patch(
      "/api/v1/users/me/push-token",
      payload
    ).then(() => { }),

  /**
   * Refresh Token
   */
  refreshTokenApi: (
    payload: { refresh_token: string }
  ): Promise<AuthResponse> =>
    unwrap(
      apiClient.post<AuthResponse>(
        "/api/v1/auth/refresh",
        payload
      )
    ),

  /**
   * Logout
   */
  logout: (): Promise<void> =>
    apiClient.post("/api/v1/auth/logout").then(() => { }),
};
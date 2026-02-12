export interface MagicLoginRequestPayload {
  email: string;
  full_name: string;
}

export interface MagicLoginResponse {
  message: string;
}

export interface ExchangeTokenPayload {
  token: string;
  device_uuid: string;
  expo_push_token: string;
  platform: string;
  device_id?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: any;
}

export type GuestLoginPayload = {
  full_name: string;
  device_id: string;
};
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
  device_uuid: string,
  expo_push_token: string,
  platform: string
}

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  user?: {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
}

export interface GuestAuthResponse {
  token: string;
  user_id: string;
  full_name: string;
}

export type GuestLoginPayload = {
  full_name: string;
  device_id: string;
};
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  role?: string;
  created_at?: string;
}
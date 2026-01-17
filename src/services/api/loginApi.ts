// src/services/api/auth.api.ts
import { apiClient } from "./axios.client";

export async function loginApi(email: string, password: string) {
  const res = await apiClient.post("/api/v1/auth/login", {
    email,
    password,
  });

  return res.data;
}
// src/services/api/types.ts
export type LoginResponse = {
  user_id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  is_guest: boolean;
  token: {
    access_token: string;
    refresh_token: string;
    token_type: string;
  };
};

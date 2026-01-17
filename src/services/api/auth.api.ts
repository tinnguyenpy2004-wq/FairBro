// src/services/api/auth.api.ts
import { apiClient } from "./axios.client";
import { LoginResponse } from "./loginApi";

export async function loginApi(
  email: string,
  password: string
): Promise<LoginResponse> {
  const res = await apiClient.post("/api/v1/auth/login", {
    email,
    password,
  });

  return res.data;
}

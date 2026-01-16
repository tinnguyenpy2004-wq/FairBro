import { User } from "src/domain/models/User";
import { apiClient } from "./axios.client";

export async function loginApi(
  account: string,
  password: string
): Promise<User> {
  // fake delay
  await new Promise((r) => setTimeout(r, 800));

  if (account === "admin" && password === "123456") {
    return {
      id: "1",
      name: "Admin",
      email: "admin@fairbro.app",
    };
  }

  throw new Error("Invalid credentials");
}
export async function forgotPasswordApi(email: string) {
  try {
    const res = await apiClient.post("/api/v1/auth/forgot-password", {
      email,
    });

    return res.data; // { message: string }
  } catch (err: any) {
    const data = err.response?.data;

    // ❌ 422 là validate email
    if (err.response?.status === 422) {
      throw new Error("Email không hợp lệ");
    }

    console.error("FORGOT PASSWORD SYSTEM ERROR:", data);
    throw new Error("Không thể gửi yêu cầu. Vui lòng thử lại.");
  }
}

export type GuestLoginPayload = {
  full_name: string;
  device_id: string;
};

export async function guestLoginApi(payload: GuestLoginPayload) {
  const res = await apiClient.post("/api/v1/auth/guest", payload);
  return res.data;
}

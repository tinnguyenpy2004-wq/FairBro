import { apiClient } from "@/services/api/axios.client";

export async function loginApi(email: string, password: string) {
  try {
    const res = await apiClient.post("/api/v1/auth/login", {
      email,
      password,
    });

    return res.data; // đúng swagger
  } catch (err: any) {
    const status = err.response?.status;
    const data = err.response?.data;

    // 🟡 Case nghiệp vụ: sai email / password
    if (status === 401) {
      console.warn("LOGIN FAILED:", data?.message);
      throw new Error(data?.message || "Invalid email or password");
    }

    // 🔴 Case hệ thống: 5xx / network / unexpected
    console.error("LOGIN API SYSTEM ERROR:", {
      status,
      data,
      message: err.message,
    });

    throw new Error("Something went wrong. Please try again later.");
  }
}

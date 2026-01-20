import axios from "axios";
import { API_BASE_URL } from "@/config/env";
import { TokenManager } from "@/services/api/token.manager";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  // ❌ KHÔNG set Content-Type mặc định
});

/* ================= REQUEST ================= */

apiClient.interceptors.request.use(
  (config) => {
    const token = TokenManager.getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 🚨 QUAN TRỌNG: FormData → để Axios tự set Content-Type + boundary
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    console.log("➡️ API REQUEST:", {
      url: config.url,
      method: config.method,
      hasToken: !!token,
      isFormData: config.data instanceof FormData,
    });

    return config;
  },
  (error) => Promise.reject(error),
);

/* ================= RESPONSE ================= */

apiClient.interceptors.response.use(
  (response) => {
    console.log("✅ API RESPONSE:", response.data);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Retry once if network error (status undefined)
    if (
      originalRequest &&
      !originalRequest._retry &&
      (!error.response || error.response.status === undefined)
    ) {
      console.log("🔄 Retrying request due to Network Error:", originalRequest.url);
      originalRequest._retry = true;
      try {
        return await apiClient(originalRequest);
      } catch (retryError) {
        return Promise.reject(retryError);
      }
    }

    console.error("❌ API ERROR:", {
      url: error?.config?.url,
      status: error?.response?.status,
      data: error?.response?.data,
      message: error.message,
    });

    return Promise.reject(error);
  },
);

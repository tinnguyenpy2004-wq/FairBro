import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/config/env";
import { TokenManager } from "@/services/api/token.manager";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

/* ================= REQUEST ================= */

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await TokenManager.getToken();

    // Gắn token
    if (token && config.headers) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }

    // Fix FormData
    if (config.data instanceof FormData && config.headers) {
      config.headers.delete("Content-Type");
    }

    // Gắn thời gian bắt đầu request
    (config as any).metadata = {
      startTime: new Date().getTime(),
    };

    console.groupCollapsed(
      `➡️ [REQUEST] ${config.method?.toUpperCase()} ${config.url}`
    );

    console.log("Base URL:", config.baseURL);
    console.log("Has Token:", !!token);
    console.log("Is FormData:", config.data instanceof FormData);
    console.log("Params:", config.params);
    console.log("Body:", config.data ?? "No body");

    console.groupEnd();

    return config;
  },
  (error) => {
    console.error("❌ REQUEST ERROR:", error);
    return Promise.reject(error);
  }
);

/* ================= RESPONSE ================= */

apiClient.interceptors.response.use(
  (response) => {
    const metadata = (response.config as any).metadata;
    const duration = metadata
      ? new Date().getTime() - metadata.startTime
      : 0;

    console.groupCollapsed(
      `✅ [RESPONSE] ${response.config.method?.toUpperCase()} ${response.config.url}`
    );

    console.log("Status:", response.status);
    console.log("Duration:", `${duration}ms`);
    console.log("Data:", response.data);

    console.groupEnd();

    return response;
  },
  async (error: AxiosError) => {
    const originalRequest: any = error.config;
    const status = error.response?.status;

    const metadata = originalRequest?.metadata;
    const duration = metadata
      ? new Date().getTime() - metadata.startTime
      : 0;

    console.groupCollapsed(
      `🚨 [ERROR] ${originalRequest?.method?.toUpperCase()} ${originalRequest?.url}`
    );

    console.log("Duration:", `${duration}ms`);

    if (!error.response) {
      console.error("📡 Network Error / Server unreachable");
      console.error("Message:", error.message);
    } else if (status === 401) {
      console.warn("🔐 401 Unauthorized");
      console.warn("Response:", error.response.data);
    } else if (status && status >= 500) {
      console.error("🔥 Server Error:", status);
      console.error("Response:", error.response.data);
    } else {
      console.warn("⚠️ Client Error:", status);
      console.warn("Response:", error.response?.data);
    }

    console.groupEnd();

    return Promise.reject(error);
  }
);
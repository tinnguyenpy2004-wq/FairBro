import axios from "axios";
import { API_BASE_URL } from "@/config/env";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// LOG REQUEST
apiClient.interceptors.request.use(
  (config) => {
    console.log("➡️ API REQUEST:", {
      url: config.url,
      method: config.method,
      data: config.data,
    });
    return config;
  },
  (error) => Promise.reject(error)
);

// LOG RESPONSE + ERROR
apiClient.interceptors.response.use(
  (response) => {
    console.log("✅ API RESPONSE:", response?.data ?? response);
    return response;
  },
  (error) => {
    console.error("❌ API ERROR:", {
      url: error?.config?.url ?? "unknown",
      status: error?.response?.status ?? "unknown",
      data: error?.response?.data ?? error?.message ?? "unknown error",
    });
    return Promise.reject(error);
  }
);

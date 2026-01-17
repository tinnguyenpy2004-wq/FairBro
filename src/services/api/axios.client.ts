// src/services/api/axios.client.ts
import axios from "axios";
import { API_BASE_URL } from "@/config/env";
import { useAuthStore } from "@/services/store/auth.store";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

/* ================= REQUEST ================= */

apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log("➡️ API REQUEST:", {
      url: config.url,
      method: config.method,
      hasToken: !!token,
      data: config.data,
    });

    return config;
  },
  (error) => Promise.reject(error)
);

/* ================= RESPONSE ================= */

apiClient.interceptors.response.use(
  (response) => {
    console.log("✅ API RESPONSE:", response.data);
    return response;
  },
  (error) => {
    console.error("❌ API ERROR:", {
      url: error?.config?.url,
      status: error?.response?.status,
      data: error?.response?.data,
    });

    return Promise.reject(error);
  }
);

import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/config/env";
import { TokenManager } from "@/services/api/token.manager";
import { getDeviceId } from "@/utils/device";

// Global state for token refresh
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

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
    console.log("Status:", status);
    console.log("Duration:", `${duration}ms`);

    // --- Token Refresh Logic ---
    if (status === 401 && !originalRequest._retry && originalRequest.url !== "/api/v1/auth/refresh" && originalRequest.url !== "/api/v1/auth/exchange-token" && originalRequest.url !== "/api/v1/auth/guest") {
      console.warn("🔐 401 Unauthorized - Attempting to refresh token...");
      
      if (isRefreshing) {
        // Nếu đang refresh, gom các request bị lỗi vào hàng đợi (queue)
        try {
          const token = await new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          });
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axios(originalRequest);
        } catch (err) {
          return Promise.reject(err);
        }
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await TokenManager.getRefreshToken();
        
        if (!refreshToken) {
          console.warn("No refresh token found. Trying guest re-auth...");
          
          // Try to re-authenticate as guest with the same device_id
          try {
            const deviceId = await getDeviceId();
            const guestResponse = await axios.post(`${API_BASE_URL}/api/v1/auth/guest`, {
              full_name: "Guest",
              device_id: deviceId,
            });
            
            const newToken = guestResponse.data.token || guestResponse.data.access_token;
            if (newToken) {
              await TokenManager.setToken(newToken, guestResponse.data.refresh_token || null);
              processQueue(null, newToken);
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return axios(originalRequest);
            }
          } catch (guestErr) {
            console.error("Guest re-auth also failed:", guestErr);
          }
          
          throw new Error("No refresh token and guest re-auth failed");
        }

        // Gọi trực tiếp axios thay vì apiClient/authApi để tránh lặp vô hạn hoặc circular dependency
        const response = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
          refresh_token: refreshToken
        });

        const newAccessToken = response.data.access_token;
        const newRefreshToken = response.data.refresh_token;

        // Lưu token mới
        await TokenManager.setToken(newAccessToken, newRefreshToken);

        // Chạy lại các request đang đợi
        processQueue(null, newAccessToken);

        // Gắn token mới vào request hiện tại và chạy lại
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axios(originalRequest);

      } catch (refreshError) {
        console.log("ℹ️ Token Refresh Failed:", refreshError);
        processQueue(refreshError, null);
        
        // Refresh token cũng lỗi -> Đăng xuất (xử lý ở auth.store.ts hoặc interceptor)
        // Thay vì import useAuthStore gây vòng lặp, ta có thể clear token.
        // Zustand store 'restoreSession' hoặc UI listners sẽ tự catch lỗi này và gọi logoutAsGuest.
        await TokenManager.clear();
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
        console.groupEnd();
      }
    }

    if (!error.response) {
      console.error("📡 Network Error / Server unreachable");
      console.error("Message:", error.message);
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
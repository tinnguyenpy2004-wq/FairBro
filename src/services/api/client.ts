import axios from "axios";
import { useAuthStore } from "@/services/store/auth.store";

// Base URL for backend - can be overridden via process.env.API_URL
const BASE_URL = process.env.API_URL || "http://10.0.2.2:8000";

const client = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token && config && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    // unwrap common error shapes
    const resp = error?.response?.data;
    let message = error?.message ?? "Request failed";
    if (resp && typeof resp === "object") {
      if (resp.message) message = resp.message;
      if (resp.data && resp.data.message) message = resp.data.message;
    }
    error.message = message;
    return Promise.reject(error);
  }
);

export default client;

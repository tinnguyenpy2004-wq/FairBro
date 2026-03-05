// src/services/sse/connect.ts (hoặc file tương tự)
import { EventSourcePolyfill } from "event-source-polyfill";
import { useAuthStore } from "@/services/store/auth.store";
import { TokenManager } from "@/services/api/token.manager";
import { handleEvent } from "./handler";

let es: EventSourcePolyfill | null = null;
let retryTimer: NodeJS.Timeout | null = null;

let sseHandler: ((event: any) => void) | null = null;

export function registerSSEHandler(handler: (event: any) => void) {
  sseHandler = handler;
  console.log("📡 SSE Handler registered");
}

export async function connectSSE() {
  if (es) return;

  // Try Zustand store first
  let token = useAuthStore.getState().token;
  
  // Fallback to AsyncStorage (important on app start before store fully hydrates)
  if (!token) {
    token = await TokenManager.getToken() || undefined;
  }

  if (!token) {
    console.log("🟡 [SSE] No token available, will not connect.");
    return;
  }

  const url = `${process.env.EXPO_PUBLIC_API_BASE_URL}/api/v1/events/`;
  console.log("🟢 [SSE] Attempting connection to:", url);
  console.log("🔑 [SSE] Token check:", token.substring(0, 10) + "...");

  es = new EventSourcePolyfill(url, {
    headers: { Authorization: `Bearer ${token}` },
    heartbeatTimeout: 45000, // 45s, tránh timeout sớm
  });

  es.onopen = () => {
    console.log("🟢 SSE đã mở kết nối");
  };

  es.onmessage = (e) => {
    if (!e.data || e.data.trim() === "") return;

    // Guide dùng JSON thuần trong data, nên parse trực tiếp
    try {
      const event = JSON.parse(e.data);

      // Xử lý ping riêng để tránh parse lỗi
      if (event.event_type === "ping") {
        console.log("📡 Ping từ server");
        return;
      }

      console.log("📩 Nhận event SSE:", event);
      if (sseHandler) {
        sseHandler(event);
      } else {
        handleEvent(event); // fallback
      }
    } catch (err) {
      console.error("Lỗi parse JSON từ SSE:", err, "Data:", e.data);
    }
  };

  es.onerror = (err: any) => {
    console.log("🔴 SSE lỗi chi tiết:", {
      message: err.message,
      type: err.type,
      status: err.status,
      readyState: es?.readyState
    });
    disconnectSSE();

    // Không tự động kết nối lại nếu bị lỗi 401 (Unauthorized)
    if (err.status === 401) {
      console.log("🚫 SSE Token bị từ chối (401). Dừng kết nối lại.");
      return;
    }

    // Reconnect với backoff đơn giản
    const delay = Math.min(5000 * Math.pow(1.5, (retryTimer ? 1 : 0)), 60000);
    console.log(`Thử kết nối lại sau ${delay / 1000}s`);
    retryTimer = setTimeout(connectSSE, delay);
  };
}

export function disconnectSSE() {
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
  if (es) {
    es.close();
    es = null;
  }
  console.log("🔴 SSE đã ngắt kết nối");
}
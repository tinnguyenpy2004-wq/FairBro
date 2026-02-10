import * as Notifications from "expo-notifications";
import Constants from "expo-constants"; // Thêm import này
import { apiClient } from "@/services/api/axios.client";
import { getDeviceId } from "@/utils/device";
import { Platform } from "react-native";

export async function setupNotificationChannels() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("important-events", {
      name: "Sự kiện quan trọng",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      sound: "default",
    });
    console.log("Notification channel 'important-events' created");
  }
}

export async function registerPushToken() {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    let finalStatus = status;

    if (status !== "granted") {
      const { status: requestStatus } = await Notifications.requestPermissionsAsync();
      finalStatus = requestStatus;
    }

    if (finalStatus !== "granted") {
      console.warn("Notification permissions not granted");
      return null;
    }

    // Lấy projectId từ EAS config (bắt buộc cho dev build)
    const projectId = Constants?.expoConfig?.extra?.eas?.projectId;
    console.log("Using EAS projectId for token:", projectId);
    if (!projectId) {
      console.error("EAS projectId not found in app.json/app.config.js");
      return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenData.data;


    console.log("Expo Push Token registered:", token); // Copy cái này để test

    const deviceId = await getDeviceId();
    console.log("Device ID retrieved:", deviceId);

    const payload = {
      expo_push_token: token,
      device_id: deviceId,
      device_uuid: deviceId, // Thường dùng chung với deviceId hoặc lấy ID riêng
      platform: Platform.OS, // Sẽ gửi lên 'android' hoặc 'ios'
    };
    console.log("Sending full payload to server:", JSON.stringify(payload));

    await apiClient.patch("/api/v1/users/me/push-token", payload);

    console.log("Token sent to server successfully");
    return token;
  } catch (error) {
    console.error("Push token registration failed:", error);
    return null;
  }
}

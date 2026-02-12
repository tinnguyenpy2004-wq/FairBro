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
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Failed to get push token for push notification!");
      return null;
    }

    console.log("🔥 [NOTIF] Registering push token...");
    const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (!projectId) {
      console.error("❌ [NOTIF] Project ID not found in Constants");
      return null;
    }
    console.log("ℹ️ [NOTIF] Using Project ID:", projectId);

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId,
    });
    const token = tokenData.data;
    console.log("✅ [NOTIF] Expo Push Token obtained:", token);

    // Lấy thêm Device Token (FCM) để test trực tiếp trên Firebase Console
    let fcmToken = null;
    try {
      const deviceTokenData = await Notifications.getDevicePushTokenAsync();
      fcmToken = deviceTokenData.data;
      console.log("✅ [NOTIF] Native FCM Token:", fcmToken);
    } catch (e) {
      console.warn("⚠️ [NOTIF] Could not get Native FCM Token:", e);
    }

    // Payload theo đúng snippet BE cung cấp: PATCH /api/v1/users/me/push-token
    const payload = {
      expo_push_token: token,
    };

    console.log("📤 [NOTIF] Sending push token to server:", JSON.stringify(payload));

    await apiClient.patch("/api/v1/users/me/push-token", payload);
    console.log("🚀 [NOTIF] Push token updated successfully");

    return token;
  } catch (error) {
    console.error("Error registering push token:", error);
    return null;
  }
}

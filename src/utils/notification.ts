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

    const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (!projectId) {
      console.error("Project ID not found");
      return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId,
    });
    const token = tokenData.data;
    console.log("Expo Push Token:", token);

    // Lấy thêm Device Token (FCM) để test trực tiếp trên Firebase Console
    const deviceTokenData = await Notifications.getDevicePushTokenAsync();
    console.log("Native FCM Token:", deviceTokenData.data);

    // Payload theo đúng schema API user cung cấp
    const payload = {
      expo_push_token: token,
    };

    console.log("Sending payload to server:", JSON.stringify(payload));
    await apiClient.patch("/api/v1/users/me/push-token", payload);
    console.log("Token sent to server successfully");

    // TEST: Gửi một thông báo local ngay lập tức để kiểm tra engine
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Hệ thống thông báo 🔔",
        body: "Chào anh! Hệ thống thông báo đã sẵn sàng.",
        data: { test: true },
      },
      trigger: null,
    });
    console.log("Test local notification scheduled");

    return token;
  } catch (error) {
    console.error("Error registering push token:", error);
    return null;
  }
}

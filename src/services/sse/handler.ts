// src/services/sse/handler.ts
import * as Notifications from "expo-notifications";
import Toast from "react-native-toast-message";

export function handleEvent(event: any) {
  console.log("🎯 Xử lý event:", event);

  const { event_type, data = {}, message = "", actor_name = "Ai đó" } = event;

  switch (event_type) {
    case "member_joined":
      const groupName = data.group_name || "nhóm";
      const memberName = actor_name || data.member_name || "Ai đó";

      Notifications.scheduleNotificationAsync({
        content: {
          title: "Thành viên mới! 🎉",
          body: `${memberName} vừa vào ${groupName}`,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 1,
          repeats: false,
        },
      });

      Toast.show({
        type: "success",
        text1: "Thành viên mới",
        text2: `${memberName} → ${groupName}`,
      });
      break;

    case "new_transaction":
      const amount = data.amount?.toLocaleString("vi-VN") || "?";
      const creator = actor_name || "Ai đó";

      Notifications.scheduleNotificationAsync({
        content: {
          title: "Chi tiêu mới 💰",
          body: `${creator}: ${message || `Thêm ${amount}đ`}`,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 1,
          repeats: false,
        },
      });

      Toast.show({
        type: "info",
        text1: "Chi tiêu mới",
        text2: `${amount}đ • ${creator}`,
      });
      break;

    // Thêm case payment_request, settlement_confirmed tương tự

    default:
      console.log("⚠️ Event không xác định:", event_type);
  }
}
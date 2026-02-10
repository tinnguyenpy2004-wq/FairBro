import * as Notifications from "expo-notifications";
import Toast from "react-native-toast-message";
import { AppState } from "react-native";

export function handleEvent(event: any) {
  const { event_type, data = {}, message = "", actor_name = "Ai đó" } = event;
  const isForeground = AppState.currentState === "active";

  if (!isForeground) return; // 👈 background để push xử lý

  switch (event_type) {
    case "member_joined": {
      const groupName = data.group_name || "nhóm";
      const memberName = actor_name || data.member_name || "Ai đó";

      Notifications.scheduleNotificationAsync({
        content: {
          title: "Thành viên mới! 🎉",
          body: `${memberName} vừa vào ${groupName}`,
          sound: true,
          // @ts-ignore
          android: {
            channelId: "important-events",
          },
        },
        trigger: null,
      });

      Toast.show({
        type: "success",
        text1: "Thành viên mới",
        text2: `${memberName} → ${groupName}`,
      });
      break;
    }

    case "new_transaction": {
      const amount = data.amount?.toLocaleString("vi-VN") || "?";
      const creator = actor_name || "Ai đó";

      Notifications.scheduleNotificationAsync({
        content: {
          title: "Chi tiêu mới 💰",
          body: `${creator}: ${message || `Thêm ${amount}đ`}`,
          sound: true,
          // @ts-ignore
          android: {
            channelId: "important-events",
          },
        },
        trigger: null,
      });

      Toast.show({
        type: "info",
        text1: "Chi tiêu mới",
        text2: `${amount}đ • ${creator}`,
      });
      break;
    }
  }
}

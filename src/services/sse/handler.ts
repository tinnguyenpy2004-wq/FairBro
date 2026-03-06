import * as Notifications from "expo-notifications";
import Toast from "react-native-toast-message";
import { AppState } from "react-native";

export function handleEvent(event: any) {
  const { event_type, data = {}, message = "", actor_name = "Ai đó" } = event;
  const isForeground = AppState.currentState === "active";

  console.log("🔍 [SSE Handler] Received event:", event_type, "State:", AppState.currentState);

  if (!isForeground) {
    console.log("ℹ️ [SSE Handler] Ignored (App in background, Push should handle)");
    return;
  }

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
            channelId: "default",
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
            channelId: "default",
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

    case "payment_request": {
      const amount = data.amount?.toLocaleString("vi-VN") || "?";
      const creator = actor_name || "Server";

      Notifications.scheduleNotificationAsync({
        content: {
          title: "Yêu cầu thanh toán 💳",
          body: `${creator} yêu cầu trả ${amount}đ`,
          sound: true,
          // @ts-ignore
          android: { channelId: "default" },
        },
        trigger: null,
      });

      Toast.show({
        type: "info",
        text1: "Yêu cầu thanh toán",
        text2: `${amount}đ từ ${creator}`,
      });
      break;
    }

    case "settlement_confirmed": {
      const creator = actor_name || "Server";

      Notifications.scheduleNotificationAsync({
        content: {
          title: "Thanh toán hoàn tất ✅",
          body: `${creator} đã xác nhận thanh toán`,
          sound: true,
          // @ts-ignore
          android: { channelId: "default" },
        },
        trigger: null,
      });

      Toast.show({
        type: "success",
        text1: "Xác nhận thanh toán",
        text2: `Đã xong bởi ${creator}`,
      });
      break;
    }
  }
}

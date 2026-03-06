import { Linking, Platform } from "react-native";
import * as IntentLauncher from "expo-intent-launcher";
import Toast from "react-native-toast-message";

export const useCheckEmail = () => {
  const openMailApp = async () => {
    try {
      if (Platform.OS === "android") {
        await IntentLauncher.startActivityAsync("android.intent.action.MAIN", {
          category: "android.intent.category.APP_EMAIL",
        });
        return;
      }

      if (Platform.OS === "ios") {
        try {
          await Linking.openURL("googlegmail://");
          return;
        } catch {
          try {
            await Linking.openURL("message://");
            return;
          } catch {
            await Linking.openURL("mailto:");
            return;
          }
        }
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể mở ứng dụng mail",
      });
    }
  };

  const handleResend = () => {
    Toast.show({
      type: "info",
      text1: "Coming Soon !",
      position: "bottom",
      visibilityTime: 2000,
    });
  };

  return {
    openMailApp,
    handleResend,
  };
};

import { Linking, Platform } from "react-native";
import Toast from "react-native-toast-message";

export const useCheckEmail = () => {
  const openMailApp = async () => {
    try {
      
      if (Platform.OS === "ios") {
        const gmailUrl = "googlegmail://";
        const canOpen = await Linking.canOpenURL(gmailUrl);
        if (canOpen) {
          await Linking.openURL(gmailUrl);
          return;
        }
      }
      
      await Linking.openURL("mailto:");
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

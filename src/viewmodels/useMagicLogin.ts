import { useState, useEffect } from "react";
import * as Linking from "expo-linking";
import { useNavigation } from "@react-navigation/native";
import Toast from "react-native-toast-message";

import { authApi } from "@/services/api/auth.api";
import { useAuthStore } from "@/services/store/auth.store";

export function useMagicLogin() {
  const navigation = useNavigation<any>();
  const loginWithMagicToken = useAuthStore((s) => s.loginWithMagicToken);
  const loginAsGuestStore = useAuthStore((s) => s.loginAsGuest);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  const loginAsGuest = async () => {
    try {
      await loginAsGuestStore();
      navigation.replace("Main");
    } catch {
      Toast.show({
        type: "error",
        text1: "Không thể đăng nhập với tư cách khách",
      });
    }
  };

  // 1. Gửi yêu cầu Magic Link
  const onRequestLink = async () => {
    if (!email.trim() || !fullName.trim()) {
      Toast.show({ type: "error", text1: "Vui lòng nhập đầy đủ thông tin" });
      return;
    }
    try {
      setLoading(true);
      const res = await authApi.requestMagicLink({
        email,
        full_name: fullName,
      });
      Toast.show({
        type: "success",
        text1: "Đã gửi link!",
        text2: res.message || "Vui lòng kiểm tra email.",
      });
      navigation.navigate("CheckEmail", { email: email });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: error?.response?.data?.message || "Không thể gửi link",
      });
    } finally {
      setLoading(false);
    }
  };

  // 2. Xử lý Deep Link (Token Exchange)
  useEffect(() => {
    const handleUrl = async (url: string) => {
      if (url && url.includes("magic-login")) {
        const { queryParams } = Linking.parse(url);
        const token = queryParams?.token;

        if (token && typeof token === "string") {
          try {
            setLoading(true);
            await loginWithMagicToken(token);
            Toast.show({
              type: "success",
              text1: "Đăng nhập thành công",
            });
            navigation.reset({ index: 0, routes: [{ name: "Main" }] });
          } catch (error) {
            Toast.show({
              type: "error",
              text1: "Link không hợp lệ hoặc hết hạn",
            });
          } finally {
            setLoading(false);
          }
        }
      }
    };

    const subscription = Linking.addEventListener("url", ({ url }) =>
      handleUrl(url),
    );
    Linking.getInitialURL().then((url) => {
      if (url) handleUrl(url);
    });

    return () => subscription.remove();
  }, []);

  return {
    email,
    setEmail,
    fullName,
    setFullName,
    loading,
    onRequestLink,
    loginAsGuest,

    loginWithFacebook: () => {
      Toast.show({ type: "info", text1: "Coming soon" });
    },
    loginWithGoogle: () => {
      Toast.show({ type: "info", text1: "Coming soon" });
    },
  };
}

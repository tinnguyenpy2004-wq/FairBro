import { useState, useEffect } from "react";
import * as Linking from "expo-linking";
import { useNavigation } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { Platform } from "react-native";
import * as Application from "expo-application";
import * as Notifications from "expo-notifications";

import { authApi } from "@/services/api/auth.api";
import { useAuthStore } from "@/services/store/auth.store";

const REVIEW_EMAIL = "test_google@fairbro.com";

export function useMagicLogin() {
  const navigation = useNavigation<any>();
  const loginWithMagicToken = useAuthStore((s) => s.loginWithMagicToken);
  const loginAsGuestStore = useAuthStore((s) => s.loginAsGuest);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");

  // Logic cho Review Account (Apple/Google Review)
  const [isReviewAccount, setIsReviewAccount] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");

  const loginAsGuest = async () => {
    if (guestLoading) return;
    try {
      setGuestLoading(true);
      await loginAsGuestStore();
      navigation.replace("Main");
    } catch {
      Toast.show({
        type: "error",
        text1: "Không thể đăng nhập với tư cách khách",
      });
    } finally {
      setGuestLoading(false);
    }
  };

  // 1. Gửi yêu cầu Magic Link
  const onRequestLink = async () => {
    if (mode === "signup" && (!email.trim() || !fullName.trim())) {
      Toast.show({
        type: "error",
        text1: "Vui lòng nhập đầy đủ thông tin",
      });
      return;
    }

    if (mode === "login" && !email.trim()) {
      Toast.show({
        type: "error",
        text1: "Vui lòng nhập email",
      });
      return;
    }

    try {
      setLoading(true);
      const res = await authApi.requestMagicLink({
        email,
        full_name: mode === "signup" ? fullName : "",
      });

      // Check Review Account Logic
      if (email.toLowerCase() === REVIEW_EMAIL) {
        setIsReviewAccount(true);
      }

      Toast.show({
        type: "success",
        text1: "Đã gửi link!",
        text2: res.message || "Vui lòng kiểm tra email.",
      });
      navigation.navigate("CheckEmail", { email: email });
    } catch (error: any) {
      const errorData = error?.response?.data;
      const errorCode = errorData?.detail?.error || errorData?.error;
      const errorMessage = errorData?.detail?.message || errorData?.message;

      if (errorCode === "SIGN_UP_MISSING_FULL_NAME") {
        setMode("signup");
        Toast.show({
          type: "info",
          text1: "Tài khoản chưa đăng ký",
          text2: "Vui lòng nhập họ tên để tạo tài khoản mới",
        });
        return;
      }

      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: errorMessage || "Không thể gửi link",
      });
    } finally {
      setLoading(false);
    }
  };

  // 2. Xử lý Manual Code Verification (Review Account)
  const onVerifyCode = async () => {
    if (!verificationCode) return;

    try {
      setLoading(true);
      let deviceId: string | null = null;

      if (Platform.OS === "android") {
        deviceId = Application.getAndroidId();
      } else {
        deviceId = await Application.getIosIdForVendorAsync();
      }

      let pushToken = "string";
      try {
        const tokenData = await Notifications.getExpoPushTokenAsync();
        pushToken = tokenData.data;
      } catch (error) {
        console.log("Error getting push token:", error);
      }

      const res = await authApi.exchangeToken({
        token: verificationCode,
        device_id: deviceId || "",
        device_uuid: deviceId || "",
        expo_push_token: pushToken,
        platform: Platform.OS,
      });

      await loginWithMagicToken(verificationCode);

      Toast.show({
        type: "success",
        text1: "Login success",
      });

      navigation.reset({
        index: 0,
        routes: [{ name: "Main" }],
      });
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Mã xác thực không đúng",
      });
    } finally {
      setLoading(false);
    }
  };

  // 3. Xử lý Deep Link (Token Exchange tự động)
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
    guestLoading,
    onRequestLink,
    loginAsGuest,
    mode,
    setMode,

    // Review Account Props
    isReviewAccount,
    verificationCode,
    setVerificationCode,
    onVerifyCode,

    loginWithFacebook: () => {
      Toast.show({ type: "info", text1: "Coming soon" });
    },
    loginWithGoogle: () => {
      Toast.show({ type: "info", text1: "Coming soon" });
    },
  };
}

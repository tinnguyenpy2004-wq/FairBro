import React, { useState } from "react";
import { Platform } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import * as Application from "expo-application";

import { useMagicLogin } from "@/viewmodels/useMagicLogin";
import { MagicLoginTemplate } from "@/components/templates/MagicLoginTemplate";
import { authApi } from "@/services/api/auth.api";

const REVIEW_EMAIL = "test_google@fairbro.com";

export function MagicLoginScreen() {
  const navigation = useNavigation<any>();

  const {
    email,
    setEmail,
    fullName,
    setFullName,
    loading,
    onRequestLink,
    loginAsGuest,
  } = useMagicLogin();

  const [isReviewAccount, setIsReviewAccount] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");

  // 🔥 Submit email
  const handleSubmit = async () => {
    if (!email) return;

    try {
      await onRequestLink();

      if (email.toLowerCase() === REVIEW_EMAIL) {
        setIsReviewAccount(true);
      }
    } catch (err) {
      console.log("Magic request error", err);
    }
  };

  // 🔥 Manual Exchange Token
  const handleVerifyCode = async () => {
    if (!verificationCode) return;

    try {
      let deviceId: string | null = null;

      if (Platform.OS === "android") {
        deviceId = Application.getAndroidId();
      } else {
        deviceId = await Application.getIosIdForVendorAsync();
      }

      const res = await authApi.exchangeToken({
        token: verificationCode,
        device_id: deviceId || "unknown_device",
        platform: Platform.OS,
      });

      // ⚠️ Nếu useMagicLogin có store token thì nên lưu ở đây
      console.log("Exchange success:", res);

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
    }
  };

  return (
    <MagicLoginTemplate
      onBack={() => navigation.goBack()}
      email={email}
      setEmail={setEmail}
      fullName={fullName}
      setFullName={setFullName}
      loading={loading}
      onSubmit={handleSubmit}
      onGuest={loginAsGuest}
      isReviewAccount={isReviewAccount}
      verificationCode={verificationCode}
      setVerificationCode={setVerificationCode}
      onVerifyCode={handleVerifyCode}
    />
  );
}

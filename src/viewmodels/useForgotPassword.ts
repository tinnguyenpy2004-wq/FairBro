import { useState } from "react";
import Toast from "react-native-toast-message";
import { useNavigation } from "@react-navigation/native";
import { authApi } from "@/services/api/auth.api";

export function useForgotPassword() {
  const navigation = useNavigation<any>();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const onSendResetLink = async () => {
    // ✅ FE validation
    if (!email.trim()) {
      setEmailError("Vui lòng nhập email");
      return;
    }

    if (!email.includes("@")) {
      setEmailError("Email không hợp lệ");
      return;
    }

    try {
      setLoading(true);
      setEmailError("");

      // await authApi.forgotPassword({ email });
      console.warn("Forgot Password API not implemented");

      // ✅ luôn success dù email tồn tại hay không
      setSuccess(true);
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể gửi yêu cầu. Vui lòng thử lại.",
      });
    } finally {
      setLoading(false);
    }
  };

  const onBackToLogin = () => {
    navigation.goBack();
  };

  return {
    email,
    emailError,
    loading,
    success,

    setEmail,
    onSendResetLink,
    onBackToLogin,
  };
}

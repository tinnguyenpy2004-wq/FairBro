import { useState } from "react";
import { Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";

export function useLogin() {
  const navigation = useNavigation<any>();

  const loginStore = useAuthStore((s) => s.login);
  const loginAsGuestStore = useAuthStore((s) => s.loginAsGuest);
  const loginWithGoogleStore = useAuthStore((s) => s.loginWithGoogle);

  const goToForgotPassword = () => {
    navigation.navigate("ForgotPassword");
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async () => {
    // ✅ validate FE (nhẹ)
    if (!email.trim() || !password.trim()) {
      setError("Vui lòng nhập email và mật khẩu");
      return;
    }

    if (!email.includes("@")) {
      setError("Email không hợp lệ");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // 🔥 gọi store → store gọi API
      await loginStore(email, password);

      // ✅ chỉ navigate khi login OK
      navigation.replace("Main");
    } catch (err: any) {
      const message = err?.message || "Email hoặc mật khẩu không đúng";

      setError(message);
      Alert.alert("Login failed", message);

      // ⚠️ nghiệp vụ, không phải bug
      console.warn("LOGIN FAILED:", message);
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuest = async () => {
    try {
      await loginAsGuestStore();
      navigation.replace("Main");
    } catch {
      Alert.alert("Không thể đăng nhập với tư cách khách");
    }
  };

  const loginWithGoogle = () => {
    try {
      loginWithGoogleStore();
      navigation.replace("Main");
    } catch {
      Alert.alert("Google Login failed");
      console.warn("GOOGLE LOGIN FAILED");
    }
  };

  return {
    email,
    password,
    error,
    loading,

    setEmail,
    setPassword,

    login,
    loginAsGuest,
    loginWithGoogle,
    goToForgotPassword, // ✅ FIX: thêm dấu ,

    loginWithFacebook: () => {
      Alert.alert("Coming soon");
    },
  };
}

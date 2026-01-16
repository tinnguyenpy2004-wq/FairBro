import { useState } from "react";
import { Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";

export function useLogin() {
  const navigation = useNavigation<any>();

  const loginStore = useAuthStore((s) => s.login);
  const loginAsGuestStore = useAuthStore((s) => s.loginAsGuest);
  const loginWithGoogleStore = useAuthStore((s) => s.loginWithGoogle);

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
      // ❌ lỗi nghiệp vụ (401, 400...)
      const message = err?.message || "Email hoặc mật khẩu không đúng";

      setError(message);

      Alert.alert("Login failed", message);

      // ⚠️ warn thay vì error (không phải bug)
      console.warn("LOGIN FAILED:", message);
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuest = () => {
    loginAsGuestStore();
    navigation.replace("Main");
  };

  const loginWithGoogle = async () => {
    try {
      await loginWithGoogleStore();
      navigation.replace("Main");
    } catch (err) {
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

    loginWithFacebook: () => {
      Alert.alert("Coming soon");
    },
  };
}

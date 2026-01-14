import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";

export function useLogin() {
  const navigation = useNavigation<any>();

  const loginStore = useAuthStore((s) => s.login);
  const loginAsGuestStore = useAuthStore((s) => s.loginAsGuest);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email.includes("@")) {
      setError("Email phải chứa ký tự @");
      return;
    }

    if (password.length < 10) {
      setError("Mật khẩu phải ít nhất 10 ký tự");
      return;
    }

    try {
      setError("");
      await loginStore(email, password);

      // ✅ LOGIN OK → VÀO APP
      navigation.replace("Main");
    } catch {
      setError("Đăng nhập thất bại");
    }
  };

  const handleLoginAsGuest = () => {
    loginAsGuestStore();

    // ✅ GUEST → VÀO APP
    navigation.replace("Main");
  };

  return {
    email,
    password,
    error,

    setEmail,
    setPassword,

    login: handleLogin,
    loginAsGuest: handleLoginAsGuest,

    loginWithGoogle: () => {
      console.log("LOGIN GOOGLE");
    },

    loginWithFacebook: () => {
      console.log("LOGIN FACEBOOK");
    },
  };
}

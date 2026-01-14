import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";

export function useLogin() {
  const navigation = useNavigation<any>();

  const loginStore = useAuthStore((s) => s.login);
  const loginAsGuestStore = useAuthStore((s) => s.loginAsGuest);
  const loginWithGoogleStore = useAuthStore((s) => s.loginWithGoogle);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async () => {
    // ✅ chỉ check email
    if (!email.includes("@")) {
      setError("Email không hợp lệ");
      return;
    }

    try {
      setError("");
      await loginStore(email, password); // mock: LUÔN OK
      navigation.replace("Main");
    } catch (e) {
      // 🔥 sau này backend trả lỗi sẽ vào đây
      setError("Đăng nhập thất bại");
    }
  };

  const loginAsGuest = () => {
    loginAsGuestStore();
    navigation.replace("Main");
  };

  const loginWithGoogle = () => {
    loginWithGoogleStore();
    navigation.replace("Main");
  };

  return {
    email,
    password,
    error,
    setEmail,
    setPassword,

    login,
    loginAsGuest,
    loginWithGoogle,

    loginWithFacebook: () => {
      console.log("TODO: Facebook");
    },
  };
}

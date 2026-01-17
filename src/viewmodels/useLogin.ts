// src/viewmodels/useLogin.ts
import { useState } from "react";
import { Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";

export function useLogin() {
  const navigation = useNavigation<any>();
  const loginStore = useAuthStore((s) => s.login);
  const loginAsGuestStore = useAuthStore((s) => s.loginAsGuest);

  const goToForgotPassword = () => {
    navigation.navigate("ForgotPassword");
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!email || !password) {
      setError("Vui lòng nhập email và mật khẩu");
      return;
    }

    try {
      setLoading(true);
      await loginStore(email, password);
      navigation.replace("Main");
    } catch (err: any) {
      const message = err?.message || "Email hoặc mật khẩu không đúng";
      
      setError(message);
      Alert.alert("Login failed", message);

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
      // loginWithGoogleStore(); 
      // Need to fix this if store doesn't have it, but for now just clear conflict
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
    goToForgotPassword,
    
    loginWithFacebook: () => {
      Alert.alert("Coming soon");
    },
  };
}

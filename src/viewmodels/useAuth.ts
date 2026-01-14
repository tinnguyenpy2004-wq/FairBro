import { useAuthStore } from "@/services/store/auth.store";
import { useShallow } from "zustand/react/shallow";

/**
 * Central Auth ViewModel
 * - UI chỉ gọi ViewModel
 * - ViewModel gọi Store
 */
export function useAuth() {
  const { login, logout, loginAsGuest, isAuthenticated } = useAuthStore(
    useShallow((s) => ({
      login: s.login,
      logout: s.logout,
      loginAsGuest: s.loginAsGuest,
      isAuthenticated: s.isAuthenticated,
    }))
  );

  const handleLogin = async (account: string, password: string) => {
    await login(account, password);
  };

  return {
    isAuthenticated,
    handleLogin,
    loginAsGuest,
    clearAuth: logout,
  };
}

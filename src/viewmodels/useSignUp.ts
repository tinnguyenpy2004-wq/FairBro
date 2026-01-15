import { useState } from "react";
import { useAuthStore } from "@/services/store/auth.store";

type SignUpResult = { success: boolean; message?: string };

export function useSignUp() {
  const login = useAuthStore((s) => s.login);
  const [loading, setLoading] = useState(false);

  const signUp = async (
    name: string,
    email: string,
    password: string
  ): Promise<SignUpResult> => {
    setLoading(true);
    try {
      // fake register success
      await new Promise((r) => setTimeout(r, 800));

      await login(email, password);

      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || "Signup failed",
      };
    } finally {
      setLoading(false);
    }
  };

  return { signUp, loading };
}

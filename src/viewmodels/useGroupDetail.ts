import { useState } from "react";
import { forgotPasswordApi } from "@/services/api/auth.api";

export function useForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!email.includes("@")) {
      setError("Email không hợp lệ");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await forgotPasswordApi(email);

      // ✅ luôn success
      setSuccess(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    loading,
    success,
    error,
    submit,
  };
}

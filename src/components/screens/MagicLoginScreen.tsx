import React from "react";
import { useMagicLogin} from "@/viewmodels/useMagicLogin";
import { MagicLoginTemplate } from "@/components/templates/MagicLoginTemplate";

export function MagicLoginScreen() {
  const { 
    email, setEmail, 
    fullName, setFullName, 
    loading, onRequestLink, 
    loginAsGuest, loginWithGoogle, loginWithFacebook
  } = useMagicLogin();

  return (
    <MagicLoginTemplate
      email={email} setEmail={setEmail}
      fullName={fullName} setFullName={setFullName}
      loading={loading}
      onSubmit={onRequestLink}
      onGuest={loginAsGuest}
      onGoogle={loginWithGoogle}
      onFacebook={loginWithFacebook}
    />
  );
}
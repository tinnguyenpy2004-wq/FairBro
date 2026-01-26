import React from "react";
import { useMagicLogin} from "@/viewmodels/useMagicLogin";
import { MagicLoginTemplate } from "@/components/templates/MagicLoginTemplate";

export function MagicLoginScreen() {
  const { 
    email, setEmail, 
    fullName, setFullName, 
    loading, onRequestLink, 
    loginAsGuest
  } = useMagicLogin();

  return (
    <MagicLoginTemplate
      email={email} setEmail={setEmail}
      fullName={fullName} setFullName={setFullName}
      loading={loading}
      onSubmit={onRequestLink}
      onGuest={loginAsGuest}
    />
  );
}
import React, { useEffect } from "react";
import { useMagicLogin} from "@/viewmodels/useMagicLogin";
import { MagicLoginTemplate } from "@/components/templates/MagicLoginTemplate";

export function MagicLoginScreen() {
  const { 
    email, setEmail, 
    fullName, setFullName, 
    loading, onRequestLink, 
    loginAsGuest
  } = useMagicLogin();
useEffect(() => {
  console.log("🔥 MagicLoginScreen mounted");
}, []);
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
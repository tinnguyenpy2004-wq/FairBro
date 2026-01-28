import React, { useEffect } from "react";
import { useMagicLogin } from "@/viewmodels/useMagicLogin";
import { MagicLoginTemplate } from "@/components/templates/MagicLoginTemplate";
import { useNavigation } from "@react-navigation/native";

export function MagicLoginScreen() {
  const navigation = useNavigation();
  const {
    email, setEmail,
    fullName, setFullName,
    loading, onRequestLink,
    loginAsGuest
  } = useMagicLogin();

  return (
    <MagicLoginTemplate
      onBack={() => navigation.goBack()}
      email={email} setEmail={setEmail}
      fullName={fullName} setFullName={setFullName}
      loading={loading}
      onSubmit={onRequestLink}
      onGuest={loginAsGuest}
    />
  );
}
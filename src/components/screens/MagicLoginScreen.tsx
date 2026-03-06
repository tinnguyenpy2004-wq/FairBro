import React from "react";
import { useNavigation } from "@react-navigation/native";

import { useMagicLogin } from "@/viewmodels/useMagicLogin";
import { MagicLoginTemplate } from "@/components/templates/MagicLoginTemplate";

export function MagicLoginScreen() {
  const navigation = useNavigation<any>();

  const {
    email,
    setEmail,
    fullName,
    setFullName,
    loading,
    guestLoading,
    onRequestLink,
    loginAsGuest,
    isReviewAccount,
    verificationCode,
    setVerificationCode,
    onVerifyCode,
    mode,
    setMode,
  } = useMagicLogin();


  return (
    <MagicLoginTemplate
      onBack={() => navigation.goBack()}
      email={email}
      setEmail={setEmail}
      fullName={fullName}
      setFullName={setFullName}
      loading={loading}
      guestLoading={guestLoading}
      onSubmit={onRequestLink}
      onGuest={loginAsGuest}
      isReviewAccount={isReviewAccount}
      verificationCode={verificationCode}
      setVerificationCode={setVerificationCode}
      onVerifyCode={onVerifyCode}
      mode={mode}
      setMode={setMode}
    />
  );
}

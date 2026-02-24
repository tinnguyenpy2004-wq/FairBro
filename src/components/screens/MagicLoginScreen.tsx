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

  const [isReviewAccount, setIsReviewAccount] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");

  // 🔥 Submit email
  const handleSubmit = async () => {
    if (!email) return;

    try {
      await onRequestLink();

      if (email.toLowerCase() === REVIEW_EMAIL) {
        setIsReviewAccount(true);
      }
    } catch (err) {
      console.log("Magic request error", err);
    }
  };

  // 🔥 Manual Exchange Token
  const handleVerifyCode = async () => {
    if (!verificationCode) return;

    try {
      let deviceId: string | null = null;

      if (Platform.OS === "android") {
        deviceId = Application.getAndroidId();
      } else {
        deviceId = await Application.getIosIdForVendorAsync();
      }



      Toast.show({
        type: "success",
        text1: "Login success",
      });

      navigation.reset({
        index: 0,
        routes: [{ name: "Main" }],
      });
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Mã xác thực không đúng",
      });
    }
  };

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

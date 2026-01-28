import React from "react";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import CheckEmailTemplate from "@/components/templates/CheckEmailTemplate";
import { useCheckEmail } from "@/viewmodels/useCheckEmail";

type CheckEmailRouteParams = {
  CheckEmail: {
    email: string;
  };
};

export default function CheckEmailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<CheckEmailRouteParams, "CheckEmail">>();
  const email = route.params?.email || "example@email.com";

  const { openMailApp, handleResend } = useCheckEmail();

  return (
    <CheckEmailTemplate
      email={email}
      onBack={() => navigation.goBack()}
      onOpenMailApp={openMailApp}
      onResend={handleResend}
    />
  );
}

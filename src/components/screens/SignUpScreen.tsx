import React from "react";
import SignUpTemplate from "@/components/templates/SignUpTemplate";
import { useSignUp } from "@/viewmodels/useSignUp";
import { useNavigation } from "@react-navigation/native";

export default function SignUpScreen() {
  const { signUp } = useSignUp();
  const navigation = useNavigation<any>();

  return (
    <SignUpTemplate
      onSignUp={async (name, email, password) => {
        const res = await signUp(name, email, password);
        if (res.success) navigation.replace("Main");
        return res;
      }}
      onGoLogin={() => navigation.navigate("Login")}
    />
  );
}

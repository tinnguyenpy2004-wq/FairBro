import LoginTemplate from "@/components/templates/LoginTemplate";
import { useLogin } from "@/viewmodels/useLogin";

export default function LoginScreen() {
  const vm = useLogin();

  return (
    <LoginTemplate
      email={vm.email}
      password={vm.password}
      error={vm.error || undefined}
      onEmailChange={vm.setEmail}
      onPasswordChange={vm.setPassword}
      onLogin={vm.login}
      onGuest={vm.loginAsGuest}
      onGoogle={vm.loginWithGoogle}
      onFacebook={vm.loginWithFacebook}
      onForgotPassword={vm.goToForgotPassword}
    />
  );
}

import ForgotPasswordTemplate from "@/components/templates/ForgotPasswordTemplate";
import { useForgotPassword } from "@/viewmodels/useForgotPassword";

export default function ForgotPasswordScreen() {
  const vm = useForgotPassword();

  return <ForgotPasswordTemplate {...vm} />;
}

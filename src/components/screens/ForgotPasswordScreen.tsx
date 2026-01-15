import React from 'react';
import { ForgotPasswordTemplate } from '@/components/templates/ForgotPasswordTemplate';
import { useForgotPassword } from '@/viewmodels/useForgotPassword';

export const ForgotPasswordScreen: React.FC = () => {
  const { email, emailError, setEmail, onSendResetLink, onBackToLogin } = useForgotPassword();

  return (
    <ForgotPasswordTemplate
      email={email}
      emailError={emailError}
      onEmailChange={setEmail}
      onSubmit={onSendResetLink}
      onBack={onBackToLogin}
    />
  );
};

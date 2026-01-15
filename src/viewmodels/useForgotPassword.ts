import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';

export const useForgotPassword = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      return 'Vui lòng nhập địa chỉ email.';
    }
    if (!emailRegex.test(email)) {
      return 'Địa chỉ email không hợp lệ.';
    }
    return '';
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailError) setEmailError('');
  };

  const onSendResetLink = () => {
    const error = validateEmail(email);
    if (error) {
      setEmailError(error);
      return;
    }
    // Logic gọi API gửi email reset password sẽ được thực hiện ở đây
    console.log('Gửi liên kết đặt lại tới:', email);
  };

  const onBackToLogin = () => {
    navigation.goBack();
  };

  return {
    email,
    emailError,
    setEmail: handleEmailChange,
    onSendResetLink,
    onBackToLogin,
  };
};

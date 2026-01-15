import React from 'react';
import { View, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ForgotPasswordForm } from '../organisms/ForgotPasswordForm';

interface ForgotPasswordTemplateProps {
  email: string;
  emailError?: string;
  onEmailChange: (text: string) => void;
  onSubmit: () => void;
  onBack: () => void;
}

export const ForgotPasswordTemplate: React.FC<ForgotPasswordTemplateProps> = (props) => {
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
          <View style={styles.contentContainer}>
            <ForgotPasswordForm {...props} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505', // Màu nền màn hình (đen/tối)
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  contentContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
});

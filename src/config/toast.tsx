import React, { useEffect, useRef } from 'react';
import { Animated, Text, View, Dimensions } from 'react-native';
import Toast from 'react-native-toast-message';

const SCREEN_WIDTH = Dimensions.get('window').width;

/* =======================
   CUSTOM TOAST COMPONENT
======================= */
const HorizontalToast = ({ text1, text2, type }: any) => {
  const translateX = useRef(new Animated.Value(SCREEN_WIDTH)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const bg =
    type === 'error'
      ? '#FEE2E2'
      : type === 'success'
      ? '#DCFCE7'
      : '#E0F2FE';

  return (
    <Animated.View
      style={{
        transform: [{ translateX }],
        backgroundColor: bg,
        padding: 16,
        borderRadius: 12,
        marginHorizontal: 16,
        shadowColor: '#000',
        shadowOpacity: 0.15,
        elevation: 5,
        width: SCREEN_WIDTH - 32,
      }}
    >
      <Text style={{ fontSize: 20, fontWeight: '700' }}>{text1}</Text>
      {text2 && (
        <Text style={{ fontSize: 16, marginTop: 6 }}>{text2}</Text>
      )}
    </Animated.View>
  );
};

/* =======================
   TOAST CONFIG
======================= */
export const toastConfig = {
  success: (props: any) => <HorizontalToast {...props} type="success" />,
  error: (props: any) => <HorizontalToast {...props} type="error" />,
  info: (props: any) => <HorizontalToast {...props} type="info" />,
};

/* =======================
   HELPER FUNCTIONS
======================= */
export const showSuccess = (title: string, desc?: string) =>
  Toast.show({
    type: 'success',
    text1: title,
    text2: desc,
    position: 'top',
  });

export const showError = (title: string, desc?: string) =>
  Toast.show({
    type: 'error',
    text1: title,
    text2: desc,
    position: 'top',
  });

export const showInfo = (title: string, desc?: string) =>
  Toast.show({
    type: 'info',
    text1: title,
    text2: desc,
    position: 'top',
  });

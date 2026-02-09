import React, { useRef, useEffect } from "react";
import { View, TouchableOpacity, Text, StyleSheet, Animated, Easing, Dimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

interface FabActionModalProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: (screen: string) => void;
  isDark: boolean;
  insets: any;
  bgColor: string;
  textColor: string;
}

export function FabActionModal({ visible, onClose, onNavigate, isDark, insets, bgColor, textColor }: FabActionModalProps) {
  const slideAnim = useRef(new Animated.Value(300)).current; 
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.poly(4)),
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideAnim.setValue(300);
      fadeAnim.setValue(0);
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  const realTabBarHeight = 60 + (insets.bottom || 0);

  if (!visible) return null;

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 999 }]} pointerEvents="box-none">
        <TouchableOpacity
          activeOpacity={1}
          onPress={handleClose}
          style={[styles.overlay, { marginBottom: realTabBarHeight }]}
        />
        
        <View style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: realTabBarHeight,
            top: 0,
            overflow: 'hidden',
            zIndex: 1000,
            pointerEvents: 'box-none'
        }}>
            <Animated.View 
              style={[
                styles.sheet, 
                { 
                  backgroundColor: bgColor, 
                  bottom: 0,
                  paddingBottom: 20, 
                  transform: [{ translateY: slideAnim }],
                  opacity: fadeAnim,
                  borderTopColor: isDark ? Colors.dark.border : Colors.light.border,
                  borderTopWidth: 1,
                  zIndex: 1000,
                }
              ]}
            >
                 <View style={{alignItems: 'center', marginBottom: 16}}>
                    <View style={{width: 40, height: 4, backgroundColor: isDark ? Colors.dark.input : Colors.light.border, borderRadius: 2}} />
                 </View>

                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => onNavigate("CreateGroup")}
                >
                  <View style={[styles.actionIcon, { backgroundColor: isDark ? Colors.dark.input : '#EFF6FF' }]}>
                     <MaterialCommunityIcons name="account-multiple-plus" size={24} color={Colors.light.primary} />
                  </View>
                  <View style={{flex: 1}}>
                      <Text style={[styles.actionTitle, { color: textColor }]}>Tạo nhóm mới</Text>
                      <Text style={{fontSize: 13, color: isDark ? Colors.dark.subText : Colors.light.subText}}>Tạo nhóm để chia sẻ chi tiêu</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={24} color={isDark ? '#475569' : '#CBD5E1'} />
                </TouchableOpacity>

                <View style={{height: 1, backgroundColor: isDark ? Colors.dark.border : Colors.light.input, marginVertical: 8}} />

                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => onNavigate("JoinGroup")}
                >
                  <View style={[styles.actionIcon, { backgroundColor: isDark ? Colors.dark.input : '#F0FDF4' }]}>
                     <MaterialCommunityIcons name="link-variant" size={24} color={Colors.light.settlement} />
                  </View>
                  <View style={{flex: 1}}>
                      <Text style={[styles.actionTitle, { color: textColor }]}>Tham gia nhóm</Text>
                      <Text style={{fontSize: 13, color: isDark ? Colors.dark.subText : Colors.light.subText}}>Nhập mã hoặc quét QR code</Text>
                  </View>
                   <MaterialCommunityIcons name="chevron-right" size={24} color={isDark ? '#475569' : '#CBD5E1'} />
                </TouchableOpacity>

            </Animated.View>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    position: 'absolute',
    bottom: 0,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 2,
  },
});

import React, { useRef, useEffect } from "react";
import { View, TouchableOpacity, Text, StyleSheet, Animated, Easing, Dimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { useAuthStore } from "@/services/store/auth.store";
import Toast from "react-native-toast-message";
import { useLanguageStore } from "@/services/store/language.store";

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
  const user = useAuthStore((state) => state.user);
  const t = useLanguageStore((state) => state.t);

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

  // Subscription Details
  /*
  const isPro = user?.subscription_tier === "pro";
  const quota = user?.groups_remaining ?? 0;
  const isCapped = (user?.subscription_tier === "standard" || user?.isGuest || user?.subscription_tier === "guest") && quota <= 0;
  */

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
                  onPress={() => {
                    handleClose();
                    /*
                    if (isCapped) {
                      setTimeout(() => {
                        Toast.show({
                          type: 'error',
                          text1: t.groups.out_of_quota,
                          text2: t.groups.upgrade_to_pro_desc
                        });
                      }, 400); // Wait for modal to close
                      return;
                    }
                    */
                    onNavigate("CreateGroup");
                  }}
                >
                  <View style={[styles.actionIcon, { backgroundColor: isDark ? Colors.dark.input : '#EFF6FF' }]}>
                     <MaterialCommunityIcons name="account-multiple-plus" size={24} color={Colors.light.primary} />
                  </View>
                  <View style={{flex: 1}}>
                      <Text style={[styles.actionTitle, { color: textColor }]}>{t.groups.create_new}</Text>
                      {/* {isPro ? (
                        <Text style={{fontSize: 13, color: Colors.light.settlement, fontWeight: '600'}}>{t.groups.pro_unlimited}</Text>
                      ) : isCapped ? (
                        <Text style={{fontSize: 13, color: Colors.light.expense, fontWeight: '600'}}>{t.groups.upgrade_pro_now}</Text>
                      ) : (
                        <Text style={{fontSize: 13, color: isDark ? Colors.dark.subText : Colors.light.subText}}>{t.groups.free_groups_remaining.replace("{{count}}", quota.toString())}</Text>
                      )} */}
                      <Text style={{fontSize: 13, color: isDark ? Colors.dark.subText : Colors.light.subText}}>{t.groups.create_desc || "Tạo một nhóm chi tiêu mới"}</Text>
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
                      <Text style={[styles.actionTitle, { color: textColor }]}>{t.groups.join_group}</Text>
                      <Text style={{fontSize: 13, color: isDark ? Colors.dark.subText : Colors.light.subText}}>{t.groups.join_desc}</Text>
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

import { Image } from "react-native";
import React, { useState, useRef, useEffect } from "react";
import { View, TouchableOpacity, StyleSheet, Text, Modal, Animated, Easing, Dimensions, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, getFocusedRouteNameFromRoute } from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLanguageStore } from "@/services/store/language.store";

import GroupsStackNavigator from "./GroupsStackNavigator";
import SettingsScreen from "@/components/screens/SettingsScreen";
import BalanceScreen from "@/components/screens/BalanceScreen";
import GlobalReceiptsScreen from "@/components/screens/GlobalReceiptsScreen";

const Tab = createBottomTabNavigator();

const PRIMARY = "#3B82F6";
const INACTIVE_LIGHT = "#94A3B8";
const INACTIVE_DARK = "#64748B";

/* ================= FAB ================= */

function MaterialFabButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={styles.materialFabWrapper}
    >
      <View style={styles.fab}>
        <View style={styles.plusH} />
        <View style={styles.plusV} />
      </View>
    </TouchableOpacity>
  );
}

/* ================= AVATAR ================= */

// function AvatarBadge() {
//   const navigation = useNavigation<any>();
//   const user = useAuthStore((s) => s.user);
//   const { colorScheme } = useColorScheme();

//   if (!user || user.id === "guest") return null;

//   const initials = user.name
//     ?.split(" ")
//     .map((n) => n[0])
//     .join("")
//     .slice(0, 2)
//     .toUpperCase();

//   return (
//     <TouchableOpacity
//       style={{ marginRight: 15 }}
//       onPress={() => navigation.navigate("Settings")}
//     >
//       <View
//         style={[
//           styles.avatar,
//           { backgroundColor: colorScheme === "dark" ? "#334155" : "#E0E7FF" },
//         ]}
//       >
//         <Text
//           style={[
//             styles.avatarText,
//             { color: colorScheme === "dark" ? "#E2E8F0" : "#3730A3" },
//           ]}
//         >
//           {initials}
//         </Text>
//       </View>
//     </TouchableOpacity>
//   );
// }

/* ================= MAIN ================= */

const EmptyComponent = () => null;

/* ================= MAIN ================= */

export default function GroupNavigator() {
  const navigation = useNavigation<any>();
  const { colorScheme } = useColorScheme();
  const t = useLanguageStore((s) => s.t);
  const insets = useSafeAreaInsets();

  const [showAction, setShowAction] = useState(false);

  const isDark = colorScheme === "dark";
  const bgColor = isDark ? "#1D2A3A" : "#ffffff";
  const textColor = isDark ? "#F8FAFC" : "#0F172A";
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;
  const borderColor = isDark ? "#334155" : "#F1F5F9";

  return (
    <>
      <Tab.Navigator
        screenListeners={{
          tabPress: () => {
             if (showAction) setShowAction(false);
          },
          state: (e) => {
             // Close menu on any navigation state change if needed
             if (showAction) setShowAction(false);
          }
        }}
        screenOptions={{
          headerTitle: (props) => (
             <View style={{flexDirection: 'row', alignItems: 'center', gap: 12}}>
                <Image 
                    source={isDark ? require('assets/splash-icon-dark.png') : require('assets/logo_hd.png')} 
                    style={{width: 45, height: 45, borderRadius: 12}} 
                />
                <Text style={{fontSize: 22, fontWeight: '800', color: textColor}}>
                  {props.children}
                </Text>
             </View>
          ),
          headerStyle: {
            backgroundColor: bgColor,
            borderBottomColor: borderColor,
            borderBottomWidth: 1,
          },
          headerTitleStyle: {
            color: textColor,
            fontWeight: "bold",
          },
          // headerRight: () => <AvatarBadge />,
          tabBarStyle: {
            backgroundColor: bgColor,
            borderTopColor: borderColor,
            borderTopWidth: 1,
            height: 60 + insets.bottom,
            paddingBottom: insets.bottom || 10,
            paddingTop: 10,
        },
        tabBarLabelStyle: styles.label,
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: inactiveColor,
      }}
    >
      <Tab.Screen
        name="GroupsTab"
        component={GroupsStackNavigator}
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route);
          // Hide tab bar for all screens except the initial 'GroupList'
          const shouldHide = routeName && routeName !== "GroupList";

          return {
            headerShown: !shouldHide,
            tabBarLabel: t.groups.title || "Groups",
            title: t.groups.title, 
            tabBarStyle: shouldHide ? { display: "none" } : {
              backgroundColor: bgColor,
              borderTopColor: borderColor,
              borderTopWidth: 1,
              height: 60 + insets.bottom,
              paddingBottom: insets.bottom || 10,
              paddingTop: 10,
            },
            tabBarIcon: ({ focused, color }) => (
              <Ionicons
                name={focused ? "people" : "people-outline"}
                size={24}
                color={color}
              />
            ),
          };
        }}
      />


        <Tab.Screen
          name="Balance"
          component={BalanceScreen}
          options={{
            title: t.balance.title,
            tabBarLabel: t.navigation.balance,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons
                name={focused ? "wallet" : "wallet-outline"}
                size={24}
                color={color}
              />
            ),
          }}
        />

        {/* FAB */}
        <Tab.Screen
          name="Fab"
          component={EmptyComponent}
          options={{
            tabBarLabel: "",
            tabBarButton: () => (
               <View style={{width: 56, height: 56, top: -25, alignItems: 'center', justifyContent: 'center'}}>
                  {!showAction && <MaterialFabButton onPress={() => setShowAction(true)} />}
               </View>
            ),
          }}
        />

        <Tab.Screen
          name="Expenses"
          component={GlobalReceiptsScreen}
          options={{
            headerShown: true,
            title: t.gallery?.title || "Kho ảnh",
            tabBarLabel: t.gallery?.title || "Kho ảnh",
            tabBarIcon: ({ focused, color }) => (
              <Ionicons
                name={focused ? "images" : "images-outline"}
                size={24}
                color={color}
              />
            ),
          }}
        />

        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            title: t.settings.title,
            tabBarLabel: t.navigation.settings,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons
                name={focused ? "settings" : "settings-outline"}
                size={24}
                color={color}
              />
            ),
          }}
        />
      </Tab.Navigator>

        <FabActionModal 
          visible={showAction} 
          onClose={() => setShowAction(false)}
          onNavigate={(screen) => {    
            setShowAction(false);
            navigation.navigate(screen);
          }}
          isDark={isDark}
          insets={insets}
          bgColor={bgColor}
          textColor={textColor}
        />
    </>
  );
}

function FabActionModal({ visible, onClose, onNavigate, isDark, insets, bgColor, textColor }: any) {
  const slideAnim = useRef(new Animated.Value(300)).current; // Start from approx menu height, not screen bottom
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
        toValue: 300, // Slide down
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

  const tabBarHeight = 60 + (insets.bottom || 10) - 20;
  const realTabBarHeight = 60 + (insets.bottom || 0);

  if (!visible) return null;

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 999 }]} pointerEvents="box-none">
        {/* Overlay stops at TabBar */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={handleClose}
          style={[styles.overlay, { marginBottom: realTabBarHeight }]}
        />
        
        <View style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: realTabBarHeight, // Container sits on top of TabBar
            top: 0, // Extends to top of screen
            overflow: 'hidden', // Clips the menu as it slides up from "under" (translateY > 0)
            zIndex: 1000,
            pointerEvents: 'box-none'
        }}>
            <Animated.View 
              style={[
                styles.sheet, 
                { 
                  backgroundColor: bgColor, 
                  bottom: 0, // Positioned at bottom of container
                  paddingBottom: 20, 
                  transform: [{ translateY: slideAnim }],
                  opacity: fadeAnim,
                  borderTopColor: isDark ? "#334155" : "#F1F5F9",
                  borderTopWidth: 1,
                  zIndex: 1000,
                }
              ]}
            >
                 <View style={{alignItems: 'center', marginBottom: 16}}>
                    <View style={{width: 40, height: 4, backgroundColor: isDark ? '#334155' : '#E2E8F0', borderRadius: 2}} />
                 </View>

                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => onNavigate("CreateGroup")}
                >
                  <View style={[styles.actionIcon, { backgroundColor: isDark ? '#334155' : '#EFF6FF' }]}>
                     <MaterialCommunityIcons name="account-multiple-plus" size={24} color="#3B82F6" />
                  </View>
                  <View style={{flex: 1}}>
                      <Text style={[styles.actionTitle, { color: textColor }]}>Tạo nhóm mới</Text>
                      <Text style={[styles.actionSubtitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>Tạo nhóm để chia sẻ chi tiêu</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={24} color={isDark ? '#475569' : '#CBD5E1'} />
                </TouchableOpacity>

                <View style={{height: 1, backgroundColor: isDark ? '#334155' : '#F1F5F9', marginVertical: 8}} />

                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => onNavigate("JoinGroup")}
                >
                  <View style={[styles.actionIcon, { backgroundColor: isDark ? '#334155' : '#F0FDF4' }]}>
                     <MaterialCommunityIcons name="link-variant" size={24} color="#22C55E" />
                  </View>
                  <View style={{flex: 1}}>
                      <Text style={[styles.actionTitle, { color: textColor }]}>Tham gia nhóm</Text>
                      <Text style={[styles.actionSubtitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>Nhập mã hoặc quét QR code</Text>
                  </View>
                   <MaterialCommunityIcons name="chevron-right" size={24} color={isDark ? '#475569' : '#CBD5E1'} />
                </TouchableOpacity>

            </Animated.View>
        </View>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: "600", marginBottom: 6 },

  materialFabWrapper: {
    // position: "absolute", // No longer needed absolute here if wrapped in absolute view, but keep simpler
    alignSelf: "center",
    // top: -25 // REMOVED: Managed by parent container in TabBar
    zIndex: 10,
  },

  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },

  plusH: {
    position: "absolute",
    width: 24,
    height: 3,
    backgroundColor: "#fff",
  },

  plusV: {
    position: "absolute",
    width: 3,
    height: 24,
    backgroundColor: "#fff",
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: { fontSize: 12, fontWeight: "700" },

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
  
  actionSubtitle: {
    fontSize: 13,
  }
});

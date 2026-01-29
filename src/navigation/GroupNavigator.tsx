import { Image } from "react-native";
import React, { useState } from "react";
import { View, TouchableOpacity, StyleSheet, Text, Modal } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, getFocusedRouteNameFromRoute } from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuthStore } from "@/services/store/auth.store";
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
  const bgColor = isDark ? "#1E293B" : "#ffffff";
  const textColor = isDark ? "#F8FAFC" : "#0F172A";
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;
  const borderColor = isDark ? "#334155" : "#F1F5F9";

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerTitle: (props) => (
             <View style={{flexDirection: 'row', alignItems: 'center', gap: 12}}>
                <Image 
                    source={require('assets/logo_hd.png')} 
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
            headerShown: false,
            tabBarLabel: t.groups.title || "Groups",
            title: t.groups.title, // This won't be used since headerShown is false, but good for consistency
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
              <MaterialFabButton onPress={() => setShowAction(true)} />
            ),
          }}
        />

        <Tab.Screen
          name="Expenses"
          component={GlobalReceiptsScreen}
          options={{
            headerShown: false,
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

      {/* ACTION MODAL */}
      <Modal visible={showAction} transparent animationType="fade">
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowAction(false)}
          style={styles.overlay}
        >
          <View style={[
            styles.sheet, 
            { 
              backgroundColor: bgColor, 
              marginBottom: 110 + insets.bottom, // Above FAB + TabBar
              marginHorizontal: 16,
              borderRadius: 20 // Rounded all corners
            }
          ]}>
            <TouchableOpacity
              style={styles.action}
              onPress={() => {
                setShowAction(false);
                navigation.navigate("CreateGroup");
              }}
            >
              <Text style={[styles.actionText, { color: textColor }]}>
                ➕ Tạo nhóm
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.action}
              onPress={() => {
                setShowAction(false);
                navigation.navigate("JoinGroup");
              }}
            >
              <Text style={[styles.actionText, { color: textColor }]}>
                🔗 Tham gia nhóm
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: "600", marginBottom: 6 },

  materialFabWrapper: {
    position: "absolute",
    top: -25,
    alignSelf: "center",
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
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  action: {
    paddingVertical: 16,
  },

  actionText: {
    fontSize: 18,
    fontWeight: "600",
  },
});

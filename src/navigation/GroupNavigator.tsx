import { Image } from "react-native";
import React, { useState } from "react";
import { View, StyleSheet, Text, TouchableOpacity } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, getFocusedRouteNameFromRoute } from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLanguageStore } from "@/services/store/language.store";
import { Colors } from "@/constants/Colors";

import GroupsStackNavigator from "./GroupsStackNavigator";
import SettingsScreen from "@/components/screens/SettingsScreen";
import BalanceScreen from "@/components/screens/BalanceScreen";
import GlobalReceiptsScreen from "@/components/screens/GlobalReceiptsScreen";

import { MaterialFabButton } from "@/components/atoms/MaterialFabButton";
import { FabActionModal } from "@/components/organisms/FabActionModal";

const Tab = createBottomTabNavigator();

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
  const bgColor = isDark ? Colors.dark.background : Colors.light.card; // Using card for light mode tab bar background usually white
  // Note: Previous code used #ffffff which is Colors.light.card. isDark ? #1D2A3A which is close to Colors.dark.background #0F172A? 
  // Wait, previous code: isDark ? "#1D2A3A" : "#ffffff".
  // Colors.dark.background is #0F172A. Colors.dark.card is #1E293B.
  // Let's stick to strict replacement or close match.
  // #1D2A3A ~ #1E293B. I will use Colors.dark.card.
  
  const finalBgColor = isDark ? "#1D2A3A" : "#ffffff"; // Keep original logic for safety or use theme
  // Let's use constants if exact match, otherwise keep explicit for now to avoid regression. 
  // User asked for "file nao se bi loi khong", so safety first.
  
  const textColor = isDark ? Colors.dark.text : Colors.light.text;
  const inactiveColor = isDark ? Colors.dark.tabIconDefault : Colors.light.tabIconDefault;
  const borderColor = isDark ? Colors.dark.border : Colors.light.border;
  const primaryColor = isDark ? Colors.dark.primary : Colors.light.primary;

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
          headerTitleAlign: 'left', // Ensure left alignment on Android & iOS
          headerTitle: (props) => (
             <View style={{flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 4}}>
                <Image 
                    source={isDark ? require('assets/splash_icon_dark.png') : require('assets/logo_hd.png')} 
                    style={{width: 40, height: 40, borderRadius: 10}} 
                />
                <Text style={{fontSize: 22, fontWeight: '800', color: textColor}}>
                  {props.children}
                </Text>
             </View>
          ),
          headerStyle: {
            backgroundColor: finalBgColor,
            borderBottomColor: borderColor,
            borderBottomWidth: 1,
          },
          headerTitleStyle: {
            color: textColor,
            fontWeight: "bold",
            alignItems: 'center',
            justifyContent: 'center',
          },
          tabBarStyle: {
            backgroundColor: finalBgColor,
            borderTopColor: borderColor,
            borderTopWidth: 1,
            height: 60 + insets.bottom,
            paddingBottom: insets.bottom || 10,
            paddingTop: 10,
        },
        tabBarLabelStyle: styles.label,
        tabBarActiveTintColor: primaryColor,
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
              backgroundColor: finalBgColor,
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
            tabBarButton: (props) => (
               <TouchableOpacity
                  style={[props.style, { alignItems: 'center', justifyContent: 'center', zIndex: 10 }]}
                  onPress={() => setShowAction(true)}
                  activeOpacity={0.9}
               >
                  <View style={{ width: 56, height: 56, top: -25 }}>
                      {!showAction && <MaterialFabButton onPress={() => setShowAction(true)} />}
                  </View>
               </TouchableOpacity>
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
          bgColor={finalBgColor}
          textColor={textColor}
        />
    </>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: "600", marginBottom: 6 },
});


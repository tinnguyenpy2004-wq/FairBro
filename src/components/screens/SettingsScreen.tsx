import React, { useState, useEffect } from "react";
import SettingsTemplate from "@/components/templates/SettingsTemplate";
import { useAuthStore } from "@/services/store/auth.store";
import { useUserStore } from "@/services/store/user.store";
import { useNavigation } from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { useLanguageStore } from "@/services/store/language.store";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  AppState,
  AppStateStatus,
} from "react-native";
import Toast from "react-native-toast-message";
import { SubscriptionTemplate } from "../templates/SubscriptionTemplate";
import { Colors } from "@/constants/Colors";
// import Purchases from "react-native-purchases";


import { useThemeStore } from "@/services/store/theme.store";

export default function SettingsScreen() {
  const user = useUserStore((s) => s.user);
  const fetchUserProfile = useUserStore((s) => s.fetchUserProfile);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const refreshAuthProfile = useAuthStore((s) => s.refreshProfile);
  const isLoading = useUserStore((s) => s.isLoading);
  const logout = useAuthStore((s) => s.logout);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [unsavedModalVisible, setUnsavedModalVisible] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState("");
  
  const { colorScheme, toggleColorScheme, setColorScheme } = useColorScheme();
  const theme = colorScheme === "dark" ? "dark" : "light";
  const color = Colors[theme];
  
  const setThemeStore = useThemeStore((s) => s.setTheme);

  const handleToggleTheme = () => {
    // NativeWind toggle
    toggleColorScheme();
    // Also save new preference to AsyncStorage
    const newTheme = colorScheme === 'dark' ? 'light' : 'dark';
    setThemeStore(newTheme);
    if (setColorScheme) {
        setColorScheme(newTheme); // Force sync if nativewind is lagging
    }
  };

  const handleOpenEdit = () => {
    setNewName(user?.name || "");
    // setNewAvatar(user?.avatar || ""); // If we had avatar in user model
    setEditModalVisible(true);
  };

  const handleCloseEdit = () => {
    if (newName.trim() !== (user?.name || "")) {
      setUnsavedModalVisible(true);
    } else {
      setEditModalVisible(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile({ full_name: newName });
      await fetchUserProfile(); // Refresh data to ensure all fields like email are present
      await refreshAuthProfile(); // Sync AuthStore
      setEditModalVisible(false);
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Profile updated successfully!",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to update profile",
      });
    }
  };
  const [notifications, setNotifications] = useState(true);
  const navigation = useNavigation<any>();



  useEffect(() => {
    fetchUserProfile();
  }, []);

  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const t = useLanguageStore((s) => s.t);
  const deleteAccount = useUserStore((s) => s.deleteAccount);

  const loginAsGuest = useAuthStore((s) => s.loginAsGuest);

  const handleDeleteAccount = () => {
    Alert.alert(
      t.settings.delete_confirmation_title,
      t.settings.delete_confirmation_message,
      [
        { text: t.settings.cancel, style: "cancel" },
        {
          text: t.settings.delete_account,
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccount();
              await logout();
              await loginAsGuest(); // Auto-login as guest
              // AppNavigator will handle the transition to MainStack based on the new token
            } catch (error) {
              Alert.alert("Error", "Failed to delete account");
            }
          },
        },
      ],
    );
  };

  const loginWithGoogle = () =>
    Toast.show({ type: "info", text1: "Coming soon!" });

  const handleLogout = async () => {
    await logout();
    await loginAsGuest(); // Auto-login as guest -> Goes to "My Groups"

    // Force reset navigation to Main stack (Home) to refresh all screens and remove Settings from back stack
    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  /*
  useEffect(() => {
    const fetchOfferingsAndInfo = async () => {
      try {
        // Fetch Offerings
        const offerings = await Purchases.getOfferings();
        if (offerings.current !== null && offerings.current.availablePackages.length !== 0) {
          setCurrentPackage(offerings.current.availablePackages[0]);
        }
        
        // Fetch current Subscription Status
        const customerInfo = await Purchases.getCustomerInfo();
        if (typeof customerInfo.entitlements.active['FairBro Pro'] !== "undefined") {
          setIsPro(true);
        } else {
          setIsPro(false);
        }
      } catch (e) {
        console.error("Error fetching RevenueCat info", e);
      }
    };

    // 1. Lần đầu Component Mount hoặc đổi trạng thái Modal
    fetchOfferingsAndInfo();

    // 2. Lắng nghe trạng thái App để tự chạy lại khi User từ Cài Đặt/Google Play quay lại App
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        fetchOfferingsAndInfo();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [subscriptionModalVisible]);

  const handleUpgradePremium = () => {
    setSubscriptionModalVisible(true);
  };

  const handleSubscribe = async () => {
    if (!currentPackage) {
      Alert.alert("Lỗi", "Đang tải dữ liệu gói, vui lòng thử lại sau.");
      return;
    }
    
    try {
      setIsPurchasing(true);
      const { customerInfo } = await Purchases.purchasePackage(currentPackage);
      
      // Kiểm tra xem user có quyền Premium chưa (Tên entitlement là 'FairBro Pro' theo cấu hình)
      if (typeof customerInfo.entitlements.active['FairBro Pro'] !== "undefined") {
        Alert.alert(t.common?.info || "Thông báo", "Đăng ký thành công! Bạn đã là thành viên Premium.");
        setSubscriptionModalVisible(false);
        // Wait for webhook to hit BE
        setTimeout(async () => {
          await fetchUserProfile();
          await refreshAuthProfile(); // Sync AuthStore
        }, 3000);
      }
    } catch (error: any) {
      if (!error.userCancelled) {
         Alert.alert("Lỗi thanh toán", error.message);
      }
    } finally {
      setIsPurchasing(false);
    }
  };
  */

  return (
    <>
      <SettingsTemplate
        name={user?.name}
        email={user?.email}
        onSignInEmail={() => navigation.getParent()?.navigate("Auth")}
        onToggleNotifications={(v) => setNotifications(v)}
        notificationsEnabled={notifications}
        onLogout={handleLogout}
        colorScheme={colorScheme}
        onToggleTheme={handleToggleTheme}
        language={language}
        onSelectLanguage={setLanguage}
        t={t}
        onEditProfile={handleOpenEdit}
        onDeleteProfile={user?.email ? handleDeleteAccount : undefined}
        onSignInGoogle={loginWithGoogle}
        // onUpgradePremium={handleUpgradePremium}
        // isPro={isPro}
      />

      {/* Subscription ActionSheet (Modal) */}
      {/*
      <Modal
        animationType="slide"
        transparent={true}
        visible={subscriptionModalVisible}
        onRequestClose={() => setSubscriptionModalVisible(false)}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
          activeOpacity={1}
          onPress={() => setSubscriptionModalVisible(false)}
        >
          <View style={{ flex: 1, justifyContent: 'flex-end' }}>
            <TouchableOpacity activeOpacity={1} style={{ height: '70%', backgroundColor: color.background, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
              <SubscriptionTemplate
                color={color}
                features={features}
                currentPackage={currentPackage}
                isPurchasing={isPurchasing}
                onSubscribe={handleSubscribe}
                onBack={() => setSubscriptionModalVisible(false)}
              />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      */}


      {/* Simple Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={handleCloseEdit}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "padding"}
          className="flex-1"
        >
          <TouchableOpacity 
             style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} 
             activeOpacity={1} 
             onPress={handleCloseEdit} 
          />
          <View className="bg-white dark:bg-slate-800 rounded-t-3xl p-6 shadow-xl pb-10">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-slate-900 dark:text-white">
                {t.settings.edit_profile}
              </Text>
              <TouchableOpacity
                onPress={handleCloseEdit}
                activeOpacity={0.7}
              >
                <Text className="text-slate-500 dark:text-slate-400 text-base">
                  {t.settings.cancel}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="mb-4">
              <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                {t.settings.full_name}
              </Text>
              <TextInput
                className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl p-4 text-base text-slate-900 dark:text-white"
                value={newName}
                onChangeText={setNewName}
                placeholder={t.settings.full_name}
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Add Avatar Input if needed later */}

            <TouchableOpacity
              className="bg-[#3B82F6] p-4 rounded-xl items-center mt-4 mb-6 active:bg-[#2563EB]"
              onPress={handleSaveProfile}
              disabled={isLoading}
              activeOpacity={1}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-lg">
                  {t.settings.save_changes}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Custom Unsaved Changes Confirmation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={unsavedModalVisible}
        onRequestClose={() => setUnsavedModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="w-[85%] bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl">
            <Text className="text-xl font-bold text-slate-900 dark:text-white mb-2 text-center">
              {t.settings.unsaved_changes_title || "Chưa lưu thay đổi"}
            </Text>
            <Text className="text-base text-slate-600 dark:text-slate-300 mb-6 text-center">
              {t.settings.unsaved_changes_msg || "Bạn có sửa tên mà chưa lưu. Bạn có chắc chắn muốn thoát?"}
            </Text>
            <View className="flex-row justify-between gap-3">
              <TouchableOpacity 
                className="flex-1 py-3 rounded-xl items-center justify-center bg-slate-100 dark:bg-slate-700"
                onPress={() => setUnsavedModalVisible(false)}
              >
                <Text className="text-slate-700 dark:text-slate-50 font-semibold text-base">
                  {t.common?.cancel || "Hủy"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                className="flex-1 py-3 rounded-xl items-center justify-center bg-red-100 dark:bg-[#451a1a]"
                onPress={() => {
                  setUnsavedModalVisible(false);
                  setNewName(user?.name || "");
                  setEditModalVisible(false);
                }}
              >
                <Text className="text-red-600 dark:text-red-300 font-semibold text-base">
                  {t.group_settings?.discard || "Thoát"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

import React from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/atoms/Text/Text";
import { useLanguageStore } from "@/services/store/language.store";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GroupDetailScreen({ navigation, route }: any) {
  const t = useLanguageStore((s) => s.t);
  const groupName = route.params?.groupName || "Vung Tau trip"; // Mock or param

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-900">
        
      {/* 1. Nice Header Area */}
      <LinearGradient
        colors={['#4F46E5', '#3B82F6']}
        className="pt-12 pb-6 px-5 rounded-b-[30px] shadow-lg"
      >
        <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => navigation.goBack()} className="w-10 h-10 bg-white/20 rounded-full justify-center items-center">
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate("Settings")} className="w-10 h-10 bg-white/20 rounded-full justify-center items-center">
                <Ionicons name="settings-outline" size={22} color="white" />
            </TouchableOpacity>
        </View>
        
        <View className="mt-6">
            <Text className="text-white opacity-80 text-sm font-medium uppercase tracking-wider">{t.group_detail.title}</Text>
            <Text className="text-white text-3xl font-extrabold mt-1">{groupName}</Text>
            <View className="flex-row items-center mt-2">
                <View className="bg-emerald-400 px-2 py-0.5 rounded text-xs">
                    <Text className="text-white text-xs font-bold">+ 350k VND</Text>
                </View>
                <Text className="text-white/80 text-xs ml-2">Total Balance</Text>
            </View>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 -mt-4 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* 2. Quick Actions */}
        <View className="flex-row justify-between mb-6">
            <TouchableOpacity 
                onPress={() => navigation.navigate("AddExpense")}
                className="bg-white dark:bg-slate-800 flex-1 mr-3 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 items-center justify-center"
            >
                <View className="w-12 h-12 bg-blue-100 dark:bg-blue-500/20 rounded-full items-center justify-center mb-2">
                    <MaterialCommunityIcons name="playlist-plus" size={26} color="#3B82F6" />
                </View>
                <Text className="text-slate-700 dark:text-slate-200 font-bold text-center">{t.group_detail.add_expense}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                onPress={() => navigation.navigate("DebtDetail")}
                className="bg-white dark:bg-slate-800 flex-1 ml-3 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 items-center justify-center"
            >
                <View className="w-12 h-12 bg-purple-100 dark:bg-purple-500/20 rounded-full items-center justify-center mb-2">
                    <MaterialCommunityIcons name="file-document-outline" size={26} color="#A855F7" />
                </View>
                <Text className="text-slate-700 dark:text-slate-200 font-bold text-center">{t.balance.details}</Text>
            </TouchableOpacity>
        </View>

        {/* 3. New Expense Input Mock */}
        <View className="bg-slate-800 dark:bg-slate-800 rounded-3xl p-5 mb-6">
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-white font-bold text-lg">{t.group_detail.new_expense_title}</Text>
                <TouchableOpacity className="bg-white/10 p-2 rounded-lg">
                    <MaterialCommunityIcons name="qrcode-scan" size={20} color="#60A5FA" />
                </TouchableOpacity>
            </View>
            
            <View className="bg-slate-700/50 rounded-xl p-3 mb-3">
                <Text className="text-slate-400">{t.group_detail.expense_content_placeholder}</Text>
            </View>
            
            <Text className="text-4xl text-white font-bold mb-6">₫ 0</Text>

            <TouchableOpacity className="bg-blue-500 py-3 rounded-xl items-center">
                <Text className="text-white font-bold">✓ {t.group_detail.add_expense_btn}</Text>
            </TouchableOpacity>
        </View>

        {/* 4. Recent Activity */}
        <Text className="text-slate-800 dark:text-white font-bold text-lg mb-3">{t.group_detail.recent_activity}</Text>
        <View className="gap-3">
             {/* Mock Item */}
            <View className="bg-white dark:bg-slate-800 p-4 rounded-2xl flex-row items-center border border-slate-100 dark:border-slate-700">
                <View className="w-10 h-10 bg-amber-100 dark:bg-amber-500/20 rounded-full justify-center items-center mr-3">
                     <MaterialCommunityIcons name="food" size={20} color="#F59E0B" />
                </View>
                <View className="flex-1">
                    <Text className="text-slate-800 dark:text-white font-bold text-base">Ăn trưa</Text>
                    <Text className="text-slate-500 text-xs">Bạn trả • Hôm nay</Text>
                </View>
                <Text className="text-emerald-500 font-bold text-base">+ 120k</Text>
            </View>
             {/* Mock Item 2 */}
            <View className="bg-white dark:bg-slate-800 p-4 rounded-2xl flex-row items-center border border-slate-100 dark:border-slate-700">
                <View className="w-10 h-10 bg-blue-100 dark:bg-blue-500/20 rounded-full justify-center items-center mr-3">
                     <MaterialCommunityIcons name="taxi" size={20} color="#3B82F6" />
                </View>
                <View className="flex-1">
                    <Text className="text-slate-800 dark:text-white font-bold text-base">Taxi về nhà</Text>
                    <Text className="text-slate-500 text-xs">Hùng trả • Hôm qua</Text>
                </View>
                <Text className="text-red-500 font-bold text-base">- 50k</Text>
            </View>
        </View>

      </ScrollView>
    </View>
  );
}

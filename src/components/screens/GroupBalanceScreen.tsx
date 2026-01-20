import React from "react";
import {
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";
import { Text } from "@/components/atoms/Text/Text";
import { useGroupBalance } from "@/viewmodels/useGroupBalance";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { GroupMember } from "@/domain/models/Group";

import { useAuthStore } from "@/services/store/auth.store";

export function GroupBalanceScreen({ route }: any) {
  const groupId = route.params?.groupId;
  const members = (route.params?.members as GroupMember[]) || [];

  const navigation = useNavigation<any>();
  const { loading, summary, memberBalances } = useGroupBalance(
    groupId,
    members,
  );
  const user = useAuthStore((state) => state.user);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50 dark:bg-slate-900">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const totalBalance = summary?.total_balance || 0;
  const isPositive = totalBalance >= 0;
  const absAmount = Math.abs(totalBalance).toLocaleString("vi-VN");

  // Logic for Info Box - Still personal context
  let infoText = "";
  if (totalBalance > 0) {
    infoText = "Mọi người đang nợ bạn.";
  } else if (totalBalance < 0) {
    infoText = `Bạn đang nợ ${absAmount}đ.`;
  } else {
    infoText = "Bạn đã thanh toán hết.";
  }

  // Member List is now GLOBAL NET BALANCE
  return (
    <ScrollView
      className="flex-1 bg-slate-50 dark:bg-slate-900 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* 1. PERSONAL BALANCE CARD */}
      {/* 1. PERSONAL BALANCE CARD */}
      <View className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 mb-6">
        <View className="flex-row justify-between items-start mb-1">
          <Text className="text-slate-500 font-medium">TỔNG SỐ DƯ CỦA BẠN</Text>
          <View className="bg-blue-500/10 p-2 rounded-full">
            <Ionicons name="wallet" size={20} color="#3B82F6" />
          </View>
        </View>

        <Text
          className={`text-4xl font-extrabold mb-4 ${isPositive ? "text-teal-500" : "text-rose-500"}`}
        >
          {isPositive ? "+" : "-"} {absAmount}{" "}
          <Text className="text-xl text-slate-400 font-normal">đ</Text>
        </Text>

        {/* Info Box */}
        <View
          className={`rounded-xl p-3 flex-row items-center mb-4 ${isPositive ? "bg-teal-50 dark:bg-teal-500/10" : "bg-rose-50 dark:bg-rose-500/10"}`}
        >
          <Ionicons
            name={isPositive ? "information-circle" : "alert-circle"}
            size={20}
            color={isPositive ? "#14B8A6" : "#F43F5E"}
          />
          <Text
            className={`ml-2 flex-1 font-medium ${isPositive ? "text-teal-700 dark:text-teal-400" : "text-rose-700 dark:text-rose-400"}`}
          >
            {infoText}
          </Text>
        </View>

        {/* Detail Button */}
        <TouchableOpacity
          onPress={() => navigation.navigate("DebtDetail", { groupId })}
          className="flex-row justify-center items-center py-3 border border-slate-200 dark:border-slate-600 rounded-xl"
        >
          <MaterialCommunityIcons
            name="text-box-search-outline"
            size={20}
            color="#3B82F6"
          />
          <Text className="text-blue-500 font-bold ml-2">Xem chi tiết</Text>
        </TouchableOpacity>
      </View>

      {/* 2. GROUP BALANCE LIST (ALL MEMBERS) */}
      <Text className="text-slate-800 dark:text-white font-bold text-lg mb-4">
        Số dư thành viên
      </Text>

      <View className="gap-3">
        {memberBalances.map((item, index) => {
          const balance = item.amount;
          const isReceiving = balance >= 0;
          const amountStr = Math.abs(balance).toLocaleString("vi-VN");
          const isMe = item.user.id === user?.id;

          return (
            <View
              key={index}
              className="bg-white dark:bg-slate-800 p-4 rounded-xl flex-row items-center border border-slate-100 dark:border-slate-700 shadow-sm"
            >
              {/* Avatar */}
              {item.user.avatar_url ? (
                <Image
                  source={{ uri: item.user.avatar_url }}
                  className="w-10 h-10 rounded-full mr-3"
                />
              ) : (
                <View className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-full justify-center items-center mr-3">
                  <Text className="font-bold text-slate-500">
                    {item.user.name?.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}

              <View className="flex-1">
                <View className="flex-row items-center">
                  <Text className="text-slate-800 dark:text-white font-bold text-base mr-2">
                    {item.user.name}
                  </Text>
                  {isMe && (
                    <View className="bg-slate-200 dark:bg-slate-600 px-2 py-0.5 rounded-md">
                      <Text className="text-xs text-slate-600 dark:text-slate-300 font-bold">
                        Tôi
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  className={`text-xs font-medium ${isReceiving ? "text-teal-500" : "text-rose-500"}`}
                >
                  {balance === 0
                    ? "Đã thanh toán"
                    : isReceiving
                      ? "Nhận lại"
                      : "Phải trả"}
                </Text>
              </View>

              {balance !== 0 && (
                <Text
                  className={`font-bold text-base ${isReceiving ? "text-teal-500" : "text-rose-500"}`}
                >
                  {isReceiving ? "+" : "-"} {amountStr} đ
                </Text>
              )}
              {balance === 0 && (
                <Ionicons name="checkmark-circle" size={20} color="#14B8A6" />
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

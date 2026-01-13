import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProfile } from '@/viewmodels/useProfile';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = ReturnType<typeof useProfile>;

export default function ProfileTemplate({ user, colorScheme, toggleColorScheme, onLogout, onEditProfile }: Props) {
  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white dark:bg-slate-900">
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 py-3 border-b border-gray-100 dark:border-slate-800">
        <TouchableOpacity onPress={() => {}} className="w-10">
            {/* Back button logic would go here if needed, or hidden if main tab */}
            {/* Using header context usually, but visual design shows header */}
             <Ionicons name="arrow-back" size={24} color={isDark ? '#FFF' : '#0F172A'} /> 
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 dark:text-white">Tài khoản</Text>
        <TouchableOpacity onPress={onEditProfile} className="w-10 items-end">
          <Text className="text-blue-500 font-semibold">Sửa</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* User Info */}
        <View className="items-center mt-6 mb-8">
          <View className="relative">
            <View className="w-24 h-24 rounded-full bg-orange-200 overflow-hidden items-center justify-center border-4 border-white dark:border-slate-800">
                {/* Placeholder Avatar Image if needed, or simple graphics */}
                <Image 
                    source={{ uri: 'https://avatar.iran.liara.run/public/boy' }} 
                    className="w-full h-full"
                />
            </View>
            <TouchableOpacity className="absolute bottom-0 right-0 bg-blue-500 p-1.5 rounded-full border-2 border-white dark:border-slate-900">
              <Ionicons name="camera" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text className="text-xl font-bold text-slate-900 dark:text-white mt-3">{user.name}</Text>
          <Text className="text-slate-500 dark:text-slate-400 text-sm">{user.email}</Text>
        </View>

        {/* Stats Cards */}
        <View className="flex-row px-4 gap-4 mb-8">
          {/* Groups Joined */}
          <View className="flex-1 bg-white dark:bg-slate-800 p-4 rounded-2xl items-center shadow-sm border border-gray-100 dark:border-slate-700">
            <View className="w-10 h-10 bg-blue-100 dark:bg-slate-700 rounded-full items-center justify-center mb-2">
              <Ionicons name="people" size={20} color="#3B82F6" />
            </View>
            <Text className="text-xl font-bold text-slate-900 dark:text-white">{user.groupsCount}</Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400 text-center">Nhóm tham gia</Text>
          </View>

          {/* Current Balance */}
          <View className="flex-1 bg-white dark:bg-slate-800 p-4 rounded-2xl items-center shadow-sm border border-gray-100 dark:border-slate-700">
             <View className="w-10 h-10 bg-emerald-100 dark:bg-slate-700 rounded-full items-center justify-center mb-2">
              <Ionicons name="wallet" size={20} color="#10B981" />
            </View>
            <Text className="text-xl font-bold text-emerald-500">+{user.balance / 1000}k</Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400 text-center">Số dư hiện tại</Text>
          </View>
        </View>

        {/* Common Settings Group Header */}
        <Text className="px-4 text-xs font-semibold text-slate-400 uppercase mb-2">Cài đặt chung</Text>

        {/* Settings List */}
        <View className="mx-4 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden mb-8">
            {/* Personal Info */}
            <TouchableOpacity className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-slate-700">
                <View className="w-8 h-8 rounded-full bg-blue-100 dark:bg-slate-700 items-center justify-center mr-3">
                    <Ionicons name="person" size={16} color="#3B82F6" />
                </View>
                <Text className="flex-1 text-base font-medium text-slate-900 dark:text-white">Thông tin cá nhân</Text>
                <Ionicons name="chevron-forward" size={20} color={isDark ? '#475569' : '#CBD5E1'} />
            </TouchableOpacity>

            {/* Language */}
            <TouchableOpacity className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-slate-700">
                <View className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-slate-700 items-center justify-center mr-3">
                    <Ionicons name="globe-outline" size={16} color="#10B981" />
                </View>
                <Text className="flex-1 text-base font-medium text-slate-900 dark:text-white">Ngôn ngữ</Text>
                <Text className="text-slate-500 dark:text-slate-400 mr-2">Tiếng Việt</Text>
                <Ionicons name="chevron-forward" size={20} color={isDark ? '#475569' : '#CBD5E1'} />
            </TouchableOpacity>

            {/* Dark Mode */}
            <View className="flex-row items-center px-4 py-3">
                 <View className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center mr-3">
                    <Ionicons name="moon" size={16} color={isDark ? '#94A3B8' : '#64748B'} />
                </View>
                <Text className="flex-1 text-base font-medium text-slate-900 dark:text-white">Chế độ tối</Text>
                <Switch 
                    value={isDark} 
                    onValueChange={toggleColorScheme}
                    trackColor={{ false: '#E2E8F0', true: '#3B82F6' }}
                    thumbColor={'#FFFFFF'}
                />
            </View>
        </View>

        {/* Logout Button */}
        <View className="px-4">
            <TouchableOpacity 
                onPress={onLogout}
                className="w-full bg-red-50 dark:bg-red-900/20 py-4 rounded-xl items-center border border-red-100 dark:border-red-900/30"
            >
                <Text className="text-red-500 font-bold text-base">Đăng xuất</Text>
            </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

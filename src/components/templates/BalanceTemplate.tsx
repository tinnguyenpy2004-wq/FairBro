import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBalance } from '@/viewmodels/useBalance';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguageStore } from '@/services/store/language.store';

type Props = ReturnType<typeof useBalance>;

export default function BalanceTemplate({ myBalance, balanceChanges }: Props) {
    const t = useLanguageStore((s) => s.t);
    
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-gray-50 dark:bg-slate-900">
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Your Balance Card */}
        <View className="bg-white dark:bg-slate-800 rounded-3xl p-5 mb-6 shadow-lg mt-4 border border-gray-100 dark:border-slate-700">
          <View className="flex-row justify-between mb-2">
            <Text className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">{t.balance.total_balance}</Text>
            <View className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-500/20 items-center justify-center">
              <Ionicons name="wallet" size={20} color="#10B981" />
            </View>
          </View>
          
          <Text className="text-emerald-500 dark:text-emerald-400 text-4xl font-bold mb-4">
            + {myBalance.amount.toLocaleString('vi-VN')} {myBalance.currency}
          </Text>

          <View className="flex-row items-center bg-emerald-50 dark:bg-emerald-500/10 p-3 rounded-xl gap-2 mb-4 border border-emerald-100 dark:border-emerald-500/20">
            <Ionicons name="information-circle" size={20} color="#10B981" />
            <Text className="text-slate-700 dark:text-slate-300 text-sm flex-1">
              <Text className="font-bold">{myBalance.debtors.join(', ')}</Text> đang nợ bạn.
            </Text>
          </View>

          <TouchableOpacity className="flex-row items-center justify-center py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 gap-2">
            <Ionicons name="receipt-outline" size={20} color="#3B82F6" />
            <Text className="text-blue-500 font-semibold">{t.balance.details}</Text>
          </TouchableOpacity>
        </View>

        {/* Balance Changes List */}
        <Text className="text-slate-900 dark:text-white text-lg font-bold mb-3">{t.group_detail.recent_activity}</Text>

        <View className="pb-8 gap-3">
          {balanceChanges.map((item) => (
            <View key={item.id} className="bg-white dark:bg-slate-800 rounded-2xl p-4 flex-row justify-between items-center shadow-sm">
              <View>
                <View className="flex-row items-center gap-2">
                  <Text className="text-slate-900 dark:text-white text-base font-semibold">{item.user}</Text>
                  {item.isMe && (
                    <View className="bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                      <Text className="text-slate-600 dark:text-slate-400 text-[10px]">Tôi</Text>
                    </View>
                  )}
                </View>
                <Text className={`text-sm mt-1 ${item.type === 'receivable' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {item.type === 'receivable' ? t.balance.owe_you : t.balance.you_owe}
                </Text>
              </View>
              <Text className={`text-base font-bold ${item.type === 'receivable' ? 'text-emerald-500' : 'text-rose-500'}`}>
                {item.type === 'receivable' ? '+' : '-'} {Math.abs(item.amount).toLocaleString('vi-VN')} đ
              </Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}


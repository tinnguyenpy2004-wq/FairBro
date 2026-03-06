import { formatCurrency } from '@/utils/formatCurrency';
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBalance } from '@/viewmodels/useBalance';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguageStore } from '@/services/store/language.store';

type Props = ReturnType<typeof useBalance>;

export default function BalanceTemplate({ myBalance, groupBalances }: Props) {
    const t = useLanguageStore((s) => s.t);
    
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-slate-100 dark:bg-slate-900">
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Your Balance Card */}
        <View className="bg-white dark:bg-slate-800 rounded-3xl p-5 mb-6 shadow-lg mt-4 border border-gray-100 dark:border-slate-700">
          <View className="flex-row justify-between mb-2">
            <Text 
              className="flex-1 text-slate-800 dark:text-slate-200 text-lg font-bold pr-2"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {t.balance.total_balance}
            </Text>
            <View className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-500/20 items-center justify-center">
              <Ionicons name="wallet" size={20} color="#3B82F6" />
            </View>
          </View>
          
          <Text className={`text-4xl font-bold mb-4 ${myBalance.isPositive ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
            {`${myBalance.isPositive ? '+' : ''} ${formatCurrency(myBalance.amount)}`}
          </Text>

          {myBalance.debtors.length > 0 && (
            <View className="flex-row items-center bg-emerald-50 dark:bg-emerald-500/10 p-3 rounded-xl gap-2 mb-4 border border-emerald-100 dark:border-emerald-500/20">
                <Ionicons name="information-circle" size={20} color="#10B981" />
                <Text className="text-slate-700 dark:text-slate-300 text-sm flex-1">
                <Text className="font-bold">{myBalance.debtors.join(', ')}</Text> {t.balance.owe_you.toLowerCase()}.
                </Text>
            </View>
          )}

          {!myBalance.isPositive && myBalance.amount !== 0 && (
             <View className="flex-row items-center bg-rose-50 dark:bg-rose-500/10 p-3 rounded-xl gap-2 mb-4 border border-rose-100 dark:border-rose-500/20">
                <Ionicons name="alert-circle" size={20} color="#F43F5E" />
                <Text className="text-slate-700 dark:text-slate-300 text-sm flex-1">
                 {t.balance.you_owe_total} <Text className="font-bold text-rose-500">{formatCurrency(Math.abs(myBalance.amount))}</Text>
                </Text>
            </View>
          )}
        </View>

        {/* Group Balances List */}
        <Text className="text-slate-900 dark:text-white text-lg font-bold mb-3">{t.balance.group_balances}</Text>

        <View className="pb-8 gap-3">
          {groupBalances.map((item) => {
             const isPositive = item.amount >= 0;
             const isZero = item.amount === 0;
             
             return (
            <View key={item.groupId} className="bg-white dark:bg-slate-800 rounded-2xl p-4 flex-row justify-between items-center shadow-sm border border-slate-100 dark:border-slate-700">
              <View className="flex-row items-center gap-3">
                 {/* Group Icon Placeholder - could be improved if we had group type */}
                 <View className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 items-center justify-center">
                    <Ionicons name="people" size={20} color="#64748B" />
                 </View>
                 <View>
                    <Text className="text-slate-900 dark:text-white text-base font-bold">{item.groupName}</Text>
                    <Text className={`text-xs mt-0.5 font-medium ${isZero ? 'text-slate-400' : (isPositive ? 'text-emerald-500' : 'text-rose-500')}`}>
                        {isZero ? t.balance.settled : (isPositive ? t.balance.owe_you : t.balance.you_owe)}
                    </Text>
                 </View>
              </View>

              {!isZero && (
              <Text className={`text-base font-bold ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                {`${isPositive ? '+' : ''} ${formatCurrency(Math.abs(item.amount))}`}
              </Text>
              )}
               {isZero && (
                  <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              )}
            </View>
          )})}
          
          {groupBalances.length === 0 && (
              <Text className="text-center text-slate-400 mt-4">{t.balance.no_joined_groups}</Text>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}


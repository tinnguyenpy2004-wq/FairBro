import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import Toast from 'react-native-toast-message';
import { Text } from '@/components/atoms/Text/Text';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/services/store/auth.store';
import { getGroupDebtsApi, getMyGroupBalanceApi, DebtItem, GroupBalanceSummary } from '@/services/api/group.api';
import { createSettlementApi, confirmSettlementApi } from '@/services/api/settlement.api'; // Updated import


import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguageStore } from '@/services/store/language.store';
import { useColorScheme } from 'nativewind';

export const GroupDebtDetailScreen = () => {
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { groupId } = route.params;
    const user = useAuthStore(state => state.user);
    const t = useLanguageStore((s) => s.t);
    const { colorScheme } = useColorScheme();
    
    const [loading, setLoading] = useState(true);
    const [balanceSummary, setBalanceSummary] = useState<GroupBalanceSummary | null>(null);
    const [allDebts, setAllDebts] = useState<DebtItem[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [balanceRes, debtsRes] = await Promise.all([
                    getMyGroupBalanceApi(groupId),
                    getGroupDebtsApi(groupId)
                ]);
                setBalanceSummary(balanceRes);
                setAllDebts(debtsRes.debts);
            } catch (error) {
                console.error("Failed to fetch debt details", error);
            } finally {
                setLoading(false);
            }
        };

        if (groupId) {
            fetchData();
        }
    }, [groupId]);

    // Hide Parent Tab Bar


    if (loading) {
        return (
             <View className="flex-1 justify-center items-center bg-slate-50 dark:bg-slate-900">
                <ActivityIndicator size="large" color="#3B82F6" />
            </View>
        );
    }

    const myDebts = allDebts.filter(d => d.from_user_id === user?.id || d.to_user_id === user?.id);
    const otherDebts = allDebts.filter(d => d.from_user_id !== user?.id && d.to_user_id !== user?.id);

    const isPositive = parseFloat(balanceSummary?.net_balance || "0") >= 0;
    const absNetBalance = Math.abs(parseFloat(balanceSummary?.net_balance || "0"));

    const handleMarkPaid = async (item: DebtItem) => {
        try {
            setLoading(true);
            const settlement = await createSettlementApi(groupId, {
                to_user_id: item.to_user_id, // Pay to the creditor
                amount: parseFloat(item.amount),
                currency: item.currency,
                method: 'cash',
                note: t.debt_detail.mark_paid
            });

            // 2. Auto Confirm (Attempt to confirm from both sides as requested)
            if (settlement?.id) {
                console.log("🔥 Auto-Confirming Settlement:", settlement.id);
                try {
                     // First call
                    await confirmSettlementApi(settlement.id, { action: 'confirm' });
                    // Second call
                    await confirmSettlementApi(settlement.id, { action: 'confirm' });
                    console.log("✅ Double Confirm executed");
                } catch (cErr) {
                    console.error("❌ Auto-Confirm Failed:", cErr);
                }
            }
            Toast.show({
                type: 'success',
                text1: t.debt_detail.mark_paid_success, // Ensure translation key exists or use hardcode for now
                text2: `${t.debt_detail.you} -> ${item.to_user_name}: ${Math.round(parseFloat(item.amount)).toLocaleString('vi-VN').replace(/,/g, '.')}`
            });
            // Reload data
            const [balanceRes, debtsRes] = await Promise.all([
                getMyGroupBalanceApi(groupId),
                getGroupDebtsApi(groupId)
            ]);
            setBalanceSummary(balanceRes);
            setAllDebts(debtsRes.debts);
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: "Lỗi thanh toán",
                text2: error?.response?.data?.message || "Vui lòng thử lại"
            });
        } finally {
            setLoading(false);
        }
    };

    const renderDebtItem = (item: DebtItem, isMine: boolean) => {
        // Logically: "From" owes "To".
        // If I am "From", I owe.
        const isIOwe = item.from_user_id === user?.id;

        const fromName = item.from_user_id === user?.id ? t.debt_detail.you : item.from_user_name;
        const toName = item.to_user_id === user?.id ? t.debt_detail.you : item.to_user_name;
        
        return (
            <View key={`${item.from_user_id}-${item.to_user_id}-${item.amount}`} className="bg-white dark:bg-slate-800 p-4 rounded-xl mb-3 border border-slate-200 dark:border-slate-700 shadow-sm">
                 <View className="flex-row items-center mb-2">
                    <Text className="text-slate-800 dark:text-white text-lg font-medium">
                        <Text className="font-bold">{fromName}</Text> <Text className="font-extrabold mx-1">{t.debt_detail.owes}</Text> <Text className="font-bold">{toName}</Text>
                    </Text>
                 </View>
                 
                 <Text className="text-emerald-500 dark:text-emerald-400 text-2xl font-bold mb-3">
                    {Math.round(parseFloat(item.amount)).toLocaleString('vi-VN').replace(/,/g, '.')} {item.currency === 'VND' ? 'đ' : item.currency}
                 </Text>

                 {/* Only show Mark Paid if I am the Debtor (I owe money) */}
                 {isMine && isIOwe && (
                     <View className="mt-1">
                         <TouchableOpacity 
                            onPress={() => handleMarkPaid(item)}
                            className="w-full py-3 rounded-xl bg-blue-600 items-center active:bg-blue-700"
                         >
                            <Text className="text-white font-bold text-base">{t.debt_detail.mark_paid}</Text>
                        </TouchableOpacity>
                     </View>
                 )}
            </View>
        );
    };

    return (
        <SafeAreaView edges={['top']} className="flex-1 bg-slate-50 dark:bg-slate-900">
            {/* Header / Navigation Bar Placeholder */}
            <View className="px-4 py-2 flex-row items-center border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Ionicons name="arrow-back" size={24} color={colorScheme === 'dark' ? "white" : "#1E293B"} />
                </TouchableOpacity>
                <Text className="text-slate-900 dark:text-white text-lg font-bold">{t.debt_detail.title}</Text>
            </View>

            <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 40 }}>
                {/* 1. Summary Card */}
                 <View className="bg-white dark:bg-slate-800 rounded-2xl p-6 mb-6 items-center border border-slate-200 dark:border-slate-700 shadow-sm">
                    <Text className="text-slate-500 dark:text-slate-400 text-sm font-uppercase mb-2">
                        {isPositive ? t.debt_detail.total_receive : t.debt_detail.total_pay}
                    </Text>
     <Text className={`text-4xl font-bold ${isPositive ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                        {Math.round(absNetBalance).toLocaleString('vi-VN').replace(/,/g, '.')} {balanceSummary?.currency === 'VND' ? 'đ' : balanceSummary?.currency}
                    </Text>
                 </View>

                {/* 2. My Debts */}
                {myDebts.length > 0 && (
                    <View className="mb-6">
                        {myDebts.map(d => renderDebtItem(d, true))}
                    </View>
                )}

                 {/* 3. Other Debts */}
                 {otherDebts.length > 0 && (
                    <View>
                        <Text className="text-slate-500 dark:text-slate-400 font-medium mb-3 ml-1">{t.debt_detail.other_debts}</Text>
                        {otherDebts.map(d => renderDebtItem(d, false))}
                    </View>
                )}
                
                {allDebts.length === 0 && (
                    <Text className="text-slate-500 text-center mt-10">{t.debt_detail.no_debt}</Text>
                )}

            </ScrollView>
        </SafeAreaView>
    );
};

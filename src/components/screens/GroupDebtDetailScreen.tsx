import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import Toast from 'react-native-toast-message';
import { Text } from '@/components/atoms/Text/Text';
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/services/store/auth.store';
import { getGroupDebtsApi, getMyGroupBalanceApi, DebtItem, GroupBalanceSummary } from '@/services/api/group.api';
import { createSettlementApi, confirmSettlementApi, getMySettlementsApi } from '@/services/api/settlement.api';
import { Settlement } from '@/domain/models/Settlement';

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
    const [pendingSettlements, setPendingSettlements] = useState<Settlement[]>([]);

    const fetchData = async () => {
        if (!groupId) return;
        try {
            setLoading(true);
            const [balanceRes, debtsRes, settlementsRes] = await Promise.all([
                getMyGroupBalanceApi(groupId),
                getGroupDebtsApi(groupId),
                getMySettlementsApi({ status: 'pending', group_id: groupId, limit: 50 })
            ]);
            setBalanceSummary(balanceRes);
            setAllDebts(debtsRes.debts);
            setPendingSettlements(settlementsRes.items || []);
        } catch (error) {
            console.error("Failed to fetch debt details", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [groupId]);

    const handleMarkPaid = async (item: DebtItem) => {
        try {
            setLoading(true);
            await createSettlementApi(groupId, {
                to_user_id: item.to_user_id,
                amount: parseFloat(item.amount),
                currency: item.currency,
                method: 'cash',
                note: t.debt_detail.mark_paid
            });

            Toast.show({
                type: 'success',
                text1: "Đã gửi yêu cầu",
                text2: "Vui lòng chờ người nhận xác nhận",
            });
            
            fetchData(); // Reload to show pending state
        } catch (error: any) {
             const msg = error?.response?.data?.message;
             if (error?.response?.status === 400 || error?.response?.status === 409) {
                 Toast.show({ type: 'error', text1: "Yêu cầu trùng lặp", text2: "Đã có giao dịch đang chờ xử lý" });
             } else if (error?.response?.status === 422) {
                 Toast.show({ type: 'error', text1: "Lỗi số tiền", text2: "Phải thanh toán toàn bộ số nợ" });
             } else {
                Toast.show({
                    type: 'error',
                    text1: "Lỗi thanh toán",
                    text2: msg || "Vui lòng thử lại"
                });
             }
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmDeny = async (settlementId: string, action: 'confirm' | 'deny') => {
        try {
            setLoading(true);
            await confirmSettlementApi(settlementId, { action });
            Toast.show({
                type: 'success',
                text1: action === 'confirm' ? "Đã xác nhận" : "Đã từ chối",
            });
            fetchData();
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: "Đã có lỗi xảy ra",
                text2: error?.response?.data?.message
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
             <LoadingScreen />
        );
    }

    const myDebts = allDebts.filter(d => d.from_user_id === user?.id || d.to_user_id === user?.id);
    const otherDebts = allDebts.filter(d => d.from_user_id !== user?.id && d.to_user_id !== user?.id);

    const isPositive = parseFloat(balanceSummary?.net_balance || "0") >= 0;
    const absNetBalance = Math.abs(parseFloat(balanceSummary?.net_balance || "0"));

    // Function to check if I have already sent a request for this debt
    const getPendingStatus = (debtItem: DebtItem) => {
        // Find a pending settlement where:
        // I am the Sender (from_user_id) AND The Creditor is the Receiver (to_user_id)
        // AND amount matches (approx check due to float)
        return pendingSettlements.find(s => 
            s.from_user_id === user?.id && 
            s.to_user_id === debtItem.to_user_id &&
            Math.abs(s.amount - parseFloat(debtItem.amount)) < 1 // Loose check for float diff
        );
    };

    const renderPendingSettlement = (item: Settlement) => {
        const isIncoming = item.to_user_id === user?.id; // Someone paid me
        // For display: if incoming, show "From User Name?" (Need name, currently UI might lack connection to name map, but simple logic:
        // Getting names is hard here without a map. But let's assume valid ID.
        
        return (
            <View key={item.id} className="bg-orange-50 dark:bg-slate-800 p-4 rounded-xl mb-3 border border-orange-200 dark:border-slate-700">
                <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-orange-600 dark:text-orange-400 font-bold">
                        {isIncoming ? "Yêu cầu duyệt" : "Đang chờ duyệt"}
                    </Text>
                     <Text className="text-slate-500 text-xs">
                        {new Date(item.created_at).toLocaleDateString('vi-VN')}
                    </Text>
                </View>
                
                 <Text className="text-slate-800 dark:text-white text-lg font-medium mb-3">
                    {Math.round(item.amount).toLocaleString('en-US')} {item.currency}
                 </Text>

                 {isIncoming && (
                     <View className="flex-row gap-3">
                         <TouchableOpacity 
                            onPress={() => handleConfirmDeny(item.id, 'confirm')}
                            className="flex-1 py-2 bg-emerald-500 rounded-lg items-center"
                         >
                             <Text className="text-white font-bold">Đồng ý</Text>
                         </TouchableOpacity>
                         <TouchableOpacity 
                            onPress={() => handleConfirmDeny(item.id, 'deny')}
                            className="flex-1 py-2 bg-rose-500 rounded-lg items-center"
                         >
                             <Text className="text-white font-bold">Từ chối</Text>
                         </TouchableOpacity>
                     </View>
                 )}
            </View>
        );
    };

    const renderDebtItem = (item: DebtItem, isMine: boolean) => {
        const isIOwe = item.from_user_id === user?.id;
        const pendingRequest = isIOwe ? getPendingStatus(item) : null;
        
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
                    {Math.round(parseFloat(item.amount)).toLocaleString('en-US')} {item.currency === 'VND' ? 'đ' : item.currency}
                 </Text>

                 {/* Only show Mark Paid if I am the Debtor (I owe money) */}
                 {isMine && isIOwe && (
                     <View className="mt-1">
                         {pendingRequest ? (
                             <View className="w-full py-3 rounded-xl bg-slate-300 dark:bg-slate-700 items-center">
                                 <Text className="text-slate-600 dark:text-slate-400 font-bold">Đã gửi yêu cầu</Text>
                             </View>
                         ) : (
                            <TouchableOpacity 
                                onPress={() => handleMarkPaid(item)}
                                className="w-full py-3 rounded-xl bg-blue-600 items-center active:bg-blue-700"
                            >
                                <Text className="text-white font-bold text-base">{t.debt_detail.mark_paid}</Text>
                            </TouchableOpacity>
                         )}
                     </View>
                 )}
            </View>
        );
    };

    const incomingSettlements = pendingSettlements.filter(s => s.to_user_id === user?.id);
    const outgoingSettlements = pendingSettlements.filter(s => s.from_user_id === user?.id);

    return (
        <SafeAreaView edges={['top']} className="flex-1 bg-slate-50 dark:bg-slate-900">
            {/* Header / Navigation Bar Placeholder */}
            <View style={{
                paddingHorizontal: 4,
                height: 56,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colorScheme === 'dark' ? '#1D2A3A' : '#FFFFFF',
                borderBottomWidth: 1,
                borderBottomColor: colorScheme === 'dark' ? '#334155' : '#F1F5F9'
            }}>
                <View style={{position: 'absolute', left: 4, zIndex: 10}}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={{padding: 4}}>
                        <Ionicons name="arrow-back" size={28} color={colorScheme === 'dark' ? "#F8FAFC" : "#0F172A"} />
                    </TouchableOpacity>
                </View>
                <Text style={{
                    fontSize: 20,
                    fontWeight: '800',
                    color: colorScheme === 'dark' ? "#F8FAFC" : "#0F172A"
                }}>
                    {t.debt_detail.title}
                </Text>
            </View>

            <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 40 }}>
                {/* 1. Summary Card */}
                 <View className="bg-white dark:bg-slate-800 rounded-2xl p-6 mb-6 items-center border border-slate-200 dark:border-slate-700 shadow-sm">
                    <Text className="text-slate-500 dark:text-slate-400 text-sm font-uppercase mb-2">
                        {isPositive ? t.debt_detail.total_receive : t.debt_detail.total_pay}
                    </Text>
     <Text className={`text-4xl font-bold ${isPositive ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                        {Math.round(absNetBalance).toLocaleString('en-US')} {balanceSummary?.currency === 'VND' ? 'đ' : balanceSummary?.currency}
                    </Text>
                 </View>

                {/* 2. Pending Actions (New) */}
                {(incomingSettlements.length > 0 || outgoingSettlements.length > 0) && (
                    <View className="mb-6">
                        <Text className="text-slate-500 dark:text-slate-400 font-bold mb-3">Giao dịch đang chờ</Text>
                        {incomingSettlements.map(renderPendingSettlement)}
                        {/* We don't necessarily show outgoing here if it's already reflected in the debt card state, 
                            but showing it is good for visibility */}
                        {outgoingSettlements.map(renderPendingSettlement)}
                    </View>
                )}

                {/* 3. My Debts */}
                {myDebts.length > 0 && (
                    <View className="mb-6">
                        {myDebts.map(d => renderDebtItem(d, true))}
                    </View>
                )}

                 {/* 4. Other Debts */}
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

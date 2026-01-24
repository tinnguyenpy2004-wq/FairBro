import React, { useCallback, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  // useColorScheme, // Remove RN one if using nativewind
} from "react-native";
import { useColorScheme } from "nativewind";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { GroupDetailTemplate } from "@/components/templates/GroupDetailTemplate";
import { GroupDetail_SettingScreen } from "@/components/screens/GroupDetail_SettingScreen";
import { GroupBalanceScreen } from "@/components/screens/GroupBalanceScreen";
import { GroupPhotosScreen } from "@/components/screens/GroupPhotosScreen";
import ExpenseItem from "@/components/molecules/ExpenseItem/ExpenseItem";
import { Text as AppText } from "@/components/atoms/Text/Text"; // Fixed import
import { Colors } from "@/constants/Colors";
import {
  getGroupDetailApi,
  GroupDetailResponse,
  TabType,
} from "@/services/api/group.api";
import { getTransactionsApi } from "@/services/api/expense.api";
import { Transaction } from "@/domain/models/Expense";
import Toast from "react-native-toast-message";
import { useLanguageStore } from "@/services/store/language.store";
import { useAuthStore } from "@/services/store/auth.store";

export default function GroupDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId } = route.params;
  const { colorScheme } = useColorScheme(); // Using existing import or nativewind hook
  const isDark = colorScheme === 'dark';
  const theme = colorScheme || "dark";
  const color = Colors[theme];
  const t = useLanguageStore((s) => s.t);
  
  // Hide Parent Tab Bar
  React.useEffect(() => {
    const parent = navigation.getParent();
    if (parent) {
      parent.setOptions({ tabBarStyle: { display: "none" } });
      return () => {
        parent.setOptions({ tabBarStyle: undefined });
      };
    }
  }, [navigation]);
  
  // Get Current User
  const currentUser = useAuthStore(s => s.user);

  const [tab, setTab] = useState<TabType>("expense");
  const [data, setData] = useState<GroupDetailResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Calculate My Expenses
  const myExpenses = React.useMemo(() => {
    return transactions.reduce((sum, t) => sum + (t.your_share || 0), 0);
  }, [transactions]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [groupRes, transRes] = await Promise.all([
        getGroupDetailApi(groupId),
        getTransactionsApi(groupId, 1, 50),
      ]);
      setData(groupRes);
      setTransactions(transRes.transactions);
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể tải dữ liệu nhóm",
      });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, [groupId])
  );

  if (loading || !data) {
    return (
      <View style={[styles.loadingCenter, { backgroundColor: color.background }]}>
        <ActivityIndicator size="large" color={color.primary} />
      </View>
    );
  }

  const renderContent = () => {
    if (tab === "balance") {
      return (
        <GroupBalanceScreen
          route={{ params: { groupId: data.group.id, members: data.members } }}
        />
      );
    }
    if (tab === "photos") {
      return <GroupPhotosScreen groupId={data.group.id} />;
    }
    if (tab === "setting") {
      return (
        <GroupDetail_SettingScreen
          groupData={data?.group}
          members={data?.members}
          onRefresh={fetchAllData}
        />
      );
    }

    // Default: Expense List
    return (
      <View style={{ flex: 1 }}>
        {/* SUMMARY SECTION */}
        <View style={{ 
            backgroundColor: isDark ? "#1E293B" : "#fff", 
            margin: 16, 
            marginTop: 16, // Added margin top to prevent overlap with header
            padding: 16, 
            borderRadius: 16,
            flexDirection: 'row',
            justifyContent: 'space-between',
            elevation: 2,
            shadowColor: "#000",
            shadowOpacity: 0.05,
            shadowRadius: 5
        }}>
            <View>
                <AppText style={{ color: isDark ? "#94A3B8" : "#64748B", fontSize: 12, marginBottom: 4 }}>
                    {t.group_detail.my_expenses || "My Expenses"}
                </AppText>
                <AppText style={{ color: isDark ? "#F8FAFC" : "#0F172A", fontSize: 20, fontWeight: 'bold' }}>
                    {myExpenses.toLocaleString()} ₫
                </AppText> 
            </View>
             <View style={{ alignItems: 'flex-end' }}>
                <AppText style={{ color: isDark ? "#94A3B8" : "#64748B", fontSize: 12, marginBottom: 4 }}>
                    {t.group_detail.total_expenses || "Total Expenses"}
                </AppText>
                <AppText style={{ color: "#3B82F6", fontSize: 20, fontWeight: 'bold' }}>
                     {transactions.reduce((sum, t) => sum + t.amount, 0).toLocaleString()} ₫
                </AppText> 
            </View>
        </View>

        <FlatList
            data={transactions}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
            refreshing={loading}
            onRefresh={fetchAllData}
            ListHeaderComponent={
                <View style={{ marginBottom: 12 }}>
                  <AppText style={{ fontSize: 16, fontWeight: '600', color: color.text }}>
                    {t.group_detail.recent_activity}
                  </AppText>
                </View>
            }
            ListEmptyComponent={
                <View style={{ alignItems: 'center', marginTop: 50 }}>
                    <AppText style={{ color: color.subText }}>{t.group_detail.no_expenses || "Chưa có chi tiêu nào"}</AppText>
                </View>
            }
            renderItem={({ item }) => (
              <ExpenseItem
                title={item.title}
                paidBy={item.payer_name}
                amount={item.amount}
                currency={data.group.currency}
                date={new Date(item.transaction_date).toLocaleDateString("vi-VN")}
                categoryIcon={item.category_icon || "💰"} 
                onPress={() => navigation.navigate("TransactionDetail", { 
                    transactionId: item.id, 
                    groupId,
                    // Pass preview data to show immediately
                    previewData: {
                        title: item.title,
                        amount: item.amount,
                        date: item.transaction_date,
                        category_icon: item.category_icon || "💰",
                        currency: data.group.currency,
                        payer_name: item.payer_name
                    }
                })}
              />
            )}
        />

        
        {/* FAB */}
        <TouchableOpacity
            style={[styles.fab, { backgroundColor: color.primary }]}
            onPress={() => navigation.navigate("AddExpense", { groupId: data.group.id })}
        >
            <Ionicons name="add" size={30} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <GroupDetailTemplate
      title={data?.group.name || "Group Details"}
      tab={tab}
      onTabChange={setTab}
      onBack={() => navigation.goBack()}
    >
      {renderContent()}
    </GroupDetailTemplate>
  );
}

const styles = StyleSheet.create({
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fab: {
    position: "absolute",
    bottom: 24, 
    // right: 24, 
    alignSelf: "center", 
    width: 64, 
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    zIndex: 100, 
  },
});

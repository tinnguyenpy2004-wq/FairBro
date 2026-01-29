import { formatCurrency } from '@/utils/formatCurrency';
import React, { useCallback, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Alert
} from "react-native";
import { useColorScheme } from "nativewind";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { GroupDetailTemplate } from "@/components/templates/GroupDetailTemplate";
import { GroupBalanceScreen } from "@/components/screens/GroupBalanceScreen";
import { GroupPhotosScreen } from "@/components/screens/GroupPhotosScreen";
import ExpenseItem from "@/components/molecules/ExpenseItem/ExpenseItem";
import { Text as AppText } from "@/components/atoms/Text/Text"; // Fixed import
import { Colors } from "@/constants/Colors";
import {
  getGroupDetailApi,
  GroupDetailResponse,
  TabType,
  deleteGroupApi,
  leaveGroupApi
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
  // Hide Parent Tab Bar on Focus

  
  // Get Current User
  const currentUser = useAuthStore(s => s.user);

  const [tab, setTab] = useState<TabType>("expense");
  const [data, setData] = useState<GroupDetailResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [showNewMemberBanner, setShowNewMemberBanner] = useState(false);
  const [previousMembers, setPreviousMembers] = useState<any[]>([]);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [newMemberNames, setNewMemberNames] = useState<string[]>([]);
  const [hasDismissedBanner, setHasDismissedBanner] = useState(false);
  const [newMemberName, setNewMemberName] = useState<string>('');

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

  React.useEffect(() => {
    if (data) {
      if (previousMembers.length > 0 || isFirstLoad) {
        const newMembers = data.members.filter(m => !previousMembers.some(pm => pm.user_id === m.user.id));
        if (newMembers.length > 0 && !hasDismissedBanner) {
          setShowNewMemberBanner(true);
          const latestMember = newMembers.sort((a, b) => new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime())[0];
          setNewMemberNames([latestMember.user.name]);
        }
      }
      setPreviousMembers(data.members);
      if (isFirstLoad) setIsFirstLoad(false);
    }
  }, [data, currentUser]);

  const handleMenuAction = (action: 'share' | 'edit' | 'delete') => {
      setShowMenu(false);
      switch(action) {
          case 'share':
              // Pass group name for display in Share Screen
              navigation.navigate("GroupShare", { groupId, groupName: data?.group.name });
              break;
          case 'edit':
              navigation.navigate("GroupEdit", { groupId });
              break;
          case 'delete':
               Alert.alert("Xóa nhóm", "Hành động này không thể hoàn tác!", [
                  { text: 'Hủy', style: 'cancel'},
                  { text: 'Xóa', style: 'destructive', onPress: async () => {
                      try {
                          await deleteGroupApi(groupId);
                          navigation.navigate("GroupList");
                           Toast.show({type: 'success', text1: 'Đã xóa nhóm'});
                      } catch (e) { Toast.show({type: 'error', text1: 'Lỗi xóa nhóm'}); }
                  }}
               ]);
              break;
      }
  };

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

    // Default: Expense List
    return (
      <View style={{ flex: 1 }}>
        {/* NEW MEMBER BANNER */}
        {showNewMemberBanner && (
          <View style={{ backgroundColor: '#3B82F6', margin: 16, padding: 12, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <AppText style={{ color: '#fff', flex: 1 }}>
              {newMemberNames.join(', ')} đã tham gia nhóm!
            </AppText>
            <TouchableOpacity onPress={() => {
              setShowNewMemberBanner(false);
              setHasDismissedBanner(true);
            }}>
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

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
                    {formatCurrency(myExpenses)}
                </AppText> 
            </View>
             <View style={{ alignItems: 'flex-end' }}>
                <AppText style={{ color: isDark ? "#94A3B8" : "#64748B", fontSize: 12, marginBottom: 4 }}>
                    {t.group_detail.total_expenses || "Total Expenses"}
                </AppText>
                <AppText style={{ color: "#3B82F6", fontSize: 20, fontWeight: 'bold' }}>
                     {formatCurrency(transactions.reduce((sum, t) => sum + t.amount, 0))}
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
                <View style={{ marginBottom: 12, marginHorizontal: 16 }}>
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
      rightIcon={data?.group.owner_id === currentUser?.id ? "dots-vertical" : undefined}
      onRightPress={() => setShowMenu(true)}
    >
      {renderContent()}

      {/* Header Menu Modal */}
      <Modal visible={showMenu} transparent animationType="fade">
         <TouchableOpacity 
            style={styles.menuOverlay} 
            activeOpacity={1} 
            onPress={() => setShowMenu(false)}
         >
            <View style={[styles.menuContainer, { backgroundColor: isDark ? '#1E293B' : 'white' }]}>
                {/* Share */}
                <TouchableOpacity onPress={() => handleMenuAction('share')} style={styles.menuItem}>
                    <Ionicons name="share-social-outline" size={20} color={color.text} />
                    <AppText style={[styles.menuText, { color: color.text }]}>{t.common?.share || "Share"}</AppText>
                </TouchableOpacity>

                {/* Edit */}
                {data?.group.owner_id === currentUser?.id && (
                  <TouchableOpacity onPress={() => handleMenuAction('edit')} style={styles.menuItem}>
                      <Ionicons name="create-outline" size={20} color={color.text} />
                      <AppText style={[styles.menuText, { color: color.text }]}>{t.common?.edit || "Edit"}</AppText>
                  </TouchableOpacity>
                )}
                
                {/* Delete */}
                {data?.group.owner_id === currentUser?.id && (
                   <TouchableOpacity onPress={() => handleMenuAction('delete')} style={styles.menuItem}>
                      <Ionicons name="trash-outline" size={20} color="#EF4444" />
                      <AppText style={[styles.menuText, { color: "#EF4444" }]}>{t.group_settings?.delete_group || "Delete Group"}</AppText>
                  </TouchableOpacity>
                )}
            </View>
         </TouchableOpacity>
      </Modal>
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
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  },
  menuContainer: {
    width: 200,
    borderRadius: 12,
    marginTop: 60, // Adjust based on header height
    marginRight: 16,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '500',
  }
});
